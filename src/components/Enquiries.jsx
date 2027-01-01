import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { EnquiryService } from "../services/enquiries";
import { askGmail, linkedAccount, slim } from "../services/mail";
import Conversation from "./Conversation";
import { Card, Header, Tabs, inputClass, primary, secondary } from "./ui";

const STAGES = [["new", "New"], ["contacted", "Contacted"], ["proposal", "Proposal sent"], ["won", "Won"], ["lost", "Lost"]];
const BLANK = { name: "", email: "", url: "", message: "", source: "LinkedIn" };
const today = () => new Date().toLocaleDateString("en-CA");
const isDue = (e) => e.followUp && e.followUp <= today() && !["won", "lost"].includes(e.status);
// A leading =, +, - or @ would run as a formula when the file opens in Excel.
const cell = (v) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
const webLink = (u) => { try { const x = new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };

// Your turn: they wrote after your last email, or you have not answered yet.
const waiting = (e) => e.mail?.lastFrom === "them" && e.mail.replied && !["won", "lost"].includes(e.status);
const MONTH = 30 * 864e5;
const mailNote = (e) => {
  if (!e.mail?.thread) return null;
  if (e.mail.lastFrom === "us") return ["You replied", "bg-green-100 text-green-900"];
  if (e.mail.replied) return ["Customer replied", "bg-orange-100 text-orange-900"];
  return ["In Gmail, not answered", "bg-slate-100 text-slate-800"];
};
const stateOf = (messages, old) => {
  const last = messages.at(-1);
  return last ? { ...old, count: messages.length, lastFrom: last.us ? "us" : "them", lastAt: last.at, replied: messages.some((m) => m.us), unread: false } : old;
};

const Enquiries = () => {
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(BLANK);

  const [url, setUrl] = useState(null);   // null = not known yet, "" = Gmail is not connected
  const [open, setOpen] = useState(null);
  const [mailError, setMailError] = useState("");
  const [checked, setChecked] = useState(null);
  const now = useRef([]), busy = useRef(false);
  useEffect(() => { now.current = list || []; });

  const load = useCallback(() => EnquiryService.getAll().then(setList).catch((e) => { console.error(e); setFailed(true); }), []);
  useEffect(() => { load(); linkedAccount().then(setUrl).catch((e) => { console.error(e); setUrl(""); }); }, [load]);

  // Saves where the conversation stands. A first answer moves a new enquiry to Contacted.
  const keep = useCallback((id, mail) => {
    const e = now.current.find((x) => x.id === id);
    if (!e || !mail) return;
    const change = { ...(JSON.stringify(mail) !== JSON.stringify(e.mail) && { mail }), ...(mail.replied && e.status === "new" && { status: "contacted" }) };
    if (!Object.keys(change).length) return;
    setList((l) => l.map((x) => (x.id === id ? { ...x, ...change } : x)));
    EnquiryService.update(id, change).catch(console.error);
  }, []);

  const check = useCallback(async () => {
    if (!url || busy.current) return;
    busy.current = true;
    try {
      // New enquiries join the list; what you are typing on the others stays.
      const fresh = await EnquiryService.getAll();
      const known = new Map(now.current.map((e) => [e.id, e]));
      const merged = fresh.map((e) => known.get(e.id) || e);
      now.current = merged; setList(merged);
      const items = merged.filter((e) => e.email || e.message).slice(0, 100).map((e) => ({
        ...slim(e), createdAt: e.createdAt?.toISOString(), isNew: e.status === "new",
        web: e.landingPage !== undefined && !!e.createdAt && Date.now() - e.createdAt < MONTH,
      }));
      const { states } = await askGmail(url, "sync", { items });
      for (const e of merged) {
        const got = states[e.id];
        if (got) keep(e.id, { thread: got.thread, ...(got.count ? { count: got.count, lastFrom: got.lastFrom, lastAt: got.lastAt, replied: got.replied, unread: got.unread } : { ...e.mail, thread: got.thread }) });
      }
      setMailError(""); setChecked(new Date());
    } catch (e) { setMailError(e.message); } finally { busy.current = false; }
  }, [url, keep]);
  const ready = !!list;
  useEffect(() => {
    if (!ready || !url) return;
    check();
    const look = () => { if (!document.hidden) check(); };
    const timer = setInterval(look, 120000);
    window.addEventListener("focus", look);
    return () => { clearInterval(timer); window.removeEventListener("focus", look); };
  }, [ready, url, check]);

  if (failed) return <p className="p-6 text-red-700">Could not load enquiries. Check the Firestore rules, then reload this page.</p>;
  if (!list) return <p className="p-6 text-slate-600">Loading...</p>;

  const edit = (id, change) => setList((l) => l.map((e) => (e.id === id ? { ...e, ...change } : e)));
  const save = async (id, change) => {
    edit(id, change);
    try { await EnquiryService.update(id, change); } catch (e) { console.error(e); toast.error("Could not save that change."); load(); }
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this enquiry for good?")) return;
    try { await EnquiryService.remove(id); setList((l) => l.filter((e) => e.id !== id)); } catch (e) { console.error(e); toast.error("Could not delete it."); }
  };
  const add = async (e) => {
    e.preventDefault();
    try { await EnquiryService.add(draft); setDraft(BLANK); setAdding(false); await load(); toast.success("Lead added."); } catch (err) { console.error(err); toast.error("Could not add the lead."); }
  };
  const download = () => {
    const cols = ["createdAt", "name", "email", "url", "message", "source", "landingPage", "status", "followUp", "notes"];
    const csv = [cols.join(","), ...list.map((e) => cols.map((c) => cell(c === "createdAt" ? e.createdAt?.toISOString() : e[c])).join(","))].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv" }));
    a.download = "bright-canvas-enquiries.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const count = (s) => (s === "all" ? list.length : s === "reply" ? list.filter(waiting).length : s === "due" ? list.filter(isDue).length : list.filter((e) => e.status === s).length);
  const shown = list.filter((e) => filter === "all" || (filter === "reply" ? waiting(e) : filter === "due" ? isDue(e) : e.status === filter));
  return (
    <div className="p-6 space-y-6">
      <Header title="Enquiries" note="Website form messages, and leads you add yourself.">
        <button type="button" className={primary} onClick={() => setAdding(!adding)}>{adding ? "Cancel" : "Add a lead"}</button>
        {url && <button type="button" className={secondary} onClick={check}>Check Gmail</button>}
        <button type="button" className={secondary} onClick={download} disabled={!list.length}>Download list</button>
      </Header>
      {url === "" && <Card><p className="text-slate-700">Gmail is not connected. <Link className="underline" to="/content#gmail">Connect it on the Site Content page</Link> to read and answer enquiries here.</p></Card>}
      {url && <p role="status" className={`text-sm ${mailError ? "text-red-700" : "text-slate-500"}`}>{mailError ? `Gmail: ${mailError}` : checked ? `In step with Gmail, checked at ${checked.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}. It checks again every two minutes.` : "Checking Gmail..."}</p>}
      {adding && (
        <Card title="Add a lead">
          <form onSubmit={add} className="grid gap-3 md:grid-cols-2">
            {[["name", "Name and company"], ["email", "Email"], ["url", "Website or profile"], ["source", "Where it came from"]].map(([key, label]) => (
              <label key={key} className="text-sm font-medium text-slate-700">{label}<input className={`${inputClass} mt-1 font-normal`} required={key === "name"} type={key === "email" ? "email" : "text"} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} /></label>
            ))}
            <label className="text-sm font-medium text-slate-700 md:col-span-2">What they need<textarea rows="2" className={`${inputClass} mt-1 font-normal`} value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} /></label>
            <div><button className={primary}>Save lead</button></div>
          </form>
        </Card>
      )}
      <Tabs label="Stage" value={filter} onChange={setFilter} options={[["all", "All"], ...(url ? [["reply", "Customer replied"]] : []), ["due", "Follow up today"], ...STAGES].map(([k, t]) => [k, `${t} (${count(k)})`])} />
      {!shown.length && <Card><p className="text-slate-600">{list.length ? "Nothing in this stage." : "No enquiries yet. New messages from the website form will appear here."}</p></Card>}
      {shown.map((e) => (
        <Card key={e.id}>
          <div className="flex justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-64">
              <p className="font-semibold text-slate-800 text-lg">{e.name}{mailNote(e) && <span className={`ml-2 align-middle text-xs font-medium rounded-full px-2.5 py-1 ${mailNote(e)[1]}`}>{mailNote(e)[0]}</span>}</p>
              <p className="text-sm text-slate-600 break-all">{e.email}{e.url && <> · {webLink(e.url) ? <a className="underline" href={webLink(e.url)} target="_blank" rel="noreferrer">{e.url}</a> : e.url}</>}</p>
              <p className="mt-3 whitespace-pre-wrap text-slate-700 break-words">{e.message}</p>
              <p className="mt-3 text-xs text-slate-500">{e.createdAt?.toLocaleString("en-IN")} · From {e.source || "unknown"}{e.landingPage && ` · First page: ${e.landingPage}`}</p>
            </div>
            <div className="w-full sm:w-64 space-y-3 text-sm">
              <label className="block">Stage<select className={`${inputClass} mt-1 !p-2`} value={e.status} onChange={(x) => save(e.id, { status: x.target.value })}>{STAGES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
              <label className="block">Follow up on{isDue(e) && <strong className="text-red-700"> (due)</strong>}<input type="date" className={`${inputClass} mt-1 !p-2`} value={e.followUp || ""} onChange={(x) => save(e.id, { followUp: x.target.value })} /></label>
              <label className="block">Notes<textarea rows="2" className={`${inputClass} mt-1 !p-2`} value={e.notes || ""} onChange={(x) => edit(e.id, { notes: x.target.value })} onBlur={(x) => save(e.id, { notes: x.target.value })} /></label>
              <div className="flex gap-2">
                {e.email && url && <button type="button" className={secondary} aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>{open === e.id ? "Close" : e.mail?.thread ? "Conversation" : "Write email"}</button>}
                {e.email && url === "" && <a className={secondary} href={`mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent("Your enquiry to Bright Canvas")}`}>Reply</a>}
                <button type="button" className="text-red-700 px-2" onClick={() => remove(e.id)}>Delete</button>
              </div>
            </div>
          </div>
          {open === e.id && url && <Conversation enquiry={e} url={url} onChange={(messages, sent) => { keep(e.id, stateOf(messages, e.mail)); if (sent) { toast.success("Reply sent."); check(); } }} />}
        </Card>
      ))}
    </div>
  );
};
export default Enquiries;
