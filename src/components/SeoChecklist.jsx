import React, { useMemo } from "react";
import { blogChecks } from "../seo/logic";

const SeoChecklist = ({ form, onKeyword }) => {
  const checks = useMemo(() => blogChecks(form), [form]);
  const done = checks.filter((c) => c.ok).length;
  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
      <h3 className="text-lg font-semibold">Ranking checklist ({done}/{checks.length})</h3>
      <label className="block text-sm font-medium text-slate-700">Main keyword
        <input className="w-full mt-2 p-3 border border-slate-300 rounded-lg font-normal" value={form.focusKeyword} onChange={(e) => onKeyword(e.target.value)} placeholder="What people would type in Google" />
      </label>
      <ul className="text-sm space-y-2">
        {checks.map((c) => <li key={c.label} className={c.ok ? "text-green-700" : "text-slate-600"}><span aria-hidden="true">{c.ok ? "✓" : "○"}</span> <span className="sr-only">{c.ok ? "Done: " : "To do: "}</span>{c.label}</li>)}
      </ul>
      <p className="text-xs text-slate-500">These help Google understand the post. They don't guarantee a position.</p>
    </div>
  );
};
export default SeoChecklist;
