// Plain rules, kept apart from the pages so they can be tested on their own.
export const summarise = (days) => {
  const clicks = days.reduce((s, d) => s + d.clicks, 0);
  const impressions = days.reduce((s, d) => s + d.impressions, 0);
  return {
    clicks, impressions,
    ctr: impressions ? clicks / impressions : 0,
    position: impressions ? days.reduce((s, d) => s + d.position * d.impressions, 0) / impressions : null,
  };
};

export const mergeKeywords = (now, before, wordPages) => {
  const old = new Map(before.map((r) => [r.keys[0], r]));
  const page = new Map();
  for (const r of wordPages) {
    const best = page.get(r.keys[0]);
    if (!best || r.impressions > best.impressions) page.set(r.keys[0], { url: r.keys[1], impressions: r.impressions });
  }
  return now.map((r) => {
    const was = old.get(r.keys[0]);
    return {
      word: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position,
      // Positive means the keyword moved up.
      change: was ? was.position - r.position : null,
      page: page.get(r.keys[0])?.url || "",
    };
  });
};

export const isBrand = (word) => /bright\s*canvas/i.test(word);
export const advise = (k) => {
  if (k.change !== null && k.change <= -3 && k.impressions >= 5) return { type: "falling", text: "Dropped. Refresh this page and check what changed." };
  if (k.position <= 10 && k.impressions >= 20 && k.ctr < 0.02) return { type: "clicks", text: "Seen but rarely clicked. Rewrite the search title and description." };
  if (k.position > 3 && k.position <= 20 && k.impressions >= 5 && !isBrand(k.word)) return { type: "quick", text: "Close to the top. Expand the page and link to it from other pages." };
  if (k.position > 20) return { type: "far", text: "Far down. Write a page or post only about this." };
  return { type: "ok", text: "Doing fine. Keep it as it is." };
};

const words = (text) => (text || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const plain = (html) => new DOMParser().parseFromString(html || "", "text/html").body.textContent || "";
const has = (text, keyword) => ` ${words(text).join(" ")} `.includes(` ${words(keyword).join(" ")} `);

// Live checklist beside the blog editor.
export const blogChecks = ({ focusKeyword = "", blogTitle, seoTitle, seoDescription, slug, blogContent, imgAlt }) => {
  const dom = new DOMParser().parseFromString(blogContent || "", "text/html");
  const text = plain(blogContent);
  const count = words(text).length;
  const title = seoTitle || blogTitle || "";
  const links = [...dom.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
  const internal = links.some((h) => (h.startsWith("/") && !h.startsWith("//")) || /^https?:\/\/(www\.)?brightcanvas\.in(\/|$)/i.test(h));
  const noAlt = [...dom.querySelectorAll("img")].filter((i) => !i.getAttribute("alt")?.trim()).length;
  const key = words(focusKeyword).length > 0;
  return [
    ["Main keyword chosen", key],
    ["Keyword is in the search title", key && has(title, focusKeyword)],
    ["Keyword is in the first 100 words", key && has(words(text).slice(0, 100).join(" "), focusKeyword)],
    ["Keyword is in a heading", key && [...dom.querySelectorAll("h2,h3")].some((h) => has(h.textContent, focusKeyword))],
    ["Keyword is in the web address", key && has((slug || blogTitle || "").replace(/[-_]/g, " "), focusKeyword)],
    ["Search title is 30 to 60 characters", title.length >= 30 && title.length <= 60],
    ["Search description is 70 to 160 characters", (seoDescription || "").length >= 70 && seoDescription.length <= 160],
    [`At least 600 words (now ${count})`, count >= 600],
    ["Links to another Bright Canvas page", internal],
    ["Every image has a description", Boolean(imgAlt?.trim()) && noAlt === 0],
  ].map(([label, ok]) => ({ label, ok }));
};

export const pathOf = (url) => { try { return decodeURIComponent(new URL(url).pathname); } catch { return url; } };

// Checks what Google receives, before any script runs.
export const auditPage = (url, status, html) => {
  if (status !== 200) return { url, title: "", issues: [{ level: "high", text: `Page does not open (error ${status || "no answer"})` }] };
  const dom = new DOMParser().parseFromString(html, "text/html");
  const meta = (n) => dom.querySelector(`meta[name="${n}"]`)?.getAttribute("content")?.trim() || "";
  const title = dom.querySelector("title")?.textContent.trim() || "";
  const description = meta("description");
  dom.querySelectorAll("script,style,nav,noscript").forEach((n) => n.remove());
  const count = words(dom.body.textContent).length;
  const issues = [];
  const add = (level, text) => issues.push({ level, text });
  if (/noindex/i.test(meta("robots"))) add("high", "Hidden from Google (noindex)");
  if (!title) add("high", "No search title");
  else if (title.length > 65) add("low", `Search title is long (${title.length} characters)`);
  else if (title.length < 25) add("low", `Search title is short (${title.length} characters)`);
  if (!description) add("high", "No search description");
  else if (description.length > 165) add("low", `Search description is long (${description.length} characters)`);
  else if (description.length < 60) add("low", `Search description is short (${description.length} characters)`);
  const h1 = dom.querySelectorAll("h1").length;
  if (h1 !== 1) add(h1 ? "low" : "high", h1 ? `${h1} main headings, should be 1` : "No main heading Google can read");
  if (count < 100) add(count < 20 ? "high" : "low", `Very little text for Google (${count} words)`);
  const canonical = dom.querySelector('link[rel="canonical"]')?.getAttribute("href");
  if (canonical && pathOf(canonical).replace(/\/$/, "") !== pathOf(url).replace(/\/$/, "")) add("high", `Tells Google the real page is ${pathOf(canonical)}`);
  // alt="" is correct for decoration, so only a missing alt counts
  const noAlt = [...dom.querySelectorAll("img")].filter((i) => !i.hasAttribute("alt")).length;
  if (noAlt) add("low", `${noAlt} image${noAlt > 1 ? "s" : ""} without a description`);
  return { url, title, description, words: count, issues };
};

export const markDuplicates = (pages) => {
  for (const field of ["title", "description"]) {
    const groups = {};
    pages.forEach((p) => p[field] && (groups[p[field]] ??= []).push(p));
    Object.values(groups).filter((g) => g.length > 1).forEach((g) =>
      g.forEach((p) => p.issues.push({ level: "high", text: `Same search ${field} as ${g.length - 1} other page${g.length > 2 ? "s" : ""}` })));
  }
  return pages;
};
export const pageScore = (p) => Math.max(0, 100 - p.issues.reduce((s, i) => s + (i.level === "high" ? 25 : 8), 0));
