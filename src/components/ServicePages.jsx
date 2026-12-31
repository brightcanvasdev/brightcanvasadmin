import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ServicePageService } from "../services/servicePages";
import { GoogleSettings } from "../services/google";
import { STARTER_PAGES } from "../content/starterPages";
import { WEBSITE_URL } from "../utils";
import PublishSite from "./PublishSite";
import { Card, Header, primary, secondary } from "./ui";

export default function ServicePages() {
  const [pages, setPages] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => ServicePageService.getAll().then(setPages).catch((e) => { console.error(e); setFailed(true); });
  useEffect(() => { load(); }, []);
  if (failed) return <p className="p-6 text-red-700">Could not load the pages. Check the Firestore rules, then reload.</p>;
  if (!pages) return <p className="p-6 text-slate-600">Loading...</p>;

  const missing = STARTER_PAGES.filter((s) => !pages.some((p) => p.slug === s.slug));
  const act = async (job, done) => {
    setBusy(true);
    try { await job(); await load(); toast.success(done); } catch (e) { console.error(e); toast.error("That did not save. Check the Firestore rules."); } finally { setBusy(false); }
  };
  const addStarters = () => act(async () => {
    for (const page of missing) await ServicePageService.save({ ...page, status: "draft" });
    const { tracked = [] } = await GoogleSettings.get();
    await GoogleSettings.save({ tracked: [...new Set([...tracked, ...missing.map((p) => p.keyword)])] });
  }, "Drafts added, and their keywords are now targets in Rankings.");
  const toggle = (p) => act(() => ServicePageService.setStatus(p.slug, p.status === "published" ? "draft" : "published"),
    p.status === "published" ? "Page hidden. Publish the website to update Google." : "Page is live. Now click Publish website so Google can read it.");
  const remove = (p) => window.confirm(`Delete “${p.label}” for good?`) && act(() => ServicePageService.remove(p.slug), "Page deleted.");

  return (
    <div className="p-6 space-y-6">
      <Header title="Service Pages" note="Pages made to rank for one service in one area.">
        <Link to="/pages/create" className={primary}>New page</Link>
        <PublishSite />
      </Header>
      {missing.length > 0 && (
        <Card title={`${missing.length} ready-written page${missing.length > 1 ? "s" : ""}`} note="Added as drafts, so nothing goes public until you publish it.">
          <ul className="list-disc pl-5 text-slate-700 mb-4">{missing.map((p) => <li key={p.slug}>{p.label}</li>)}</ul>
          <button type="button" className={primary} disabled={busy} onClick={addStarters}>Add as drafts</button>
        </Card>
      )}
      {!pages.length && !missing.length && <Card><p>No pages yet.</p></Card>}
      {pages.map((p) => (
        <Card key={p.slug}>
          <div className="flex justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-64">
              <p className="font-semibold text-lg text-slate-800">{p.label} <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${p.status === "published" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>{p.status === "published" ? "Live" : "Draft"}</span></p>
              <p className="text-sm text-slate-500 break-all">/services/{p.slug}</p>
              <p className="text-sm text-slate-600 mt-1">Target keyword: {p.keyword || "none"}</p>
            </div>
            <div className="flex gap-2 items-start flex-wrap text-sm">
              <Link to={`/pages/edit/${p.slug}`} className={secondary}>{p.status === "published" ? "Edit" : "Read and edit"}</Link>
              <button type="button" className={secondary} disabled={busy} onClick={() => toggle(p)}>{p.status === "published" ? "Hide" : "Make live"}</button>
              {p.status === "published" && <a className={secondary} href={`${WEBSITE_URL}/services/${p.slug}`} target="_blank" rel="noreferrer">View</a>}
              <button type="button" className="text-red-700 px-2 py-2" disabled={busy} onClick={() => remove(p)}>Delete</button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
