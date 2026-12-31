import React, { useState } from "react";
import { loadTraffic, useReport } from "../services/google";
import GoogleConnect from "./GoogleConnect";
import { BarList, Card, Header, LineChart, RANGES, Stat, Tabs, fmt, pct } from "./ui";

const time = (s) => `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
const Traffic = () => {
  const [days, setDays] = useState(28);
  const report = useReport("traffic", days, loadTraffic);
  const d = report.data;
  const n = d?.totals.now, b = d?.totals.before;
  return (
    <div className="p-6 space-y-6">
      <Header title="Traffic" note="Who visits brightcanvas.in, from Google Analytics. Today is not included.">
        <Tabs label="Period" value={days} onChange={setDays} options={RANGES} />
      </Header>
      <GoogleConnect report={report} />
      {!d ? <Card><p className="text-slate-600">{report.loading ? "Loading your traffic..." : "Connect Google to see visitors, sources, pages and cities."}</p></Card> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Visitors" value={fmt(n.activeUsers)} now={n.activeUsers} before={b.activeUsers} />
            <Stat label="Page views" value={fmt(n.screenPageViews)} now={n.screenPageViews} before={b.screenPageViews} />
            <Stat label="Engaged visits" value={pct(n.engagementRate)} now={100 * n.engagementRate} before={b.sessions ? 100 * b.engagementRate : null} unit=" points" />
            <Stat label="Enquiries sent" value={fmt(d.leads.now.count)} now={d.leads.now.count} before={d.leads.before.count} />
          </div>
          <p className="text-sm text-slate-600"><strong>{fmt(d.live)}</strong> on the site in the 30 minutes before the last refresh. An average visit lasts <strong>{time(n.averageSessionDuration)}</strong>.</p>
          <Card title="Visitors per day"><LineChart data={d.daily} label="Visitors" /></Card>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Top pages" note="Page views"><BarList items={d.pages} /></Card>
            <Card title="How they found you" note="Visits by channel"><BarList items={d.channels} /></Card>
            <Card title="Exact sources" note="Visits, for example google, linkedin.com or instagram"><BarList items={d.sources} /></Card>
            <Card title="Cities" note="Visitors"><BarList items={d.cities} /></Card>
            <Card title="Devices" note="Visitors"><BarList items={d.devices} /></Card>
          </div>
        </>
      )}
    </div>
  );
};
export default Traffic;
