import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { WorkService } from "../services/firebaseServices";

const WorkList = () => {
  const [works, setWorks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorks();
  }, []);

  const fetchWorks = async () => {
    try {
      const workData = await WorkService.getAll();
      setWorks(workData);
    } catch (error) {
      console.error("Error fetching works:", error);
      toast.error("Error fetching work projects");
    } finally {
      setLoading(false);
    }
  };

  const filteredWorks =
    filter === "all" ? works : works.filter((work) => work.status === filter);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this work project?")) {
      try {
        await WorkService.delete(id);
        setWorks(works.filter((work) => work.id !== id));
        toast.success("Work project deleted successfully");
      } catch (error) {
        console.error("Error deleting work project:", error);
        toast.error("Error deleting work project");
      }
    }
  };

  const toggleStatus = async (work) => {
    try {
      const newStatus = work.status === "published" ? "draft" : "published";
      const updatedData = {
        ...work,
        status: newStatus,
      };

      await WorkService.update(work.id, updatedData);
      setWorks(
        works.map((w) => (w.id === work.id ? { ...w, status: newStatus } : w)),
      );
      toast.success(
        `Work project ${
          newStatus === "published" ? "published" : "unpublished"
        } successfully`,
      );
    } catch (error) {
      console.error("Error updating work project status:", error);
      toast.error("Error updating work project status");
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
        <h1 className="text-3xl font-bold text-slate-800">
          Work Projects Management
        </h1>
        <Link
          to="/works/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create New Project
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
                  ? works.length
                  : works.filter((w) => w.status === status).length}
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
                <th className="text-left p-4">Accordion Items</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorks.map((work) => (
                <tr key={work.id} className="border-b hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center">
                      {work.workImage && (
                        <img
                          src={work.workImage}
                          alt={work.title}
                          className="w-12 h-12 rounded object-cover mr-3"
                        />
                      )}
                      <div>
                        <p className="font-medium">{work.title}</p>
                        <p className="text-sm text-slate-500">ID: {work.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm text-slate-600">
                      {work.accordionItems && work.accordionItems.length > 0 ? (
                        <div>
                          <span className="font-medium">
                            {work.accordionItems.length} item(s)
                          </span>
                          <div className="mt-1">
                            {work.accordionItems.slice(0, 2).map((item) => (
                              <span
                                key={item.id}
                                className="block text-xs text-slate-500"
                              >
                                ▸ {item.title}
                              </span>
                            ))}
                            {work.accordionItems.length > 2 && (
                              <span className="text-xs text-slate-400">
                                +{work.accordionItems.length - 2} more...
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">
                          No accordion items
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        work.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {work.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-600">
                    {work.createdAt
                      ? new Date(work.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <Link
                        to={`/works/edit/${work.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => toggleStatus(work)}
                        className="text-green-600 hover:text-green-800 text-sm"
                      >
                        {work.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        onClick={() => handleDelete(work.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredWorks.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    {filter === "all"
                      ? "No work projects found. Create your first project!"
                      : `No ${filter} work projects found.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WorkList;
