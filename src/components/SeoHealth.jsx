import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { inspectPage, loadSitemaps, readCache, submitSitemap, useReport } from "../services/google";
import { auditPage, markDuplicates, pageScore, pathOf } from "../seo/logic";
import { WEBSITE_URL } from "../utils";
import GoogleConnect from "./GoogleConnect";
import { Card, Header, primary, secondary } from "./ui";

const MAIN = ["/", "/about", "/design", "/tech", "/blog", "/work", "/contact"];
const LIMIT = 60;
const get = async (url) => {
  const res = await fetch(url, { cache: "no-store" });
  return { status: res.status, text: await res.text() };
};

export const runAudit = async (onProgress) => {
  let urls = [], sitemapOk = false;
  let sitemap;
  try { sitemap = await get(`${WEBSITE_URL}/sitemap.xml`); }
  catch { throw new Error("The panel is not allowed to read the website yet. Put the website update live first, then try again."); }
  urls = [...new DOMParser().parseFromString(sitemap.text, "text/xml").querySelectorAll("loc")].map((n) => n.textContent.trim()).filter((u) => u.startsWith(WEBSITE_URL));
  sitemapOk = sitemap.status === 200 && urls.length > 0;
  const total = new Set([...MAIN.map((p) => WEBSITE_URL + p), ...urls]);
  const list = [...total].slice(0, LIMIT);
  const pages = [];
  for (let i = 0; i < list.length; i += 5) {
    pages.push(...(await Promise.all(list.slice(i, i + 5).map(async (url) => {
      try { const r = await get(url); return auditPage(url, r.status, r.text); } catch { return auditPage(url, 0, ""); }
    }))));
    onProgress(`${pages.length} of ${list.length}`);
  }
  return { at: Date.now(), sitemapOk, inSitemap: urls.length, skipped: total.size - list.length, pages: markDuplicates(pages) };
};

const fixLink = (url) => {
  const path = pathOf(url);
  return path.startsWith("/blog/blog") ? "/blogs" : path.startsWith("/work/work") ? "/works" : path.startsWith("/services/") ? "/pages" : "/content";
};

const SeoHealth = () => {
  const [audit, setAudit] = useState(() => readCache("audit"));
  const [progress, setProgress] = useState("");
  const [index, setIndex] = useState({});
  const report = useReport("sitemaps", 0, loadSitemaps);

  const run = async () => {
    setProgress("starting");
    try {
      const result = await runAudit(setProgress);
      setAudit(result);
      try { localStorage.setItem("bc-audit", JSON.stringify(result)); } catch { /* only a convenience */ }
    } catch (e) { toast.error(e.message); } finally { setProgress(""); }
  };
  const check = async (url) => {
    setIndex((s) => ({ ...s, [url]: "Checking..." }));
    try {
      const r = await inspectPage(url);
      const text = r.verdict === "PASS" ? "On Google" : `Not on Google: ${r.coverageState || "unknown reason"}`;
      setIndex((s) => ({ ...s, [url]: r.lastCrawlTime ? `${text}. Last read ${new Date(r.lastCrawlTime).toLocaleDateString("en-IN")}` : text }));
    } catch (e) { setIndex((s) => ({ ...s, [url]: e.message })); }
  };
  const submit = async () => {
    try { await submitSitemap(); toast.success("Sitemap sent to Google."); report.refresh(); } catch (e) { toast.error(e.message); }
  };

  const pages = audit?.pages || [];
  const score = pages.length ? Math.round(pages.reduce((s, p) => s + pageScore(p), 0) / pages.length) : null;
  const urgent = pages.reduce((s, p) => s + p.issues.filter((i) => i.level === "high").length, 0);
  const sent = report.data?.find((s) => s.path === `${WEBSITE_URL}/sitemap.xml`);
  return (
    <div className="p-6 space-y-6">
      <Header title="SEO Health" note="Reads every page the way Google first receives it, and lists what to fix.">
        <button type="button" className={primary} onClick={run} disabled={Boolean(progress)}>{progress ? `Checking ${progress}` : "Check website now"}</button>
      </Header>
      {audit && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-white rounded-lg border border-slate-200 p-5"><p className="text-sm text-slate-500">Health score</p><p className="text-3xl font-bold text-slate-800 mt-1">{score}/100</p><p className="text-sm text-slate-500 mt-1">Our own checklist, not a Google score</p></div>
          <div className="bg-white rounded-lg border border-slate-200 p-5"><p className="text-sm text-slate-500">Fix first</p><p className="text-3xl font-bold text-slate-800 mt-1">{urgent}</p><p className="text-sm text-slate-500 mt-1">Serious problems on {pages.length} pages</p></div>
          <div className="bg-white rounded-lg border border-slate-200 p-5"><p className="text-sm text-slate-500">Pages in sitemap</p><p className="text-3xl font-bold text-slate-800 mt-1">{audit.inSitemap}</p><p className={`text-sm mt-1 ${audit.sitemapOk ? "text-green-700" : "text-red-700"}`}>{audit.sitemapOk ? "Sitemap works" : "Sitemap is empty or missing"}</p></div>
        </div>
      )}
      <Card title="Google Search Console" note="Send your sitemap once, and again after big changes. Google decides when to read it.">
        <GoogleConnect report={report} />
        {report.connected && !report.loading && !report.error && (
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <button type="button" className={secondary} onClick={submit}>{sent ? "Send sitemap again" : "Send sitemap to Google"}</button>
            <span className="text-sm text-slate-600">{sent ? `Sent ${new Date(sent.lastSubmitted).toLocaleDateString("en-IN")}${Number(sent.errors) ? `, ${sent.errors} errors` : ", no errors"}` : "Not sent yet"}</span>
          </div>
        )}
      </Card>
      <Card title="Pages" note={audit ? `Checked ${new Date(audit.at).toLocaleString("en-IN")}${audit.skipped ? `. ${audit.skipped} more pages were not checked.` : ""}` : undefined}>
        {!audit ? <p className="text-slate-600">Click “Check website now” to start.</p> : (
          <ul className="divide-y divide-slate-100">
            {[...pages].sort((a, b) => pageScore(a) - pageScore(b)).map((p) => (
              <li key={p.url} className="py-4 flex gap-4 flex-wrap justify-between">
                <div className="flex-1 min-w-64">
                  <a href={p.url} target="_blank" rel="noreferrer" className="font-medium text-slate-800 hover:underline break-all">{pathOf(p.url)}</a>
                  <p className="text-sm text-slate-500">{p.title}</p>
                  {p.issues.length ? <ul className="mt-2 text-sm space-y-1">{p.issues.map((i) => <li key={i.text} className={i.level === "high" ? "text-red-700" : "text-slate-600"}>{i.level === "high" ? "Fix first: " : "Improve: "}{i.text}</li>)}</ul> : <p className="mt-2 text-sm text-green-700">No problems found</p>}
                  {index[p.url] && <p className="mt-2 text-sm font-medium">{index[p.url]}</p>}
                </div>
                <div className="flex gap-2 items-start text-sm">
                  <span className="font-semibold text-slate-800 px-2 py-2">{pageScore(p)}</span>
                  {p.issues.length > 0 && <Link to={fixLink(p.url)} className={secondary}>Fix</Link>}
                  {report.connected && <button type="button" className={secondary} onClick={() => check(p.url)}>On Google?</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};
export default SeoHealth;
