// Bright Canvas: links website enquiries, Gmail and the admin panel.
// Runs inside your own Google account. Keep this file private: KEY lets the panel read and answer enquiries.
const KEY = "__KEY__";
const INBOX = "info@brightcanvas.in";
const OUR_MAIL = /@brightcanvas\.(in|co\.in)$/i;
const LABEL = "Website enquiries";
const MAX_PER_HOUR = 30; // stops a spam flood; the rest still arrive through the admin panel

// Run this once. It asks for permission and says if anything is missing.
function start() {
  if (typeof Gmail === "undefined") throw new Error("One step is missing: press + next to Services, choose Gmail API, press Add, then run this again.");
  labelId();
  MailApp.getRemainingDailyQuota();
  console.log("Ready, signed in as " + me() + ". Now press Deploy.");
  if (me() !== INBOX) console.warn("This is not " + INBOX + ". Sign in to that account and set the script up there.");
}

function doPost(e) {
  let answer = { ok: true };
  let d = {};
  try {
    d = JSON.parse(e.postData.contents);
    if (d.action) {
      const actions = { ping: ping, sync: sync, thread: conversation, reply: reply };
      if (d.key !== KEY) answer = { error: "wrong-key" };
      else if (!Object.prototype.hasOwnProperty.call(actions, d.action)) answer = { error: "unknown-action" };
      else answer = actions[d.action](d);
    } else fromWebsite(d);
  } catch (error) {
    console.error(error);
    if (d.action) answer = { error: String((error && error.message) || error) };
  }
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- a new enquiry ----------
function fromWebsite(d) {
  const q = tidy(d);
  if (!q.name || !q.message) return;
  const cache = CacheService.getScriptCache();
  const hour = "sent-" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
  const sent = Number(cache.get(hour) || 0);
  if (sent >= MAX_PER_HOUR) return;
  cache.put(hour, String(sent + 1), 3700);
  if (typeof Gmail !== "undefined") { file(q, true); return; }
  MailApp.sendEmail({ to: INBOX, name: q.name + " (website)", replyTo: q.email || INBOX, subject: subject(q), body: text(q) });
}

// Puts the enquiry in Gmail as a message from the customer, so Reply goes to them.
// The same enquiry is only ever filed once, whether the website or the panel reports it first.
function file(q, unread, when) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const known = props.getProperty(slot(q));
    if (known) return known;
    const date = when ? new Date(when) : new Date();
    const mail = Gmail.Users.Messages.insert(
      { raw: mime({ from: person(q.name, q.email || "no-email-given@example.invalid"), to: person("Bright Canvas", INBOX), subject: subject(q), body: text(q), date: date }), labelIds: unread ? ["INBOX", "UNREAD", labelId()] : [labelId()] },
      "me", null, { internalDateSource: when ? "dateHeader" : "receivedTime" });
    const value = "w:" + mail.threadId;
    props.setProperty(slot(q), value);
    return value;
  } finally { lock.releaseLock(); }
}

// ---------- the admin panel ----------
function ping() { return { ok: true, account: me(), gmail: typeof Gmail !== "undefined", inbox: INBOX }; }

// Files enquiries Gmail does not have yet, and reports where each conversation stands.
function sync(d) {
  const props = PropertiesService.getScriptProperties().getProperties();
  let filed = 0;
  const wanted = {};
  (d.items || []).slice(0, 100).forEach(function (item) {
    const q = tidy(item);
    let ref = props[slot(q)];
    if (!ref && item.web && q.name && q.message && filed < 20) { ref = file(q, item.isNew, item.createdAt); filed++; }
    if (ref) wanted[item.id] = ref;
  });
  const found = {};
  const threads = GmailApp.search('label:"' + LABEL + '"', 0, 100);
  const messages = threads.length ? GmailApp.getMessagesForThreads(threads) : [];
  threads.forEach(function (t, i) { found[t.getId()] = { unread: t.isUnread(), list: messages[i].filter(function (m) { return !m.isDraft(); }) }; });
  const states = {};
  Object.keys(wanted).forEach(function (id) {
    const ref = wanted[id], thread = ref.slice(2), t = found[thread];
    if (!t || !t.list.length) { states[id] = { thread: thread }; return; }
    const last = t.list.length - 1;
    states[id] = {
      thread: thread, count: t.list.length, unread: t.unread,
      lastFrom: ours(t.list[last], last, ref) ? "us" : "them",
      lastAt: t.list[last].getDate().toISOString(),
      replied: t.list.some(function (m, i) { return ours(m, i, ref); }),
    };
  });
  return { ok: true, states: states };
}

function conversation(d) {
  const ref = PropertiesService.getScriptProperties().getProperty(slot(tidy(d.item)));
  if (!ref) return { ok: true, messages: [] };
  const t = GmailApp.getThreadById(ref.slice(2));
  if (!t) return { error: "not-in-gmail" };
  const messages = t.getMessages().filter(function (m) { return !m.isDraft(); }).map(function (m, i) {
    return {
      us: ours(m, i, ref), from: m.getFrom().replace(/\s*<.*>$/, "").replace(/^"|"$/g, ""), at: m.getDate().toISOString(),
      text: withoutQuote(m.getPlainBody()).slice(0, 8000),
      files: m.getAttachments({ includeInlineImages: false }).map(function (a) { return a.getName(); }),
    };
  });
  if (t.isUnread()) t.markRead();
  return { ok: true, thread: ref.slice(2), messages: messages };
}

