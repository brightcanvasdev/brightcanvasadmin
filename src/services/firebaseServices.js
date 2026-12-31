import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase-config";

// Settings Service
export const SettingsService = {
  // Get business settings
  get: async () => {
    try {
      const docRef = doc(db, "settings", "business");
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        // Return default settings if none exist
        return {
          name: "Bright Canvas",
          email: "info@brightcanvas.in",
          phone: "(218) 356 9954",
          address: "2161 Ferrell Street, MN, 56545",
          accountNumber: "",
          bankName: "",
          swiftCode: "",
          country: "India",
        };
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      throw error;
    }
  },

  // Save business settings
  save: async (settingsData) => {
    try {
      const docRef = doc(db, "settings", "business");
      await setDoc(
        docRef,
        {
          ...settingsData,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Error saving settings:", error);
      throw error;
    }
  },
};

// Website text, search settings and the publish link
export const SiteContentService = {
  get: async () => (await getDoc(doc(db, "siteContent", "site"))).data() || {},
  save: (data) =>
    setDoc(doc(db, "siteContent", "site"), {
      ...data,
      updatedAt: serverTimestamp(),
    }),
  // Kept apart from the public text, because anyone with it can rebuild the site.
  getPublishHook: async () =>
    (await getDoc(doc(db, "settings", "publish"))).data()?.hook || "",
  savePublishHook: (hook) => setDoc(doc(db, "settings", "publish"), { hook }),
};

// Sorted here, not by the database, which leaves out any item that has no "createdAt".
const toDate = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : undefined);
const when = (x) => {
  const written = (x.datePosted || "").split(" - ")[0];
  return (x.createdAt || new Date(written || 0)).getTime() || x.updatedAt?.getTime() || 0;
};
const newestFirst = (list) => list.sort((a, b) => when(b) - when(a));

// Blog Service
export const BlogService = {
  // Create blog
  create: async (blogData) => {
    try {
      const docRef = await addDoc(collection(db, "blogs"), {
        ...blogData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating blog:", error);
      throw error;
    }
  },

  // Get all blogs
  getAll: async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "blogs"));
      return newestFirst(querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: toDate(doc.data().createdAt),
        updatedAt: toDate(doc.data().updatedAt),
      })));
    } catch (error) {
      console.error("Error fetching blogs:", error);
      throw error;
    }
  },

  // Update blog
  update: async (id, blogData) => {
    try {
      const blogRef = doc(db, "blogs", id);
      await updateDoc(blogRef, {
        ...blogData,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating blog:", error);
      throw error;
    }
  },

  // Delete blog
  delete: async (id) => {
    try {
      await deleteDoc(doc(db, "blogs", id));
    } catch (error) {
      console.error("Error deleting blog:", error);
      throw error;
    }
  },

  // Get published blogs (for main website)
  getPublished: async () => {
    try {
      const q = query(
        collection(db, "blogs"),
        where("status", "==", "published"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      }));
    } catch (error) {
      console.error("Error fetching published blogs:", error);
      throw error;
    }
  },
};

// Work Projects Service
export const WorkService = {
  // Create work project
  create: async (workData) => {
    try {
      const docRef = await addDoc(collection(db, "works"), {
        ...workData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating work project:", error);
      throw error;
    }
  },

  // Get all work projects
  getAll: async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "works"));
      return newestFirst(querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: toDate(doc.data().createdAt),
        updatedAt: toDate(doc.data().updatedAt),
      })));
    } catch (error) {
      console.error("Error fetching work projects:", error);
      throw error;
    }
  },

  // Update work project
  update: async (id, workData) => {
    try {
      const workRef = doc(db, "works", id);
      await updateDoc(workRef, {
        ...workData,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating work project:", error);
      throw error;
    }
  },

  // Delete work project
  delete: async (id) => {
    try {
      await deleteDoc(doc(db, "works", id));
    } catch (error) {
      console.error("Error deleting work project:", error);
      throw error;
    }
  },

  // Get published work projects (for main website)
  getPublished: async () => {
    try {
      const q = query(
        collection(db, "works"),
        where("status", "==", "published"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      }));
    } catch (error) {
      console.error("Error fetching published work projects:", error);
      throw error;
    }
  },
};

// Invoice Service
export const InvoiceService = {
  // Create invoice
  create: async (invoiceData) => {
    try {
      // Generate invoice number
      const invoicesSnapshot = await getDocs(collection(db, "invoices"));
      const invoiceNumber = `#${String(invoicesSnapshot.size + 1).padStart(
        4,
        "0"
      )}`;

      const docRef = await addDoc(collection(db, "invoices"), {
        ...invoiceData,
        invoiceNumber,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error creating invoice:", error);
      throw error;
    }
  },

  // Get all invoices
  getAll: async () => {
    try {
      const q = query(collection(db, "invoices"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      }));
    } catch (error) {
      console.error("Error fetching invoices:", error);
      throw error;
    }
  },

  // Update invoice
  update: async (id, invoiceData) => {
    try {
      const invoiceRef = doc(db, "invoices", id);
      await updateDoc(invoiceRef, {
        ...invoiceData,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating invoice:", error);
      throw error;
    }
  },

  // Delete invoice
  delete: async (id) => {
    try {
      await deleteDoc(doc(db, "invoices", id));
    } catch (error) {
      console.error("Error deleting invoice:", error);
      throw error;
    }
  },
};

// Cloudinary File Service
export const FileService = {
  uploadImage: async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      // formData.append("upload_preset", "blog_images");
      formData.append(
        "upload_preset",
        import.meta.env.VITE_REACT_APP_CLOUDINARY_UPLOAD_PRESET
      );

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${
          import.meta.env.VITE_REACT_APP_CLOUDINARY_CLOUD_NAME
        }/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error("Error uploading image to Cloudinary:", error);
      throw error;
    }
  },
};
