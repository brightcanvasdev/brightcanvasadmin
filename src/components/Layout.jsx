import React, { useState } from "react";
import Sidebar from "./Sidebar";

const Layout = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex bg-slate-100 min-h-screen">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      {open && <button aria-label="Close menu" className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 min-w-0 overflow-auto">
        <button type="button" className="lg:hidden print:hidden m-4 mb-0 px-4 py-2 bg-[#101010] text-white rounded-lg" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
        {children}
      </div>
    </div>
  );
};
export default Layout;
