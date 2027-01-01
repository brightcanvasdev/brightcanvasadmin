import React, { useEffect, useRef, useState } from "react";
import { askGmail, gmailLink, slim } from "../services/mail";
import { inputClass, primary } from "./ui";

/** The emails of one enquiry, with a reply box. Sent from info@ in the same Gmail conversation. */
const Conversation = ({ enquiry, url, onChange }) => {
  const [mail, setMail] = useState(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const changed = useRef(onChange);
  useEffect(() => { changed.current = onChange; });
  const item = useRef(slim(enquiry));
  // Read again whenever the last check found a newer message.
  const newest = enquiry.mail?.lastAt;
  useEffect(() => {
    let live = true;
    askGmail(url, "thread", { item: item.current })
      .then((got) => { if (live) { setMail(got); setError(""); changed.current(got.messages); } })
      .catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [url, newest]);

  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true); setError("");
    try {
      const got = await askGmail(url, "reply", { item: item.current, text });
      setMail(got); setText(""); changed.current(got.messages, true);
    } catch (e) { setError(`${e.message} Check the conversation in Gmail before sending it again.`); } finally { setSending(false); }
  };
  return (
    <div className="mt-5 pt-5 border-t border-slate-200">
      {!mail && !error && <p className="text-sm text-slate-600">Loading the conversation...</p>}
      {mail && (
        <ul className="space-y-3">
          {mail.messages.map((m, i) => (
            <li key={i} className={`rounded-lg p-4 text-sm max-w-2xl ${m.us ? "bg-orange-50 border border-orange-200 ml-auto" : "bg-slate-50 border border-slate-200"}`}>
              <p className="text-xs text-slate-600"><strong>{m.us ? "You" : m.from}</strong> · {new Date(m.at).toLocaleString("en-IN")}</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-slate-800">{m.text}</p>
              {m.files.length > 0 && <p className="mt-2 text-xs text-slate-600">Attached: {m.files.join(", ")}. Open it in Gmail.</p>}
            </li>
          ))}
          {!mail.messages.length && <li className="text-sm text-slate-600">No emails yet. Your message below starts the conversation.</li>}
        </ul>
      )}
      <label className="block mt-4 text-sm font-medium text-slate-700">Reply to {enquiry.name}
        <textarea rows="4" className={`${inputClass} mt-1 font-normal`} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="flex gap-3 items-center mt-3 flex-wrap">
        <button type="button" className={primary} onClick={send} disabled={sending || !text.trim() || !mail}>{sending ? "Sending..." : "Send from info@"}</button>
        {(mail?.thread || enquiry.mail?.thread) && <a className="underline text-sm text-slate-700" href={gmailLink(mail?.thread || enquiry.mail.thread)} target="_blank" rel="noreferrer">Open in Gmail</a>}
      </div>
      <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>
    </div>
  );
};
export default Conversation;
