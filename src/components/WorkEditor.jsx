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
    accordionItems: [
      {
        id: 0,
        title: "",
        description: "",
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
          accordionItems: work.accordionItems || [
            { id: 0, title: "", description: "" },
          ],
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
        "Error uploading image. Please check your Cloudinary configuration.",
      );
    } finally {
      setImageUploading(false);
    }
  };

  const addAccordionItem = () => {
    const maxId =
      formData.accordionItems.length > 0
        ? Math.max(...formData.accordionItems.map((item) => item.id))
        : -1;

    setFormData({
      ...formData,
      accordionItems: [
        ...formData.accordionItems,
        {
          id: maxId + 1,
          title: "",
          description: "",
        },
      ],
    });
  };

  const updateAccordionItem = (index, field, value) => {
    const updatedItems = [...formData.accordionItems];
    updatedItems[index][field] = value;
    setFormData({ ...formData, accordionItems: updatedItems });
  };

  const removeAccordionItem = (index) => {
    setFormData({
      ...formData,
      accordionItems: formData.accordionItems.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Filter out empty accordion items
      const filteredAccordionItems = formData.accordionItems.filter(
        (item) => item.title.trim() !== "",
      );

      const workData = {
        ...formData,
        accordionItems: filteredAccordionItems,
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

            {/* Accordion Items Section */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Accordion Items</h3>
                <button
                  type="button"
                  onClick={addAccordionItem}
                  className="bg-blue-100 text-blue-700 px-3 py-2 rounded hover:bg-blue-200"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-4">
                {formData.accordionItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-4 border border-slate-200 rounded-lg bg-slate-50"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium text-slate-600">
                        Item #{index + 1}
                      </span>
                      {formData.accordionItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAccordionItem(index)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Accordion Title
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Brand Strategy, Design Process"
                          value={item.title}
                          onChange={(e) =>
                            updateAccordionItem(index, "title", e.target.value)
                          }
                          className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                          Description (shown when expanded)
                        </label>
                        <textarea
                          placeholder="Enter the description that will appear when this accordion is clicked..."
                          value={item.description}
                          onChange={(e) =>
                            updateAccordionItem(
                              index,
                              "description",
                              e.target.value,
                            )
                          }
                          className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                          rows="4"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {formData.accordionItems.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-800 mb-2">
                    📋 Preview:{" "}
                    {
                      formData.accordionItems.filter(
                        (item) => item.title.trim() !== "",
                      ).length
                    }{" "}
                    accordion item(s)
                  </p>
                  <div className="space-y-2">
                    {formData.accordionItems
                      .filter((item) => item.title.trim() !== "")
                      .map((item, index) => (
                        <div key={index} className="text-sm">
                          <div className="font-medium text-slate-700">
                            ▸ {item.title}
                          </div>
                          {item.description && (
                            <div className="text-xs text-slate-500 ml-3 mt-1">
                              {item.description.substring(0, 80)}
                              {item.description.length > 80 ? "..." : ""}
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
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

export default WorkEditor;
