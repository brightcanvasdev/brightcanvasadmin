import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import { BlogService, FileService } from "../services/firebaseServices";
import RichTextEditor from "./RichTextEditor";
import SeoChecklist from "./SeoChecklist";
import { WEBSITE_URL, legacySlug, makeSlug, publishFields, readingTime } from "../utils";
import { toast } from "react-toastify";

const BlogEditor = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [formData, setFormData] = useState({
    blogTitle: "",
    imgLink: "",
    blogContent: "",
    imgAlt: "",
    slug: "",
    seoTitle: "",
    seoDescription: "",
    focusKeyword: params.get("keyword") || "",
    status: "draft",
  });
  const [original, setOriginal] = useState(null);
  const [loaded, setLoaded] = useState(mode !== "edit");
  // Old posts were written as HTML and may hold layouts the visual editor
  // would drop, so they open as HTML.
  const [view, setView] = useState(mode === "edit" ? "html" : "visual");

  const openVisual = () => {
    if (
      original &&
      !original.visual &&
      view === "html" &&
      !window.confirm("The visual editor can remove custom HTML styling from this older post. Continue?")
    )
      return;
    setView("visual");
  };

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
        setOriginal(blog);
        setFormData({
          blogTitle: blog.blogTitle || "",
          imgLink: blog.imgLink || "",
          imgAlt: blog.imgAlt || "",
          blogContent: blog.blogContent || "",
          slug: blog.slug || legacySlug(blog.blogTitle),
          seoTitle: blog.seoTitle || "",
          seoDescription: blog.seoDescription || "",
          focusKeyword: blog.focusKeyword || "",
          status: blog.status || "draft",
        });
        if (blog.visual) setView("visual");
        setLoaded(true);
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
    if (!formData.blogContent.trim()) {
      toast.warn("Write some content first");
      return;
    }
    setLoading(true);

    try {
      const slug = formData.slug || makeSlug(formData.blogTitle);
      if (!slug) {
        toast.warn("Add a web address for this post");
        return;
      }
      const others = await BlogService.getAll();
      if (others.some((b) => b.id !== id && (b.slug || legacySlug(b.blogTitle)) === slug)) {
        toast.warn("Another post already uses this web address");
        return;
      }
      const readTime = readingTime(formData.blogContent);
      const blogData = {
        ...formData,
        slug,
        readTime,
        visual: view === "visual" || Boolean(original?.visual),
        ...publishFields({ ...original, readTime }, formData.status),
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

                <label className="block text-sm font-medium text-slate-700">
                  Describe the header image
                  <input
                    type="text"
                    value={formData.imgAlt}
                    onChange={(e) => setFormData({ ...formData, imgAlt: e.target.value })}
                    placeholder="For example: orange logo sketches on a black desk"
                    className="w-full mt-2 p-3 border border-slate-300 rounded-lg font-normal"
                  />
                </label>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Blog Content</h3>
                <div className="flex gap-1">
                  {[["visual", "Visual", openVisual], ["html", "HTML", () => setView("html")], ["preview", "Preview", () => setView("preview")]].map(([key, label, onClick]) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={view === key}
                      onClick={onClick}
                      className={`px-3 py-2 rounded ${view === key ? "bg-blue-100 text-blue-700" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {!loaded ? (
                <p className="text-slate-500">Loading...</p>
              ) : view === "visual" ? (
                <RichTextEditor
                  value={formData.blogContent}
                  onChange={(html) => setFormData((f) => ({ ...f, blogContent: html }))}
                />
              ) : view === "preview" ? (
                <div
                  className="border border-slate-300 rounded-lg bg-slate-50 rich-text"
                  dangerouslySetInnerHTML={{ __html: formData.blogContent }}
                />
              ) : (
                <textarea
                  value={formData.blogContent}
                  onChange={(e) => setFormData({ ...formData, blogContent: e.target.value })}
                  className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  rows="20"
                  placeholder="Enter HTML content here..."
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
                    disabled={loading || !loaded}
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

            <SeoChecklist form={formData} onKeyword={(focusKeyword) => setFormData((f) => ({ ...f, focusKeyword }))} />

            <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
              <h3 className="text-lg font-semibold">Google search</h3>
              <label className="block text-sm font-medium text-slate-700">
                Search title ({formData.seoTitle.length}/60)
                <input
                  type="text"
                  value={formData.seoTitle}
                  onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                  placeholder={formData.blogTitle || "Uses the blog title"}
                  className="w-full mt-2 p-3 border border-slate-300 rounded-lg font-normal"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Search description ({formData.seoDescription.length}/155)
                <textarea
                  rows="4"
                  value={formData.seoDescription}
                  onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                  placeholder="Uses the start of the post if empty"
                  className="w-full mt-2 p-3 border border-slate-300 rounded-lg font-normal"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Web address
                <input
                  type="text"
                  value={formData.slug}
                  disabled={original?.status === "published"}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]+/g, "-") })}
                  placeholder={makeSlug(formData.blogTitle)}
                  className="w-full mt-2 p-3 border border-slate-300 rounded-lg font-normal disabled:bg-slate-100"
                />
              </label>
              <p className="text-xs text-slate-500 break-all">
                {WEBSITE_URL}/blog/blogPage/{formData.slug || makeSlug(formData.blogTitle)}
                {original?.status === "published" && ". Locked while published, so existing links keep working."}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BlogEditor;
