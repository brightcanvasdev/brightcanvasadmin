import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase-config";

const ref = () => collection(db, "enquiries");
export const EnquiryService = {
  getAll: async () =>
    (await getDocs(query(ref(), orderBy("createdAt", "desc")))).docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.() })),
  add: (data) => addDoc(ref(), { ...data, status: "new", createdAt: serverTimestamp() }),
  update: (id, data) => updateDoc(doc(db, "enquiries", id), data),
  remove: (id) => deleteDoc(doc(db, "enquiries", id)),
};
