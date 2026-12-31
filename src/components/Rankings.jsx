import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { GoogleSettings, loadRankings, useReport } from "../services/google";
import { advise, pathOf } from "../seo/logic";
import GoogleConnect from "./GoogleConnect";
import { Card, Header, LineChart, RANGES, Stat, Tabs, fmt, inputClass, pct, primary } from "./ui";

const FILTERS = [["all", "All"], ["quick", "Quick wins"], ["clicks", "Low clicks"], ["falling", "Falling"], ["tracked", "My targets"]];
const clean = (w) => w.toLowerCase().replace(/\s+/g, " ").trim();

const Rankings = () => {
  const [days, setDays] = useState(28);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [tracked, setTracked] = useState([]);
  const [ready, setReady] = useState(false);
  const [target, setTarget] = useState("");
  const [shown, setShown] = useState(50);
  const report = useReport("rankings", days, loadRankings);
  const d = report.data;

  useEffect(() => { GoogleSettings.get().then((s) => { setTracked(s.tracked || []); setReady(true); }).catch(console.error); }, []);
  const saveTracked = async (next) => {
    const old = tracked;
    setTracked(next);
    try { await GoogleSettings.save({ tracked: next }); } catch (e) { console.error(e); setTracked(old); toast.error("Could not save your target keywords."); }
  };
  const toggle = (word) => saveTracked(tracked.includes(word) ? tracked.filter((w) => w !== word) : [...tracked, word]);
  const addTarget = (e) => {
    e.preventDefault();
    const word = clean(target);
    if (word && !tracked.includes(word)) saveTracked([...tracked, word]);
    setTarget("");
    setFilter("tracked");
  };

  const list = useMemo(() => {
    const all = (d?.keywords || []).map((k) => ({ ...k, advice: advise(k) }));
    const missing = tracked.filter((w) => !all.some((k) => k.word === w)).map((word) => ({ word, missing: true }));
    const chosen = filter === "tracked" ? [...all.filter((k) => tracked.includes(k.word)), ...missing] : filter === "all" ? all : all.filter((k) => k.advice.type === filter);
    return chosen.filter((k) => k.word.includes(clean(search)));
  }, [d, filter, tracked, search]);
  const n = d?.totals.now, b = d?.totals.before;

  return (
    <div className="p-6 space-y-6">
      <Header title="Rankings" note="Where brightcanvas.in appears on Google, from Search Console. Google is about 3 days behind.">
        <Tabs label="Period" value={days} onChange={setDays} options={RANGES} />
      </Header>
      <GoogleConnect report={report} />
      {d && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Clicks from Google" value={fmt(n.clicks)} now={n.clicks} before={b.clicks} />
            <Stat label="Times shown on Google" value={fmt(n.impressions)} now={n.impressions} before={b.impressions} />
            <Stat label="Clicked when shown" value={pct(n.ctr)} now={100 * n.ctr} before={b.impressions ? 100 * b.ctr : null} unit=" points" />
            <Stat label="Average position (1 is best)" value={n.position ? n.position.toFixed(1) : "None yet"} now={n.position} before={b.position} unit=" places" lowerIsBetter />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Clicks per day"><LineChart data={d.daily.map((r) => ({ date: r.date, value: r.clicks }))} label="Clicks" /></Card>
            <Card title="Times shown per day"><LineChart data={d.daily.map((r) => ({ date: r.date, value: r.impressions }))} label="Times shown" /></Card>
          </div>
        </>
      )}
      <Card title="Keywords" note="Star a keyword to make it a target. Google hides very rare searches, so this list is never complete.">
        <div className="flex gap-3 flex-wrap justify-between mb-4">
          <Tabs label="Show" value={filter} onChange={(f) => { setFilter(f); setShown(50); }} options={FILTERS} />
          <input aria-label="Search keywords" placeholder="Search keywords" className={`${inputClass} !w-56 !p-2`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <form onSubmit={addTarget} className="flex gap-2 mb-4 max-w-xl">
          <input aria-label="New target keyword" className={`${inputClass} !p-2`} value={target} onChange={(e) => setTarget(e.target.value)} placeholder="Add a target, for example: branding agency noida" />
          <button className={`${primary} whitespace-nowrap`} disabled={!ready}>Add target</button>
        </form>
        {!list.length ? <p className="text-slate-500">{d ? "Nothing here for this filter." : report.loading ? "Loading..." : "Connect Google to see your keywords."}</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b border-slate-200">
                {["", "Keyword", "Position", "Moved", "Clicks", "Shown", "Clicked", "What to do"].map((h) => <th key={h} className="p-2 font-medium whitespace-nowrap">{h || <span className="sr-only">Target</span>}</th>)}
              </tr></thead>
              <tbody>
                {list.slice(0, shown).map((k) => (
                  <tr key={k.word} className="border-b border-slate-100 align-top">
                    <td className="p-2"><button type="button" disabled={!ready} aria-pressed={tracked.includes(k.word)} aria-label={`Target ${k.word}`} onClick={() => toggle(k.word)} className={`text-lg leading-none ${tracked.includes(k.word) ? "text-[#e8571e]" : "text-slate-400"}`}>{tracked.includes(k.word) ? "★" : "☆"}</button></td>
                    <td className="p-2 min-w-48"><span className="font-medium text-slate-800">{k.word}</span>{k.page && <a href={k.page} target="_blank" rel="noreferrer" className="block text-xs text-slate-500 hover:underline break-all">{pathOf(k.page)}</a>}</td>
                    {k.missing ? <td className="p-2 text-slate-500" colSpan="5">{d ? "Google has not shown you for this in the period" : "Connect Google to check"}</td> : (
                      <>
                        <td className="p-2 font-semibold">{k.position.toFixed(1)}</td>
                        <td className="p-2 whitespace-nowrap">{k.change === null ? <span className="text-slate-500">New</span> : Math.abs(k.change) < 0.05 ? "Same" : <span className={k.change > 0 ? "text-green-700" : "text-red-700"}>{k.change > 0 ? "▲ up" : "▼ down"} {Math.abs(k.change).toFixed(1)}</span>}</td>
                        <td className="p-2">{fmt(k.clicks)}</td><td className="p-2">{fmt(k.impressions)}</td><td className="p-2">{pct(k.ctr)}</td>
                      </>
                    )}
                    <td className="p-2 min-w-56 text-slate-600">{k.missing ? "Write a page or post about this." : k.advice.text}
                      {(k.missing || k.advice.type === "far") && <Link className="block text-blue-600 underline" to={`/blogs/create?keyword=${encodeURIComponent(k.word)}`}>Start a post</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length > shown && <button type="button" className="mt-3 text-blue-600 underline" onClick={() => setShown(shown + 100)}>Show more ({list.length - shown} left)</button>}
          </div>
        )}
      </Card>
      {d && <Card title="Pages on Google"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="text-left text-slate-500 border-b border-slate-200">{["Page", "Position", "Clicks", "Shown"].map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr></thead>
        <tbody>{d.pages.slice(0, 25).map((p) => <tr key={p.page} className="border-b border-slate-100"><td className="p-2 break-all"><a className="hover:underline" href={p.page} target="_blank" rel="noreferrer">{pathOf(p.page)}</a></td><td className="p-2">{p.position.toFixed(1)}</td><td className="p-2">{fmt(p.clicks)}</td><td className="p-2">{fmt(p.impressions)}</td></tr>)}</tbody>
      </table></div></Card>}
    </div>
  );
};
export default Rankings;