function reply(d) {
  const q = tidy(d.item), words = String(d.text || "").trim().slice(0, 20000);
  if (!words) return { error: "empty" };
  if (!q.email) return { error: "no-email" };
  const props = PropertiesService.getScriptProperties();
  const ref = props.getProperty(slot(q));
  const html = safe(words).replace(/\r?\n/g, "<br>") + signature();
  if (ref) {
    const t = GmailApp.getThreadById(ref.slice(2));
    if (!t) return { error: "not-in-gmail" };
    const theirs = t.getMessages().filter(function (m, i) { return !m.isDraft() && !ours(m, i, ref); });
    if (theirs.length) {
      theirs[theirs.length - 1].reply(words, { name: "Bright Canvas", htmlBody: html });
      t.markRead();
      return conversation(d);
    }
  }
  // A lead you added yourself: this starts the conversation.
  const mail = Gmail.Users.Messages.send({ raw: mime({ from: person("Bright Canvas", me()), to: person(q.name, q.email), subject: "Bright Canvas", body: html, html: true, date: new Date() }), threadId: ref ? ref.slice(2) : undefined }, "me");
  props.setProperty(slot(q), "m:" + mail.threadId);
  Gmail.Users.Messages.modify({ addLabelIds: [labelId()] }, "me", mail.id);
  return conversation(d);
}

// ---------- small helpers ----------
function me() { return Session.getEffectiveUser().getEmail().toLowerCase(); }
function tidy(d) {
  const t = function (v, max) { return String(v || "").trim().slice(0, max); };
  const email = t(d.email, 200);
  return { name: t(d.name, 200), email: /^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"()]+$/.test(email) ? email : "", url: t(d.url, 500), message: t(d.message, 5000) };
}
function slot(q) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, [q.email.toLowerCase(), q.name, q.message.replace(/\s+/g, " ")].join("\n"), Utilities.Charset.UTF_8);
  return "e:" + Utilities.base64EncodeWebSafe(bytes).slice(0, 24);
}
function subject(q) { return "Enquiry to Bright Canvas from " + q.name.replace(/\s+/g, " ").slice(0, 80); }
function text(q) { return q.message + "\n\n" + (q.url ? "Website or social link: " + q.url + "\n" : "") + "Sent from the contact form on brightcanvas.in"; }
function word(s) { return "=?UTF-8?B?" + Utilities.base64Encode(s, Utilities.Charset.UTF_8) + "?="; }
// Long words are split, because one encoded word may not pass 75 characters.
function header(s) { return (Array.from(s.replace(/[\r\n]+/g, " ")).join("").match(/[\s\S]{1,11}/gu) || [""]).map(word).join("\r\n "); }
function person(name, email) { return header(name.slice(0, 80)) + " <" + email + ">"; }
function mime(m) {
  const body = Utilities.base64Encode(m.body, Utilities.Charset.UTF_8).replace(/(.{76})/g, "$1\r\n");
  return Utilities.base64EncodeWebSafe([
    "From: " + m.from, "To: " + m.to, "Subject: " + header(m.subject),
    "Date: " + Utilities.formatDate(m.date, "UTC", "EEE, dd MMM yyyy HH:mm:ss") + " +0000",
    "Message-ID: <" + Utilities.getUuid() + "@brightcanvas.in>", "MIME-Version: 1.0",
    "Content-Type: text/" + (m.html ? "html" : "plain") + "; charset=UTF-8", "Content-Transfer-Encoding: base64", "", body,
  ].join("\r\n"), Utilities.Charset.UTF_8);
}
function labelId() {
  const all = Gmail.Users.Labels.list("me").labels || [];
  const mine = all.filter(function (l) { return l.name === LABEL; })[0];
  return (mine || Gmail.Users.Labels.create({ name: LABEL, labelListVisibility: "labelShow", messageListVisibility: "show" }, "me")).id;
}
// The first message of a website enquiry is always the customer's, whatever address they typed.
function ours(m, i, ref) {
  if (i === 0) return ref.charAt(0) === "m";
  const from = m.getFrom();
  return OUR_MAIL.test(((from.match(/<([^>]+)>/) || [])[1] || from).trim());
}
function withoutQuote(s) {
  s = String(s || "").replace(/\r/g, "");
  const cut = s.search(/\n+On [^\n]{5,200}(\n[^\n]{0,120})?wrote:\s*\n|\n-{2,} ?Original Message ?-{2,}|\n_{10,}\nFrom:/);
  return (cut > 0 ? s.slice(0, cut) : s).split("\n").filter(function (l) { return l.charAt(0) !== ">"; }).join("\n").trim();
}
function safe(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function signature() {
  try {
    const mine = Gmail.Users.Settings.SendAs.list("me").sendAs.filter(function (a) { return a.isDefault; })[0];
    return mine && mine.signature ? "<br><br>" + mine.signature : "";
  } catch (error) { return ""; }
}
