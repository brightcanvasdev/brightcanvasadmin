import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const GROUPS = [
  ["", [["dashboard", "Dashboard"]]],
  ["Grow", [["enquiries", "Enquiries"], ["traffic", "Traffic"], ["rankings", "Rankings"], ["seo", "SEO Health"]]],
  ["Website", [["blogs", "Blog Management"], ["pages", "Service Pages"], ["content", "Site Content"], ["works", "Work Projects"]]],
  ["Business", [["invoices", "Invoices"], ["settings", "Settings"]]],
];

const Sidebar = ({ open, onNavigate }) => {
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
  return (
    <aside className={`${open ? "flex" : "hidden"} lg:flex w-64 shrink-0 bg-[#101010] text-white h-screen flex-col fixed lg:sticky top-0 z-30 print:hidden`}>
      <div className="p-6 border-b border-white/10">
        <p className="text-xl font-bold">Bright Canvas</p>
        <p className="text-sm text-white/60">Admin panel</p>
      </div>
      <nav className="flex-1 p-4 overflow-y-auto">
        {GROUPS.map(([title, items]) => (
          <div key={title} className="mb-5">
            {title && <p className="px-3 mb-1 text-xs text-white/60">{title}</p>}
            {items.map(([path, label]) => (
              <NavLink key={path} to={`/${path}`} onClick={onNavigate} className={({ isActive }) => `block px-3 py-2.5 rounded-lg ${isActive ? "bg-blue-600 text-white font-semibold" : "text-white/80 hover:bg-white/10"}`}>
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <button onClick={handleLogout} className="m-4 p-3 text-left text-white/80 hover:bg-white/10 rounded-lg">Log out</button>
    </aside>
  );
};
export default Sidebar;
