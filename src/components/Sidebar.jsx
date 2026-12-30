import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Sidebar = ({ activeRoute, setActiveRoute }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "blogs", label: "Blog Management", icon: "📝" },
    { id: "content", label: "Site Content", icon: "🌐" },
    { id: "works", label: "Work Projects", icon: "💼" },
    { id: "invoices", label: "Invoice Management", icon: "📄" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col sticky top-0">
      <div className="p-6 border-b border-slate-700 flex-shrink-0">
        <h2 className="text-xl font-bold text-blue-400">Admin Panel</h2>
        <p className="text-sm text-slate-400">Bright Canvas</p>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <Link
                to={`/${item.id}`}
                className={`flex items-center p-3 rounded-lg transition-colors ${
                  activeRoute === item.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
                onClick={() => setActiveRoute(item.id)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center p-3 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <span className="mr-3">🚪</span>
          Logout
        </button>
      </div>
    </div>
  );

  // return (
  //   <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col">
  //     <div className="p-6 border-b border-slate-700">
  //       <h2 className="text-xl font-bold text-blue-400">Admin Panel</h2>
  //       <p className="text-sm text-slate-400">Bright Canvas</p>
  //     </div>

  //     <nav className="flex-1 p-4">
  //       <ul className="space-y-2">
  //         {menuItems.map((item) => (
  //           <li key={item.id}>
  //             <Link
  //               to={`/${item.id}`}
  //               className={`flex items-center p-3 rounded-lg transition-colors ${
  //                 activeRoute === item.id
  //                   ? "bg-blue-600 text-white"
  //                   : "text-slate-300 hover:bg-slate-800"
  //               }`}
  //               onClick={() => setActiveRoute(item.id)}
  //             >
  //               <span className="mr-3">{item.icon}</span>
  //               {item.label}
  //             </Link>
  //           </li>
  //         ))}
  //       </ul>
  //     </nav>

  //     <div className="p-4 border-t border-slate-700">
  //       <button
  //         onClick={handleLogout}
  //         className="w-full flex items-center p-3 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
  //       >
  //         <span className="mr-3">🚪</span>
  //         Logout
  //       </button>
  //     </div>
  //   </div>
  // );

  // return (
  //   <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col">
  //     <div className="p-6 border-b border-slate-700">
  //       <h2 className="text-xl font-bold text-blue-400">Admin Panel</h2>
  //       <p className="text-sm text-slate-400">Bright Canvas</p>
  //     </div>

  //     <nav className="flex-1 p-4">
  //       <ul className="space-y-2">
  //         {menuItems.map((item) => (
  //           <li key={item.id}>
  //             <Link
  //               to={`/${item.id}`}
  //               className={`flex items-center p-3 rounded-lg transition-colors ${
  //                 activeRoute === item.id
  //                   ? "bg-blue-600 text-white"
  //                   : "text-slate-300 hover:bg-slate-800"
  //               }`}
  //               onClick={() => setActiveRoute(item.id)}
  //             >
  //               <span className="mr-3">{item.icon}</span>
  //               {item.label}
  //             </Link>
  //           </li>
  //         ))}
  //       </ul>
  //     </nav>

  //     <div className="p-4 border-t border-slate-700">
  //       <button
  //         onClick={handleLogout}
  //         className="w-full flex items-center p-3 text-slate-300 hover:bg-slate-800 rounded-lg transition-colors"
  //       >
  //         <span className="mr-3">🚪</span>
  //         Logout
  //       </button>
  //     </div>
  //   </div>
  // );
};

export default Sidebar;
