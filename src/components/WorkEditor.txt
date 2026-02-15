import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { WorkService, FileService } from "../services/firebaseServices";

const WorkEditor = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    workImage: "",
    description: "",
    services: [
      {
        id: 0,
        title: "",
      },
    ],
    status: "draft",
  });
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (mode === "edit" && id) {
      fetchWork();
    }
  }, [mode, id]);

  const fetchWork = async () => {
    try {
      const works = await WorkService.getAll();
      const work = works.find((w) => w.id === id);
      if (work) {
        setFormData({
          title: work.title || "",
          workImage: work.workImage || "",
          description: work.description || "",
          services: work.services || [{ id: 0, title: "" }],
          status: work.status || "draft",
        });
      }
    } catch (error) {
      console.error("Error fetching work project:", error);
      toast.error("Error loading work project");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setImageUploading(true);
    try {
      const imageUrl = await FileService.uploadImage(file);
      setFormData({ ...formData, workImage: imageUrl });
      toast.success("Image uploaded successfully to Cloudinary!");
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error(
        "Error uploading image. Please check your Cloudinary configuration."
      );
    } finally {
      setImageUploading(false);
    }
  };

  const addService = () => {
    const maxId =
      formData.services.length > 0
        ? Math.max(...formData.services.map((s) => s.id))
        : -1;

    setFormData({
      ...formData,
      services: [
        ...formData.services,
        {
          id: maxId + 1,
          title: "",
        },
      ],
    });
  };

  const updateService = (index, field, value) => {
    const updatedServices = [...formData.services];
    updatedServices[index][field] = value;
    setFormData({ ...formData, services: updatedServices });
  };

  const removeService = (index) => {
    setFormData({
      ...formData,
      services: formData.services.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Filter out empty services
      const filteredServices = formData.services.filter(
        (service) => service.title.trim() !== ""
      );

      const workData = {
        ...formData,
        services: filteredServices,
      };

      if (mode === "edit") {
        await WorkService.update(id, workData);
        toast.success("Work project updated successfully!");
      } else {
        await WorkService.create(workData);
        toast.success("Work project created successfully!");
      }

      navigate("/works");
    } catch (error) {
      console.error("Error saving work project:", error);
      toast.error("Error saving work project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          {mode === "edit" ? "Edit Work Project" : "Create New Work Project"}
        </h1>
        <Link to="/works" className="text-slate-600 hover:text-slate-800">
          ← Back to Works
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Project Details</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Project Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Work Image
                  </label>
                  <div className="space-y-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    {imageUploading && (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <p className="text-sm text-blue-600">
                          Uploading to Cloudinary...
                        </p>
                      </div>
                    )}
                    <input
                      type="url"
                      placeholder="Or paste image URL"
                      value={formData.workImage}
                      onChange={(e) =>
                        setFormData({ ...formData, workImage: e.target.value })
                      }
                      className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                    {formData.workImage && (
                      <img
                        src={formData.workImage}
                        alt="Preview"
                        className="mt-2 w-32 h-20 object-cover rounded"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Project Description</h3>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="px-3 py-2 bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                >
                  {showPreview ? "Edit HTML" : "Preview"}
                </button>
              </div>

              {showPreview ? (
                <div
                  className="border border-slate-300 rounded-lg p-4 min-h-96 bg-slate-50 prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: formData.description }}
                />
              ) : (
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  rows="15"
                  placeholder="Enter HTML description here..."
                  required
                />
              )}
            </div>

            {/* Services Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Services Provided</h3>
                <button
                  type="button"
                  onClick={addService}
                  className="bg-blue-100 text-blue-700 px-3 py-2 rounded hover:bg-blue-200"
                >
                  Add Service
                </button>
              </div>

              <div className="space-y-4">
                {formData.services.map((service, index) => (
                  <div
                    key={service.id}
                    className="p-4 border border-slate-200 rounded-lg"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-10">
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Service Title
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Website Layout Design, Brand Identity Integration"
                          value={service.title}
                          onChange={(e) =>
                            updateService(index, "title", e.target.value)
                          }
                          className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="md:col-span-2">
                        {formData.services.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeService(index)}
                            className="w-full bg-red-100 text-red-700 p-2 rounded hover:bg-red-200"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {formData.services.length > 0 && (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm font-medium text-slate-700 mb-2">
                    Services Preview (will appear as bullet points):
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {formData.services
                      .filter((service) => service.title.trim() !== "")
                      .map((service) => (
                        <li key={service.id} className="text-sm text-slate-600">
                          {service.title}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Publish Settings</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div className="pt-4 border-t">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                  >
                    {loading
                      ? "Saving..."
                      : mode === "edit"
                      ? "Update Project"
                      : "Save Project"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

// const WorkEditor = ({ mode = "create" }) => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [imageUploading, setImageUploading] = useState(false);
//   const [formData, setFormData] = useState({
//     title: "",
//     workImage: "",
//     description: "",
//     services: [
//       {
//         name: "",
//         details: "",
//       },
//     ],
//     status: "draft",
//   });
//   const [showPreview, setShowPreview] = useState(false);

//   useEffect(() => {
//     if (mode === "edit" && id) {
//       fetchWork();
//     }
//   }, [mode, id]);

//   const fetchWork = async () => {
//     try {
//       const works = await WorkService.getAll();
//       const work = works.find((w) => w.id === id);
//       if (work) {
//         setFormData({
//           title: work.title || "",
//           workImage: work.workImage || "",
//           description: work.description || "",
//           services: work.services || [{ name: "", details: "" }],
//           status: work.status || "draft",
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching work project:", error);
//       alert("Error loading work project");
//     }
//   };

//   const handleImageUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (file.size > 10 * 1024 * 1024) {
//       // 10MB limit
//       alert("File size must be less than 10MB");
//       return;
//     }

//     // Check if file is an image
//     if (!file.type.startsWith("image/")) {
//       alert("Please select an image file");
//       return;
//     }

//     setImageUploading(true);
//     try {
//       const imageUrl = await FileService.uploadImage(file);
//       setFormData({ ...formData, workImage: imageUrl });
//       alert("Image uploaded successfully to Cloudinary!");
//     } catch (error) {
//       console.error("Error uploading image:", error);
//       alert(
//         "Error uploading image. Please check your Cloudinary configuration."
//       );
//     } finally {
//       setImageUploading(false);
//     }
//   };

//   const addService = () => {
//     setFormData({
//       ...formData,
//       services: [
//         ...formData.services,
//         {
//           name: "",
//           details: "",
//         },
//       ],
//     });
//   };

//   const updateService = (index, field, value) => {
//     const updatedServices = [...formData.services];
//     updatedServices[index][field] = value;
//     setFormData({ ...formData, services: updatedServices });
//   };

//   const removeService = (index) => {
//     setFormData({
//       ...formData,
//       services: formData.services.filter((_, i) => i !== index),
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       // Filter out empty services
//       const filteredServices = formData.services.filter(
//         (service) => service.name.trim() !== ""
//       );

//       const workData = {
//         ...formData,
//         services: filteredServices,
//       };

//       if (mode === "edit") {
//         await WorkService.update(id, workData);
//         alert("Work project updated successfully!");
//       } else {
//         await WorkService.create(workData);
//         alert("Work project created successfully!");
//       }

//       navigate("/works");
//     } catch (error) {
//       console.error("Error saving work project:", error);
//       alert("Error saving work project");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-6">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold text-slate-800">
//           {mode === "edit" ? "Edit Work Project" : "Create New Work Project"}
//         </h1>
//         <Link to="/works" className="text-slate-600 hover:text-slate-800">
//           ← Back to Works
//         </Link>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           <div className="lg:col-span-2 space-y-6">
//             <div className="bg-white rounded-lg shadow-md p-6">
//               <h3 className="text-lg font-semibold mb-4">Project Details</h3>

//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-slate-700 mb-2">
//                     Project Title
//                   </label>
//                   <input
//                     type="text"
//                     value={formData.title}
//                     onChange={(e) =>
//                       setFormData({ ...formData, title: e.target.value })
//                     }
//                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium text-slate-700 mb-2">
//                     Work Image
//                   </label>
//                   <div className="space-y-3">
//                     <input
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageUpload}
//                       className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     />
//                     {imageUploading && (
//                       <div className="flex items-center space-x-2">
//                         <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
//                         <p className="text-sm text-blue-600">
//                           Uploading to Cloudinary...
//                         </p>
//                       </div>
//                     )}
//                     <input
//                       type="url"
//                       placeholder="Or paste image URL"
//                       value={formData.workImage}
//                       onChange={(e) =>
//                         setFormData({ ...formData, workImage: e.target.value })
//                       }
//                       className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       required
//                     />
//                     {formData.workImage && (
//                       <img
//                         src={formData.workImage}
//                         alt="Preview"
//                         className="mt-2 w-32 h-20 object-cover rounded"
//                       />
//                     )}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-white rounded-lg shadow-md p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-lg font-semibold">Project Description</h3>
//                 <button
//                   type="button"
//                   onClick={() => setShowPreview(!showPreview)}
//                   className="px-3 py-2 bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
//                 >
//                   {showPreview ? "Edit HTML" : "Preview"}
//                 </button>
//               </div>

//               {showPreview ? (
//                 <div
//                   className="border border-slate-300 rounded-lg p-4 min-h-96 bg-slate-50 prose max-w-none"
//                   dangerouslySetInnerHTML={{ __html: formData.description }}
//                 />
//               ) : (
//                 <textarea
//                   value={formData.description}
//                   onChange={(e) =>
//                     setFormData({ ...formData, description: e.target.value })
//                   }
//                   className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
//                   rows="15"
//                   placeholder="Enter HTML description here..."
//                   required
//                 />
//               )}
//             </div>

//             {/* Services Section */}
//             <div className="bg-white rounded-lg shadow-md p-6">
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="text-lg font-semibold">Services Provided</h3>
//                 <button
//                   type="button"
//                   onClick={addService}
//                   className="bg-blue-100 text-blue-700 px-3 py-2 rounded hover:bg-blue-200"
//                 >
//                   Add Service
//                 </button>
//               </div>

//               <div className="space-y-4">
//                 {formData.services.map((service, index) => (
//                   <div
//                     key={index}
//                     className="p-4 border border-slate-200 rounded-lg"
//                   >
//                     <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
//                       <div className="md:col-span-4">
//                         <label className="block text-sm font-medium text-slate-700 mb-1">
//                           Service Name
//                         </label>
//                         <input
//                           type="text"
//                           placeholder="e.g., Brand Identity, Web Development"
//                           value={service.name}
//                           onChange={(e) =>
//                             updateService(index, "name", e.target.value)
//                           }
//                           className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                         />
//                       </div>
//                       <div className="md:col-span-6">
//                         <label className="block text-sm font-medium text-slate-700 mb-1">
//                           Service Details (Optional)
//                         </label>
//                         <input
//                           type="text"
//                           placeholder="Additional details about this service"
//                           value={service.details}
//                           onChange={(e) =>
//                             updateService(index, "details", e.target.value)
//                           }
//                           className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                         />
//                       </div>
//                       <div className="md:col-span-2">
//                         {formData.services.length > 1 && (
//                           <button
//                             type="button"
//                             onClick={() => removeService(index)}
//                             className="w-full bg-red-100 text-red-700 p-2 rounded hover:bg-red-200"
//                           >
//                             Remove
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               {formData.services.length > 0 && (
//                 <div className="mt-4 p-3 bg-slate-50 rounded-lg">
//                   <p className="text-sm font-medium text-slate-700 mb-2">
//                     Services Preview (will appear as bullet points):
//                   </p>
//                   <ul className="list-disc list-inside space-y-1">
//                     {formData.services
//                       .filter((service) => service.name.trim() !== "")
//                       .map((service, index) => (
//                         <li key={index} className="text-sm text-slate-600">
//                           {service.name}
//                           {service.details && (
//                             <span className="text-slate-500">
//                               {" "}
//                               - {service.details}
//                             </span>
//                           )}
//                         </li>
//                       ))}
//                   </ul>
//                 </div>
//               )}
//             </div>
//           </div>

//           <div className="space-y-6">
//             <div className="bg-white rounded-lg shadow-md p-6">
//               <h3 className="text-lg font-semibold mb-4">Publish Settings</h3>

//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-slate-700 mb-2">
//                     Status
//                   </label>
//                   <select
//                     value={formData.status}
//                     onChange={(e) =>
//                       setFormData({ ...formData, status: e.target.value })
//                     }
//                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                   >
//                     <option value="draft">Draft</option>
//                     <option value="published">Published</option>
//                   </select>
//                 </div>

//                 <div className="pt-4 border-t">
//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
//                   >
//                     {loading
//                       ? "Saving..."
//                       : mode === "edit"
//                       ? "Update Project"
//                       : "Save Project"}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// };

export default WorkEditor;
