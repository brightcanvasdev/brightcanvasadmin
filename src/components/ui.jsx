import React, { useId, useRef, useState } from "react";

export const inputClass = "w-full p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500";
export const primary = "bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50";
export const secondary = "border border-slate-300 bg-white text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 disabled:opacity-50";
export const fmt = (n) => Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 1 });
export const pct = (n) => `${(100 * (n || 0)).toFixed(1)}%`;

export const Card = ({ title, note, children, className = "" }) => (
  <section className={`bg-white rounded-lg border border-slate-200 p-5 ${className}`}>
    {title && <h2 className="text-lg font-semibold text-slate-800">{title}</h2>}
    {note && <p className="text-sm text-slate-500 mt-1">{note}</p>}
    <div className={title ? "mt-4" : ""}>{children}</div>
  </section>
);

export const Header = ({ title, note, children }) => (
  <div className="flex justify-between items-start flex-wrap gap-3">
    <div>
      <h1 className="text-3xl font-bold text-slate-800">{title}</h1>
      {note && <p className="text-slate-500 mt-1">{note}</p>}
    </div>
    <div className="flex gap-2 flex-wrap items-center">{children}</div>
  </div>
);

export const Tabs = ({ value, onChange, options, label }) => (
  <div role="group" aria-label={label} className="flex gap-1 flex-wrap">
    {options.map(([key, text]) => (
      <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}
        className={`px-3 py-2 rounded-lg text-sm ${value === key ? "bg-slate-800 text-white" : "bg-white border border-slate-300 text-slate-600 hover:bg-slate-50"}`}>
        {text}
      </button>
    ))}
  </div>
);
export const RANGES = [[7, "7 days"], [28, "28 days"], [90, "90 days"]];

// before === 0 has no meaningful percentage, so none is shown.
export const Stat = ({ label, value, now, before, unit = "%", lowerIsBetter }) => {
  let delta = null;
  if (now != null && before != null && (unit !== "%" || before > 0)) delta = unit === "%" ? (100 * (now - before)) / before : now - before;
  const flat = delta === null || Math.abs(delta) < 0.05;
  const good = lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
      <p className={`text-sm mt-1 ${flat ? "text-slate-500" : good ? "text-green-700" : "text-red-700"}`}>
        {delta === null ? "No earlier period to compare" : flat ? "No change" : `${good ? "Better" : "Worse"}: ${delta > 0 ? "+" : "−"}${Math.abs(delta).toFixed(unit === "%" ? 0 : 1)}${unit} vs earlier period`}
      </p>
    </div>
  );
};

const nice = (max) => {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 8, 10].map((m) => m * p).find((v) => v >= max);
};
const shortDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const LineChart = ({ data, label }) => {
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  const id = useId();
  if (data.length < 2) return <p className="text-slate-500 text-sm">Not enough days yet to draw a chart.</p>;
  const W = 640, H = 200, L = 44, R = 12, T = 12, B = 26;
  const max = nice(Math.max(...data.map((d) => d.value)));
  const x = (i) => L + (i * (W - L - R)) / (data.length - 1);
  const y = (v) => H - B - (v / max) * (H - T - B);
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join("");
  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.min(data.length - 1, Math.max(0, Math.round(((px - L) / (W - L - R)) * (data.length - 1)))));
  };
  const h = hover !== null && data[hover];
  return (
    <div>
      <div className="relative" ref={box} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-labelledby={id}>
          <title id={id}>{`${label} per day`}</title>
          {[0, max / 2, max].map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#64748b">{fmt(v)}</text>
            </g>
          ))}
          {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((i, n) => (
            <text key={n} x={x(i)} y={H - 6} fontSize="12" fill="#64748b" textAnchor={["start", "middle", "end"][n]}>{shortDate(data[i].date)}</text>
          ))}
          <path d={`${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill="#e8571e" opacity="0.1" />
          <path d={line} fill="none" stroke="#e8571e" strokeWidth="2" strokeLinejoin="round" />
          {h && <g><line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#94a3b8" /><circle cx={x(hover)} cy={y(h.value)} r="5" fill="#e8571e" stroke="#fff" strokeWidth="2" /></g>}
        </svg>
        {h && (
          <div className="absolute top-0 pointer-events-none bg-slate-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap" style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > data.length / 2 ? "-110%" : "10%"})` }}>
            {shortDate(h.date)}: <strong>{fmt(h.value)}</strong> {label.toLowerCase()}
          </div>
        )}
      </div>
      <details className="text-sm text-slate-600 mt-2">
        <summary className="cursor-pointer">Show as table</summary>
        <div className="max-h-56 overflow-auto mt-2"><table className="w-full"><tbody>
          {data.map((d) => <tr key={d.date} className="border-b border-slate-100"><td className="py-1">{shortDate(d.date)}</td><td className="text-right">{fmt(d.value)}</td></tr>)}
        </tbody></table></div>
      </details>
    </div>
  );
};

export const BarList = ({ items, empty = "No data yet." }) => {
  if (!items?.length) return <p className="text-slate-500 text-sm">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-3">
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="flex justify-between gap-3"><span className="truncate text-slate-700" title={i.label}>{i.label || "(unknown)"}</span><span className="font-medium text-slate-800">{fmt(i.value)}</span></div>
          <div className="h-1.5 mt-1 bg-slate-100 rounded"><div className="h-full rounded bg-[#e8571e]" style={{ width: `${(100 * i.value) / max}%` }} /></div>
        </li>
      ))}
    </ul>
  );
};
