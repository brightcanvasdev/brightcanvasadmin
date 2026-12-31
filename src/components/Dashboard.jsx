import { React, useState, useEffect } from "react";
import {
  BlogService,
  InvoiceService,
  WorkService,
} from "../services/firebaseServices";
import GrowthSummary from "./GrowthSummary";

const Dashboard = () => {
  // const [stats, setStats] = useState({
  //   totalBlogs: 0,
  //   publishedBlogs: 0,
  //   draftBlogs: 0,
  //   totalInvoices: 0,
  // });
  const [stats, setStats] = useState({
    totalBlogs: 0,
    publishedBlogs: 0,
    draftBlogs: 0,
    totalWorks: 0,
    publishedWorks: 0,
    draftWorks: 0,
    totalInvoices: 0,
  });
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [recentWorks, setRecentWorks] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  // const fetchData = async () => {
  //   try {
  //     const [blogs, invoices] = await Promise.all([
  //       BlogService.getAll(),
  //       InvoiceService.getAll(),
  //     ]);

  //     setStats({
  //       totalBlogs: blogs.length,
  //       publishedBlogs: blogs.filter((b) => b.status === "published").length,
  //       draftBlogs: blogs.filter((b) => b.status === "draft").length,
  //       totalInvoices: invoices.length,
  //     });

  //     setRecentBlogs(blogs.slice(0, 3));
  //     setRecentInvoices(invoices.slice(0, 3));
  //   } catch (error) {
  //     console.error("Error fetching dashboard data:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchData = async () => {
    try {
      const [blogs, works, invoices] = await Promise.all([
        BlogService.getAll(),
        WorkService.getAll(),
        InvoiceService.getAll(),
      ]);

      setStats({
        totalBlogs: blogs.length,
        publishedBlogs: blogs.filter((b) => b.status === "published").length,
        draftBlogs: blogs.filter((b) => b.status === "draft").length,
        totalWorks: works.length,
        publishedWorks: works.filter((w) => w.status === "published").length,
        draftWorks: works.filter((w) => w.status === "draft").length,
        totalInvoices: invoices.length,
      });

      setRecentBlogs(blogs.slice(0, 3));
      setRecentWorks(works.slice(0, 3));
      setRecentInvoices(invoices.slice(0, 3));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
          <div className="grid grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-slate-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // if (loading) {
  //   return (
  //     <div className="p-6">
  //       <div className="animate-pulse">
  //         <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
  //         <div className="grid grid-cols-4 gap-6 mb-8">
  //           {[1, 2, 3, 4].map((i) => (
  //             <div key={i} className="h-32 bg-slate-300 rounded"></div>
  //           ))}
  //         </div>
  //       </div>
  //     </div>
  //   );
  // }

  // const statsData = [
  //   { label: "Total Blogs", value: stats.totalBlogs, color: "bg-blue-500" },
  //   { label: "Published", value: stats.publishedBlogs, color: "bg-green-500" },
  //   { label: "Drafts", value: stats.draftBlogs, color: "bg-yellow-500" },
  //   {
  //     label: "Total Invoices",
  //     value: stats.totalInvoices,
  //     color: "bg-purple-500",
  //   },
  // ];

  const statsData = [
    { label: "Total Blogs", value: stats.totalBlogs, color: "bg-slate-800" },
    { label: "Total Works", value: stats.totalWorks, color: "bg-slate-800" },
    {
      label: "Published Content",
      value: stats.publishedBlogs + stats.publishedWorks,
      color: "bg-slate-800",
    },
    {
      label: "Total Invoices",
      value: stats.totalInvoices,
      color: "bg-slate-800",
    },
  ];

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Dashboard</h1>
      <GrowthSummary />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6">
            <div
              className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-white text-xl font-bold mb-4`}
            >
              {stat.value}
            </div>
            <h3 className="text-lg font-semibold text-slate-700">
              {stat.label}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Blogs */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Blogs</h3>
          {recentBlogs.length > 0 ? (
            <div className="space-y-3">
              {recentBlogs.map((blog) => (
                <div
                  key={blog.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded"
                >
                  <div>
                    <p className="font-medium">
                      {blog.blogTitle?.substring(0, 40)}...
                    </p>
                    <p className="text-sm text-slate-500">
                      {blog.datePosted || "No date"}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      blog.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {blog.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No blogs yet</p>
          )}
        </div>

        {/* Recent Work Projects */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Work Projects</h3>
          {recentWorks.length > 0 ? (
            <div className="space-y-3">
              {recentWorks.map((work) => (
                <div
                  key={work.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded"
                >
                  <div>
                    <p className="font-medium">
                      {work.title?.substring(0, 40)}...
                    </p>
                    <p className="text-sm text-slate-500">
                      {work.services?.length || 0} services
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      work.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {work.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No work projects yet</p>
          )}
        </div>

        {/* Recent Invoices */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Invoices</h3>
          {recentInvoices.length > 0 ? (
            <div className="space-y-3">
              {recentInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded"
                >
                  <div>
                    <p className="font-medium">
                      {invoice.invoiceNumber} - {invoice.billToName}
                    </p>
                    <p className="text-sm text-slate-500">
                      ₹{invoice.grandTotal?.toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      invoice.status === "sent"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {invoice.status || "draft"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500">No invoices yet</p>
          )}
        </div>
      </div>
    </div>
  );

  // return (
  //   <div className="p-6">
  //     <h1 className="text-3xl font-bold text-slate-800 mb-6">Dashboard</h1>

  //     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  //       {statsData.map((stat, index) => (
  //         <div key={index} className="bg-white rounded-lg shadow-md p-6">
  //           <div
  //             className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-white text-xl font-bold mb-4`}
  //           >
  //             {stat.value}
  //           </div>
  //           <h3 className="text-lg font-semibold text-slate-700">
  //             {stat.label}
  //           </h3>
  //         </div>
  //       ))}
  //     </div>

  //     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  //       <div className="bg-white rounded-lg shadow-md p-6">
  //         <h3 className="text-xl font-semibold mb-4">Recent Blogs</h3>
  //         {recentBlogs.length > 0 ? (
  //           <div className="space-y-3">
  //             {recentBlogs.map((blog) => (
  //               <div
  //                 key={blog.id}
  //                 className="flex items-center justify-between p-3 bg-slate-50 rounded"
  //               >
  //                 <div>
  //                   <p className="font-medium">
  //                     {blog.blogTitle?.substring(0, 40)}...
  //                   </p>
  //                   <p className="text-sm text-slate-500">
  //                     {blog.datePosted || "No date"}
  //                   </p>
  //                 </div>
  //                 <span
  //                   className={`px-2 py-1 rounded text-xs font-medium ${
  //                     blog.status === "published"
  //                       ? "bg-green-100 text-green-700"
  //                       : "bg-yellow-100 text-yellow-700"
  //                   }`}
  //                 >
  //                   {blog.status}
  //                 </span>
  //               </div>
  //             ))}
  //           </div>
  //         ) : (
  //           <p className="text-slate-500">No blogs yet</p>
  //         )}
  //       </div>

  //       <div className="bg-white rounded-lg shadow-md p-6">
  //         <h3 className="text-xl font-semibold mb-4">Recent Invoices</h3>
  //         {recentInvoices.length > 0 ? (
  //           <div className="space-y-3">
  //             {recentInvoices.map((invoice) => (
  //               <div
  //                 key={invoice.id}
  //                 className="flex items-center justify-between p-3 bg-slate-50 rounded"
  //               >
  //                 <div>
  //                   <p className="font-medium">
  //                     {invoice.invoiceNumber} - {invoice.billToName}
  //                   </p>
  //                   <p className="text-sm text-slate-500">
  //                     ₹{invoice.grandTotal?.toLocaleString()}
  //                   </p>
  //                 </div>
  //                 <span
  //                   className={`px-2 py-1 rounded text-xs font-medium ${
  //                     invoice.status === "sent"
  //                       ? "bg-blue-100 text-blue-700"
  //                       : "bg-gray-100 text-gray-700"
  //                   }`}
  //                 >
  //                   {invoice.status || "draft"}
  //                 </span>
  //               </div>
  //             ))}
  //           </div>
  //         ) : (
  //           <p className="text-slate-500">No invoices yet</p>
  //         )}
  //       </div>
  //     </div>
  //   </div>
  // );
};

export default Dashboard;
