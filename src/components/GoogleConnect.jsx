import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { GoogleSettings, connect, loadGoogleScript } from "../services/google";
import { inputClass, primary, secondary } from "./ui";

// Shown on top of every page that needs Google.
const GoogleConnect = ({ report }) => {
  const { connected, loading, error, refresh, at } = report;
  const [settings, setSettings] = useState(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    GoogleSettings.get().then((s) => { setSettings(s); setOpen(!s.clientId); })
      .catch((e) => { console.error(e); setSettings({}); toast.error("Could not read the Google settings. Check the Firestore rules."); });
    // Loaded early so the pop-up opens straight from the click.
    loadGoogleScript().catch(() => {});
  }, []);
  if (!settings) return null;

  const save = async (e) => {
    e.preventDefault();
    const clientId = (settings.clientId || "").trim();
    const propertyId = (settings.propertyId || "").trim();
    if (!clientId.endsWith(".apps.googleusercontent.com")) return toast.warn("The client ID should end with .apps.googleusercontent.com");
    if (propertyId && !/^\d+$/.test(propertyId)) return toast.warn("The property number has digits only. It is not the ID that starts with G-");
    try {
      await GoogleSettings.save({ clientId, propertyId });
      setSettings({ ...settings, clientId, propertyId });
      setOpen(false);
      toast.success("Saved. Now click Connect Google.");
    } catch (err) { console.error(err); toast.error("Could not save. Check the Firestore rules."); }
  };
  const start = async () => {
    setBusy(true);
    try { await connect(settings.clientId); } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 flex-wrap text-sm text-slate-600">
        {!connected && settings.clientId && <button type="button" className={primary} onClick={start} disabled={busy}>{busy ? "Connecting..." : "Connect Google"}</button>}
        {connected && <button type="button" className={secondary} onClick={refresh} disabled={loading}>{loading ? "Loading..." : "Refresh"}</button>}
        <span>
          {at ? `Numbers from ${new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}` : "No numbers loaded yet"}
          {!connected && at ? ". Connect to update them." : ""}
        </span>
        <button type="button" className="underline" aria-expanded={open} onClick={() => setOpen(!open)}>Connection settings</button>
      </div>
      {error && <p role="alert" className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-sm">{error}</p>}
      {open && (
        <form onSubmit={save} className="bg-white border border-slate-200 rounded-lg p-5 grid gap-4 max-w-2xl">
          <label className="text-sm font-medium text-slate-700">Google client ID
            <input className={`${inputClass} mt-1 font-normal`} value={settings.clientId || ""} placeholder="1234-abc.apps.googleusercontent.com" onChange={(e) => setSettings({ ...settings, clientId: e.target.value })} />
          </label>
          <label className="text-sm font-medium text-slate-700">Google Analytics property number
            <input className={`${inputClass} mt-1 font-normal`} inputMode="numeric" value={settings.propertyId || ""} placeholder="Digits only, for example 123456789" onChange={(e) => setSettings({ ...settings, propertyId: e.target.value })} />
          </label>
          <p className="text-sm text-slate-500">In Google Cloud, allow this address under “Authorised JavaScript origins”: <code className="bg-slate-100 px-1">{window.location.origin}</code></p>
          <div><button className={primary}>Save settings</button></div>
        </form>
      )}
    </div>
  );
};
export default GoogleConnect;
