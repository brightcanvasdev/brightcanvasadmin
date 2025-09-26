import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { BlogService, FileService } from "../services/firebaseServices";
import { toast } from "react-toastify";

const BlogEditor = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [formData, setFormData] = useState({
    blogTitle: "",
    imgLink: "",
    blogContent: "",
    readTime: "5",
    status: "draft",
  });
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (mode === "edit" && id) {
      fetchBlog();
    }
  }, [mode, id]);

  const fetchBlog = async () => {
    try {
      const blogs = await BlogService.getAll();
      const blog = blogs.find((b) => b.id === id);
      if (blog) {
        setFormData({
          blogTitle: blog.blogTitle || "",
          imgLink: blog.imgLink || "",
          blogContent: blog.blogContent || "",
          readTime: blog.readTime || "5",
          status: blog.status || "draft",
        });
      }
    } catch (error) {
      console.error("Error fetching blog:", error);
      toast.error("Error loading blog");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      toast.warn("File size must be less than 10MB");
      return;
    }

    // Check if file is an image
    if (!file.type.startsWith("image/")) {
      toast.info("Please select an image file");
      return;
    }

    setImageUploading(true);
    try {
      const imageUrl = await FileService.uploadImage(file);
      setFormData({ ...formData, imgLink: imageUrl });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const blogData = {
        ...formData,
        datePosted:
          formData.status === "published"
            ? `${new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })} - ${formData.readTime} min read`
            : "Draft",
      };

      if (mode === "edit") {
        await BlogService.update(id, blogData);
        toast.success("Blog updated successfully!");
      } else {
        await BlogService.create(blogData);
        toast.success("Blog created successfully!");
      }

      navigate("/blogs");
    } catch (error) {
      console.error("Error saving blog:", error);

      toast.error("Error saving blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          {mode === "edit" ? "Edit Blog" : "Create New Blog"}
        </h1>
        <Link to="/blogs" className="text-slate-600 hover:text-slate-800">
          ← Back to Blogs
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Blog Details</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Blog Title
                  </label>
                  <input
                    type="text"
                    value={formData.blogTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, blogTitle: e.target.value })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Header Image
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
                      value={formData.imgLink}
                      onChange={(e) =>
                        setFormData({ ...formData, imgLink: e.target.value })
                      }
                      className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                    {formData.imgLink && (
                      <img
                        src={formData.imgLink}
                        alt="Preview"
                        className="mt-2 w-32 h-20 object-cover rounded"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Read Time (minutes)
                  </label>
                  <input
                    type="number"
                    value={formData.readTime}
                    onChange={(e) =>
                      setFormData({ ...formData, readTime: e.target.value })
                    }
                    className="w-20 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="1"
                    max="60"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Blog Content</h3>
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
                  dangerouslySetInnerHTML={{ __html: formData.blogContent }}
                />
              ) : (
                <textarea
                  value={formData.blogContent}
                  onChange={(e) =>
                    setFormData({ ...formData, blogContent: e.target.value })
                  }
                  className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  rows="20"
                  placeholder="Enter HTML content here..."
                  required
                />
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
                      ? "Update Blog"
                      : "Save Blog"}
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

export default BlogEditor;
