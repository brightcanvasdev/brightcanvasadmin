import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";

const Layout = ({ children }) => {
  const [activeRoute, setActiveRoute] = useState("dashboard");

  // useEffect(() => {
  //   const path = window.location.pathname;
  //   if (path.includes("blogs")) setActiveRoute("blogs");
  //   else if (path.includes("invoices")) setActiveRoute("invoices");
  //   else if (path.includes("settings")) setActiveRoute("settings");
  //   else setActiveRoute("dashboard");
  // }, []);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes("blogs")) setActiveRoute("blogs");
    else if (path.startsWith("/content")) setActiveRoute("content");
    else if (path.includes("works")) setActiveRoute("works");
    else if (path.includes("invoices")) setActiveRoute("invoices");
    else if (path.includes("settings")) setActiveRoute("settings");
    else setActiveRoute("dashboard");
  }, []);

  return (
    <div className="flex bg-slate-100 min-h-screen">
      <Sidebar activeRoute={activeRoute} setActiveRoute={setActiveRoute} />
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
};

export default Layout;
