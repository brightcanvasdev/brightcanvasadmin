import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { SettingsService } from "../services/firebaseServices";
import { DEFAULT_BUSINESS } from "../services/invoiceFormat";

// Shrinks the picture so it fits in the private settings record.
const readSignature = async (file) => {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 900 / picture.width, 600 / picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL("image/png");
  if (data.length > 700000) throw new Error("too large");
  return data;
};

const Settings = () => {
  const [loading, setLoading] = useState(false);
  const [fetchingSettings, setFetchingSettings] = useState(true);
  const [businessInfo, setBusinessInfo] = useState(DEFAULT_BUSINESS);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const settings = await SettingsService.get();
      setBusinessInfo({ ...DEFAULT_BUSINESS, ...settings });
    } catch (error) {
      console.error("Error fetching settings:", error);
      toast.error("Error loading settings");
    } finally {
      setFetchingSettings(false);
    }
  };

  const handleSignature = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const signature = await readSignature(file);
      setBusinessInfo((info) => ({ ...info, signature }));
      toast.info("Signature added. Press Save Settings to keep it.");
    } catch {
      toast.error("That picture could not be used. Try the PNG file.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await SettingsService.save(businessInfo);
      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingSettings) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
          <div className="h-96 bg-slate-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Settings</h1>

      <div className="max-w-2xl">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Business Information</h3>
          <p className="text-slate-600 mb-6">
            This information will be used in your invoices and throughout the
            application
          </p>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Business Name
              </label>
              <input
                type="text"
                value={businessInfo.name}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, name: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={businessInfo.email}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, email: e.target.value })
                  }
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={businessInfo.phone}
                  onChange={(e) =>
                    setBusinessInfo({ ...businessInfo, phone: e.target.value })
                  }
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Address
              </label>
              <textarea
                value={businessInfo.address}
                onChange={(e) =>
                  setBusinessInfo({ ...businessInfo, address: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
                required
              />
            </div>

            <div>
              <label
                htmlFor="gstin"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                GSTIN
              </label>
              <input
                id="gstin"
                type="text"
                value={businessInfo.gstin}
                onChange={(e) =>
                  setBusinessInfo({
                    ...businessInfo,
                    gstin: e.target.value.trim().toUpperCase(),
                  })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="pt-4 border-t">
              <h4 className="text-lg font-medium mb-4">Banking Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={businessInfo.accountNumber}
                    onChange={(e) =>
                      setBusinessInfo({
                        ...businessInfo,
                        accountNumber: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={businessInfo.bankName}
                    onChange={(e) =>
                      setBusinessInfo({
                        ...businessInfo,
                        bankName: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    value={businessInfo.ifsc}
                    onChange={(e) =>
                      setBusinessInfo({
                        ...businessInfo,
                        ifsc: e.target.value.trim().toUpperCase(),
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    value={businessInfo.country}
                    onChange={(e) =>
                      setBusinessInfo({
                        ...businessInfo,
                        country: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="text-lg font-medium mb-1">Signature and stamp</h4>
              <p className="text-sm text-slate-600 mb-4">
                Printed at the bottom of every invoice. Only people signed in to
                this panel can open it.
              </p>
              {businessInfo.signature && (
                <img
                  src={businessInfo.signature}
                  alt="Your signature and stamp"
                  className="mb-4 h-32 rounded-lg border border-slate-300 bg-white object-contain p-2"
                />
              )}
              <div className="flex flex-wrap items-center gap-4">
                <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 focus-within:ring-2 focus-within:ring-blue-500 hover:bg-slate-50">
                  {businessInfo.signature ? "Change picture" : "Choose picture"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleSignature}
                    className="sr-only"
                  />
                </label>
                {businessInfo.signature && (
                  <button
                    type="button"
                    onClick={() =>
                      setBusinessInfo({ ...businessInfo, signature: "" })
                    }
                    className="text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  //   return (
  //     <div className="p-6">
  //       <h1 className="text-3xl font-bold text-slate-800 mb-6">Settings</h1>

  //       <div className="max-w-2xl">
  //         <div className="bg-white rounded-lg shadow-md p-6">
  //           <h3 className="text-xl font-semibold mb-4">Business Information</h3>
  //           <p className="text-slate-600 mb-6">
  //             This information will be used in your invoices
  //           </p>

  //           <form onSubmit={handleSave} className="space-y-4">
  //             <div>
  //               <label className="block text-sm font-medium text-slate-700 mb-2">
  //                 Business Name
  //               </label>
  //               <input
  //                 type="text"
  //                 value={businessInfo.name}
  //                 onChange={(e) =>
  //                   setBusinessInfo({ ...businessInfo, name: e.target.value })
  //                 }
  //                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //               />
  //             </div>

  //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //               <div>
  //                 <label className="block text-sm font-medium text-slate-700 mb-2">
  //                   Email
  //                 </label>
  //                 <input
  //                   type="email"
  //                   value={businessInfo.email}
  //                   onChange={(e) =>
  //                     setBusinessInfo({ ...businessInfo, email: e.target.value })
  //                   }
  //                   className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                 />
  //               </div>
  //               <div>
  //                 <label className="block text-sm font-medium text-slate-700 mb-2">
  //                   Phone
  //                 </label>
  //                 <input
  //                   type="tel"
  //                   value={businessInfo.phone}
  //                   onChange={(e) =>
  //                     setBusinessInfo({ ...businessInfo, phone: e.target.value })
  //                   }
  //                   className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                 />
  //               </div>
  //             </div>

  //             <div>
  //               <label className="block text-sm font-medium text-slate-700 mb-2">
  //                 Address
  //               </label>
  //               <textarea
  //                 value={businessInfo.address}
  //                 onChange={(e) =>
  //                   setBusinessInfo({ ...businessInfo, address: e.target.value })
  //                 }
  //                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                 rows="3"
  //               />
  //             </div>

  //             <div className="pt-4 border-t">
  //               <h4 className="text-lg font-medium mb-4">Banking Information</h4>
  //               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  //                 <div>
  //                   <label className="block text-sm font-medium text-slate-700 mb-2">
  //                     Account Number
  //                   </label>
  //                   <input
  //                     type="text"
  //                     value={businessInfo.accountNumber}
  //                     onChange={(e) =>
  //                       setBusinessInfo({
  //                         ...businessInfo,
  //                         accountNumber: e.target.value,
  //                       })
  //                     }
  //                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                   />
  //                 </div>
  //                 <div>
  //                   <label className="block text-sm font-medium text-slate-700 mb-2">
  //                     Bank Name
  //                   </label>
  //                   <input
  //                     type="text"
  //                     value={businessInfo.bankName}
  //                     onChange={(e) =>
  //                       setBusinessInfo({
  //                         ...businessInfo,
  //                         bankName: e.target.value,
  //                       })
  //                     }
  //                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                   />
  //                 </div>
  //                 <div>
  //                   <label className="block text-sm font-medium text-slate-700 mb-2">
  //                     SWIFT Code
  //                   </label>
  //                   <input
  //                     type="text"
  //                     value={businessInfo.swiftCode}
  //                     onChange={(e) =>
  //                       setBusinessInfo({
  //                         ...businessInfo,
  //                         swiftCode: e.target.value,
  //                       })
  //                     }
  //                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                   />
  //                 </div>
  //                 <div>
  //                   <label className="block text-sm font-medium text-slate-700 mb-2">
  //                     Country
  //                   </label>
  //                   <input
  //                     type="text"
  //                     value={businessInfo.country}
  //                     onChange={(e) =>
  //                       setBusinessInfo({
  //                         ...businessInfo,
  //                         country: e.target.value,
  //                       })
  //                     }
  //                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
  //                   />
  //                 </div>
  //               </div>
  //             </div>

  //             <div className="pt-6">
  //               <button
  //                 type="submit"
  //                 disabled={loading}
  //                 className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
  //               >
  //                 {loading ? "Saving..." : "Save Settings"}
  //               </button>
  //             </div>
  //           </form>
  //         </div>

  //         {/* Firebase Integration Instructions */}
  //         <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
  //           <h4 className="text-lg font-semibold text-blue-800 mb-3">
  //             🔥 Firebase Setup Required
  //           </h4>
  //           <div className="text-sm text-blue-700 space-y-2">
  //             <p>
  //               <strong>1. Install dependencies:</strong>
  //             </p>
  //             <code className="bg-blue-100 px-2 py-1 rounded text-xs">
  //               npm install firebase jspdf html2canvas
  //             </code>

  //             <p className="mt-3">
  //               <strong>
  //                 2. Replace firebaseConfig with your project config
  //               </strong>
  //             </p>
  //             <p>
  //               <strong>3. Set up Firestore collections:</strong>
  //             </p>
  //             <ul className="list-disc ml-4 space-y-1">
  //               <li>
  //                 <code>blogs</code> - for blog posts
  //               </li>
  //               <li>
  //                 <code>invoices</code> - for invoice data
  //               </li>
  //             </ul>

  //             <p className="mt-3">
  //               <strong>
  //                 4. Enable Authentication and add admin user via Firebase Console
  //               </strong>
  //             </p>
  //           </div>
  //         </div>
  //       </div>
  //     </div>
  //   );
};

export default Settings;
