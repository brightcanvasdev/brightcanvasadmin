import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase-config";

// The web address is the document's id, so two pages can never share one.
const ref = (slug) => doc(db, "servicePages", slug);
export const ServicePageService = {
  getAll: async () =>
    (await getDocs(collection(db, "servicePages"))).docs
      .map((d) => ({ ...d.data(), slug: d.id }))
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.slug.localeCompare(b.slug)),
  get: async (slug) => {
    const snap = await getDoc(ref(slug));
    return snap.exists() ? { ...snap.data(), slug } : null;
  },
  save: (page) => setDoc(ref(page.slug), { ...page, updatedAt: serverTimestamp() }),
  setStatus: (slug, status) => updateDoc(ref(slug), { status, updatedAt: serverTimestamp() }),
  remove: (slug) => deleteDoc(ref(slug)),
};
