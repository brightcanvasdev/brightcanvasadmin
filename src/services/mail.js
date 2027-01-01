import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase-config";
import template from "../mail/gmail-script.js?raw";

// Talks to the Google script that runs inside the info@ mailbox.
export const LINK = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;
const keyDoc = () => doc(db, "settings", "mail"); // admin only, unlike the site text

/** The private key shared by this panel and the script. Made once. */
export const mailKey = async () => {
  const saved = (await getDoc(keyDoc())).data()?.key;
  if (saved) return saved;
  const key = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await setDoc(keyDoc(), { key });
  return key;
};
export const mailScript = async () => template.replace("__KEY__", await mailKey());

const PLAIN = {
  "wrong-key": "The Google script has an old key. Copy the script again on the Site Content page and deploy a new version.",
  "unknown-action": "The Google script is an older version. Copy it again on the Site Content page and deploy a new version.",
  "not-in-gmail": "This conversation was deleted in Gmail.",
  "no-email": "This lead has no email address.",
};
export const askGmail = async (url, action, data = {}) => {
  let answer;
  try {
    // Sent as plain text on purpose: Google scripts cannot answer a browser's JSON pre-check.
    const res = await fetch(url, { method: "POST", body: JSON.stringify({ ...data, action, key: await mailKey() }), signal: AbortSignal.timeout(60000) });
    answer = await res.json();
  } catch (error) {
    console.error(error);
    throw new Error(error.name === "TimeoutError" ? "Gmail took too long to answer. Try again." : "Could not reach the Google script. Check that its access is set to Anyone.", { cause: error });
  }
  // The first alert script answers "ok" without knowing any action.
  if (!answer || answer.error || !answer.ok) throw new Error(PLAIN[answer?.error] || answer?.error || PLAIN["unknown-action"]);
  return answer;
};

export const linkedAccount = async () => {
  const url = (await getDoc(doc(db, "siteContent", "site"))).data()?.alertUrl || "";
  return LINK.test(url) ? url : "";
};
export const slim = (e) => ({ id: e.id, name: e.name, email: e.email, url: e.url, message: e.message });
export const gmailLink = (thread) => `https://mail.google.com/mail/?authuser=info@brightcanvas.in#all/${thread}`;
