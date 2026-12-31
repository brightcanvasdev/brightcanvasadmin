import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ServicePageService } from "../services/servicePages";
import { makeSlug } from "../utils";
import RichTextEditor from "./RichTextEditor";
import { Card, Header, inputClass, primary, secondary } from "./ui";

const BLANK = { slug: "", label: "", area: "", keyword: "", heading: "", seoTitle: "", seoDescription: "", intro: "", body: "", pricesTitle: "Prices", prices: [], priceNote: "", faqs: [], status: "draft", order: 99 };
const Field = ({ label, note, value, onChange, rows, ...rest }) => (
  <label className="block text-sm font-medium text-slate-700">{label}
    {rows ? <textarea rows={rows} className={`${inputClass} mt-1 font-normal`} value={value || ""} onChange={(e) => onChange(e.target.value)} {...rest} />
      : <input className={`${inputClass} mt-1 font-normal`} value={value || ""} onChange={(e) => onChange(e.target.value)} {...rest} />}
    {note && <span className="block mt-1 text-xs font-normal text-slate-500">{note}</span>}
  </label>
);

export default function ServicePageEditor() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [page, setPage] = useState(slug ? null : BLANK);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!slug) return;
    ServicePageService.get(slug)
      .then((p) => { if (p) setPage({ ...BLANK, ...p }); else { toast.error("That page was not found."); navigate("/pages"); } })
      .catch((e) => { console.error(e); toast.error("Could not load the page."); });
  }, [slug, navigate]);
  if (!page) return <p className="p-6 text-slate-600">Loading...</p>;

  const set = (key) => (value) => setPage((p) => ({ ...p, [key]: value }));
  const setRow = (key, i, change) => setPage((p) => ({ ...p, [key]: p[key].map((r, n) => (n === i ? { ...r, ...change } : r)) }));
  const addRow = (key, row) => setPage((p) => ({ ...p, [key]: [...p[key], row] }));
  const dropRow = (key, i) => setPage((p) => ({ ...p, [key]: p[key].filter((_, n) => n !== i) }));

  const save = async (e) => {
    e.preventDefault();
    const address = slug || makeSlug(page.slug || page.keyword || page.label);
    if (!address) return toast.warn("Add a web address");
    if (!page.body.trim()) return toast.warn("Write the main text first");
    setSaving(true);
    try {
      if (!slug && (await ServicePageService.get(address))) return toast.warn("Another page already uses this web address");
      await ServicePageService.save({ ...page, slug: address });
      toast.success(page.status === "published" ? "Saved and live. Click Publish website so Google can read it." : "Draft saved.");
      navigate("/pages");
    } catch (err) { console.error(err); toast.error("Could not save. Check the Firestore rules."); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={save} className="p-6 space-y-6 max-w-5xl">
      <Header title={slug ? "Edit page" : "New page"}>
        <Link to="/pages" className={secondary}>Cancel</Link>
        <button className={primary} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
      </Header>
      <Card title="Page">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Short name" note="Shown as the link in the website footer" value={page.label} onChange={set("label")} required />
          <Field label="Area" value={page.area} onChange={set("area")} placeholder="Gurgaon" />
          <div className="md:col-span-2"><Field label="Main heading" value={page.heading} onChange={set("heading")} required /></div>
          <div className="md:col-span-2"><Field label="Opening text" rows="3" value={page.intro} onChange={set("intro")} required /></div>
          <label className="block text-sm font-medium text-slate-700">Status
            <select className={`${inputClass} mt-1 font-normal`} value={page.status} onChange={(e) => set("status")(e.target.value)}><option value="draft">Draft</option><option value="published">Live</option></select>
          </label>
        </div>
      </Card>
      <Card title="Google search">
        <div className="grid gap-4">
          <Field label="Target keyword" value={page.keyword} onChange={set("keyword")} />
          <Field label={`Search title (${page.seoTitle.length}/60)`} value={page.seoTitle} onChange={set("seoTitle")} required />
          <Field label={`Search description (${page.seoDescription.length}/160)`} rows="2" value={page.seoDescription} onChange={set("seoDescription")} required />
          <Field label="Web address" value={slug || page.slug} disabled={Boolean(slug)} onChange={(v) => set("slug")(v.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))} note={slug ? "Fixed after the first save, so links keep working." : `brightcanvas.in/services/${makeSlug(page.slug || page.keyword || page.label)}`} />
        </div>
      </Card>
      <Card title="Main text"><RichTextEditor value={page.body} onChange={set("body")} /></Card>
      <Card title="Options" note="Shown as cards above the main text. A price appears only if you fill it in.">
        <div className="space-y-4">
          <Field label="Title for this part" value={page.pricesTitle} onChange={set("pricesTitle")} />
          {page.prices.map((r, i) => (
            <fieldset key={i} className="border border-slate-200 rounded-lg p-4 grid gap-3 md:grid-cols-3">
              <legend className="px-1 text-sm text-slate-500">Option {i + 1}</legend>
              <Field label="Name" value={r.name} onChange={(v) => setRow("prices", i, { name: v })} required />
              <Field label="Price" value={r.price} onChange={(v) => setRow("prices", i, { price: v })} placeholder="Leave empty to hide" />
              <Field label="Yearly cost" value={r.yearly} onChange={(v) => setRow("prices", i, { yearly: v })} />
              <div className="md:col-span-3"><Field label="What is included, one per line" rows="4" value={r.items} onChange={(v) => setRow("prices", i, { items: v })} /></div>
              <button type="button" className="text-red-700 text-sm text-left" onClick={() => dropRow("prices", i)}>Remove option</button>
            </fieldset>
          ))}
          <button type="button" className={secondary} onClick={() => addRow("prices", { name: "", price: "", yearly: "", items: "" })}>Add an option</button>
          <Field label="Note under the prices" rows="2" value={page.priceNote} onChange={set("priceNote")} />
        </div>
      </Card>
      <Card title="Questions and answers">
        <div className="space-y-4">
          {page.faqs.map((r, i) => (
            <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3">
              <Field label="Question" value={r.q} onChange={(v) => setRow("faqs", i, { q: v })} required />
              <Field label="Answer" rows="2" value={r.a} onChange={(v) => setRow("faqs", i, { a: v })} required />
              <button type="button" className="text-red-700 text-sm" onClick={() => dropRow("faqs", i)}>Remove question</button>
            </div>
          ))}
          <button type="button" className={secondary} onClick={() => addRow("faqs", { q: "", a: "" })}>Add a question</button>
        </div>
      </Card>
      <button className={primary} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
    </form>
  );
}
