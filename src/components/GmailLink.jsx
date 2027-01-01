import React, { useState } from "react";
import { toast } from "react-toastify";
import { LINK, askGmail, mailScript } from "../services/mail";
import { inputClass, primary, secondary } from "./ui";

const STEPS = [
  <>Press <strong>Copy the script</strong>. It is made for this panel, so keep it private.</>,
  <>Open <a className="underline" href="https://script.google.com" target="_blank" rel="noreferrer">Google Apps Script</a>, signed in as <strong>info@brightcanvas.in</strong>. Open your alert project, or press <strong>New project</strong>. Replace all the code with the script and save.</>,
  <>On the left, press <strong>+</strong> next to <strong>Services</strong>, choose <strong>Gmail API</strong> and press <strong>Add</strong>.</>,
  <>At the top choose <strong>start</strong>, press <strong>Run</strong> and allow the permission. The log should say “Ready”.</>,
  <>Press <strong>Deploy</strong>, then <strong>New deployment</strong>, type <strong>Web app</strong>. Execute as <strong>Me</strong>, access <strong>Anyone</strong>. Deploy and copy the link that ends in /exec.</>,
  <>Paste the link below and press <strong>Save and check</strong>.</>,
];

const GmailLink = ({ link, onChange, onSave }) => {
  const [state, setState] = useState(null);
  const [busy, setBusy] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(await mailScript()); toast.success("Script copied. Paste it into Google Apps Script."); }
    catch (error) { console.error(error); toast.error("Could not copy the script. Check the Firestore rules, then try again."); }
  };
  const check = async () => {
    if (!LINK.test(link)) return setState({ bad: "Paste the link that starts with https://script.google.com and ends with /exec." });
    setBusy(true); setState(null);
    try {
      if (!(await onSave())) return;
      const got = await askGmail(link, "ping");
      if (!got.gmail) setState({ bad: "The script answers, but the Gmail API is not added yet. Do step 3 and step 4, then deploy a new version." });
      else if (got.account !== got.inbox) setState({ bad: `The script runs as ${got.account || "another account"}. Set it up while signed in as ${got.inbox}.` });
      else setState({ good: `Connected to ${got.account}. Open Enquiries to see your conversations.` });
    } catch (error) { setState({ bad: error.message }); } finally { setBusy(false); }
  };
  return (
    <section className="bg-white rounded-lg shadow-md p-6" id="gmail">
      <h2 className="text-lg font-semibold mb-1">Gmail connection</h2>
      <p className="text-sm text-slate-500 mb-3">Puts every website enquiry in the info@brightcanvas.in inbox, and keeps replies in step between Gmail and this panel. Leave the link empty to turn it off.</p>
      <details className="mb-4" open={!link}>
        <summary className="cursor-pointer text-sm font-medium text-slate-700">How to set it up</summary>
        <ol className="list-decimal pl-5 mt-3 space-y-2 text-sm text-slate-700">{STEPS.map((s, i) => <li key={i}>{s}</li>)}</ol>
      </details>
      <div className="flex gap-2 flex-wrap">
        <input aria-label="Gmail connection link" className={`${inputClass} !w-auto flex-1 min-w-64`} value={link} onChange={(e) => { setState(null); onChange(e.target.value.trim()); }} placeholder="https://script.google.com/macros/s/.../exec" />
        <button type="button" onClick={copy} className={secondary}>Copy the script</button>
        <button type="button" onClick={check} disabled={busy} className={primary}>{busy ? "Checking..." : "Save and check"}</button>
      </div>
      <p role="status" className={`text-sm mt-3 ${state?.bad ? "text-red-700" : "text-green-700"}`}>{state?.bad || state?.good}</p>
    </section>
  );
};
export default GmailLink;
