import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { readCache } from "../services/google";
import { EnquiryService } from "../services/enquiries";
import { advise } from "../seo/logic";
import { fmt } from "./ui";

const today = () => new Date().toLocaleDateString("en-CA");
const GrowthSummary = () => {
  const [list, setList] = useState(null);
  useEffect(() => { EnquiryService.getAll().then(setList).catch(console.error); }, []);
  const traffic = readCache("traffic-28")?.data, ranks = readCache("rankings-28")?.data;
  const due = list?.filter((e) => e.followUp && e.followUp <= today() && !["won", "lost"].includes(e.status)).length;
  const tiles = [
    ["/enquiries", "New enquiries", list ? list.filter((e) => e.status === "new").length : "…", due ? `${due} follow-up${due > 1 ? "s" : ""} due` : "No follow-ups due"],
    ["/traffic", "Visitors, 28 days", traffic ? fmt(traffic.totals.now.activeUsers) : "Not loaded", traffic ? "As of your last refresh" : "Open Traffic to connect"],
    ["/rankings", "Google clicks, 28 days", ranks ? fmt(ranks.totals.now.clicks) : "Not loaded", ranks ? "As of your last refresh" : "Open Rankings to connect"],
    ["/rankings", "Keywords close to the top", ranks ? ranks.keywords.filter((k) => advise(k).type === "quick").length : "Not loaded", "Your quickest ranking wins"],
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
      {tiles.map(([to, label, value, note]) => (
        <Link key={label} to={to} className="bg-white border border-slate-200 border-t-4 border-t-[#e8571e] rounded-lg p-5 hover:bg-slate-50">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
          <p className="text-sm text-slate-500 mt-1">{note}</p>
        </Link>
      ))}
    </div>
  );
};
export default GrowthSummary;
