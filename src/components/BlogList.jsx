import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BlogService } from "../services/firebaseServices";
import { toast } from "react-toastify";

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const blogData = await BlogService.getAll();
      setBlogs(blogData);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      toast.error("Error fetching blogs");
    } finally {
      setLoading(false);
    }
  };

  const filteredBlogs =
    filter === "all" ? blogs : blogs.filter((blog) => blog.status === filter);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this blog?")) {
      try {
        await BlogService.delete(id);
        setBlogs(blogs.filter((blog) => blog.id !== id));
        toast.success("Blog deleted successfully");
      } catch (error) {
        console.error("Error deleting blog:", error);
        toast.error("Error deleting blog");
      }
    }
  };

  const toggleStatus = async (blog) => {
    try {
      const newStatus = blog.status === "published" ? "draft" : "published";
      const updatedData = {
        ...blog,
        status: newStatus,
        datePosted:
          newStatus === "published"
            ? `${new Date().toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })} - ${blog.readTime || "5"} min read`
            : "Draft",
      };

      await BlogService.update(blog.id, updatedData);
      setBlogs(
        blogs.map((b) =>
          b.id === blog.id
            ? { ...b, status: newStatus, datePosted: updatedData.datePosted }
            : b
        )
      );
      toast.success(
        `Blog ${
          newStatus === "published" ? "published" : "unpublished"
        } successfully`
      );
    } catch (error) {
      console.error("Error updating blog status:", error);
      toast.error("Error updating blog status");
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
          <div className="h-64 bg-slate-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">Blog Management</h1>
        <Link
          to="/blogs/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create New Blog
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            {["all", "published", "draft"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-2 rounded capitalize ${
                  filter === status
                    ? "bg-blue-100 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {status} (
                {status === "all"
                  ? blogs.length
                  : blogs.filter((b) => b.status === status).length}
                )
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-4">Title</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBlogs.map((blog) => (
                <tr key={blog.id} className="border-b hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center">
                      {blog.imgLink && (
                        <img
                          src={blog.imgLink}
                          alt={blog.blogTitle}
                          className="w-12 h-12 rounded object-cover mr-3"
                        />
                      )}
                      <div>
                        <p className="font-medium">{blog.blogTitle}</p>
                        <p className="text-sm text-slate-500">ID: {blog.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        blog.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {blog.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {blog.datePosted}
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <Link
                        to={`/blogs/edit/${blog.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm cursor-pointer"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => toggleStatus(blog)}
                        className="text-green-600 hover:text-green-800 text-sm cursor-pointer"
                      >
                        {blog.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        onClick={() => handleDelete(blog.id)}
                        className="text-red-600 hover:text-red-800 text-sm cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BlogList;
