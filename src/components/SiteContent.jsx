import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { SiteContentService } from "../services/firebaseServices";
import PublishSite from "./PublishSite";

const PAGES = [["/", "Home"], ["/about", "About"], ["/design", "Design"], ["/tech", "Tech"], ["/blog", "Blog"], ["/contact", "Contact"], ["/work", "Work"]];
const DETAILS = [["legalName", "Registered business name"], ["phone", "Phone"], ["gstin", "GSTIN"], ["address", "City or address"]];
const input = "w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500";

const SiteContent = () => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [hook, setHook] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([SiteContentService.get(), SiteContentService.getPublishHook()])
      .then(([site, url]) => {
        setData({ tagline: "", business: {}, pages: {}, ...site });
        setHook(url);
      })
      .catch((error) => {
        console.error(error);
        setFailed(true);
      });
  }, []);

  // Saving after a failed load would overwrite the real text with blanks.
  if (failed) return <p className="p-6 text-red-700">Could not load the site content. Check the Firestore rules, then reload this page.</p>;
  if (!data) return <p className="p-6 text-slate-600">Loading...</p>;

  const setPage = (path, key, value) =>
    setData({ ...data, pages: { ...data.pages, [path]: { ...data.pages[path], [key]: value } } });

  const save = async (e) => {
    e.preventDefault();
    if (hook && !hook.startsWith("https://")) return toast.warn("The publish link must start with https://");
    setSaving(true);
    try {
      await SiteContentService.save(data);
      await SiteContentService.savePublishHook(hook);
      toast.success("Saved. Publish the website to update what Google reads.");
    } catch (error) {
      console.error(error);
      toast.error("Could not save. Check the Firestore rules.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="p-6 space-y-6 max-w-4xl">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h1 className="text-3xl font-bold text-slate-800">Site Content</h1>
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {saving ? "Saving..." : "Save"}
          </button>
          <PublishSite />
        </div>
      </div>

      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-1">Homepage intro</h2>
        <p className="text-sm text-slate-500 mb-3">The line under “Ideas That Sell”. Leave empty for the original text.</p>
        <textarea aria-label="Homepage intro" rows="3" className={input} value={data.tagline} onChange={(e) => setData({ ...data, tagline: e.target.value })} />
      </section>

      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-1">Business details in the footer</h2>
        <p className="text-sm text-slate-500 mb-3">These are public. Empty fields are not shown.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {DETAILS.map(([key, label]) => (
            <label key={key} className="text-sm font-medium text-slate-700">
              {label}
              <input className={`${input} mt-1 font-normal`} value={data.business[key] || ""} onChange={(e) => setData({ ...data, business: { ...data.business, [key]: e.target.value } })} />
            </label>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-lg shadow-md p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold mb-1">Search title and description</h2>
          <p className="text-sm text-slate-500">What Google can show for each page. Leave empty to use the built-in text.</p>
        </div>
        {PAGES.map(([path, label]) => (
          <fieldset key={path} className="border-t pt-4 grid gap-2">
            <legend className="sr-only">{label}</legend>
            <p className="font-medium text-slate-800">{label}</p>
            <input aria-label={`${label} search title`} placeholder="Search title (about 60 characters)" className={input} value={data.pages[path]?.title || ""} onChange={(e) => setPage(path, "title", e.target.value)} />
            <textarea aria-label={`${label} search description`} placeholder="Search description (about 155 characters)" rows="2" className={input} value={data.pages[path]?.description || ""} onChange={(e) => setPage(path, "description", e.target.value)} />
          </fieldset>
        ))}
      </section>

      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold mb-1">Publish link</h2>
        <p className="text-sm text-slate-500 mb-3">The “build hook” or “deploy hook” address from your website host. It lets the Publish website button rebuild the site. Keep it private.</p>
        <input aria-label="Publish link" type="password" autoComplete="off" className={input} value={hook} onChange={(e) => setHook(e.target.value)} placeholder="https://" />
      </section>
    </form>
  );
};
export default SiteContent;
