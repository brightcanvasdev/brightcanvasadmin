import { useCallback, useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase-config";
import { WEBSITE_URL } from "../utils";
import { mergeKeywords, summarise } from "../seo/logic";

// Traffic comes from Google Analytics and rankings from Search Console. The
// admin signs in with Google in the browser, so there is no secret to store.
const SCOPES = "https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters";
const GSC = "https://searchconsole.googleapis.com";
const HOST = new URL(WEBSITE_URL).hostname;

export const GoogleSettings = {
  get: async () => (await getDoc(doc(db, "settings", "google"))).data() || {},
  save: (data) => setDoc(doc(db, "settings", "google"), data, { merge: true }),
};

/* ---- Sign-in. The token lives in memory only and lasts about an hour. ---- */
let token = null;
const listeners = new Set();
const setToken = (value) => {
  token = value;
  listeners.forEach((fn) => fn(isConnected()));
};
export const isConnected = () => Boolean(token && token.expires > Date.now());
export const useConnected = () => {
  const [connected, setConnected] = useState(isConnected());
  useEffect(() => {
    listeners.add(setConnected);
    return () => listeners.delete(setConnected);
  }, []);
  return connected;
};

let script;
export const loadGoogleScript = () => {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client";
    tag.onload = resolve;
    tag.onerror = () => { script = null; reject(new Error("Could not load Google sign-in. Check your ad blocker.")); };
    document.head.appendChild(tag);
  });
  return script;
};

export const connect = async (clientId) => {
  await loadGoogleScript();
  return new Promise((resolve, reject) => {
    window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPES,
      callback: (r) => {
        if (r.error) return reject(new Error(r.error_description || r.error));
        if (!window.google.accounts.oauth2.hasGrantedAllScopes(r, ...SCOPES.split(" ")))
          return reject(new Error("Please tick both boxes (Analytics and Search Console) on the Google screen."));
        setToken({ value: r.access_token, expires: Date.now() + (Number(r.expires_in) - 60) * 1000 });
        resolve();
      },
      error_callback: (e) => reject(new Error(e.type === "popup_closed" ? "The Google window was closed." : "Google sign-in did not open. Allow pop-ups for this site.")),
    }).requestAccessToken();
  });
};

const api = async (url, body, method = body ? "POST" : "GET") => {
  if (!isConnected()) { setToken(null); throw new Error("Connect Google to get fresh numbers."); }
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token.value}`, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) setToken(null);
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data.error?.message || `Google answered ${res.status}`);
  return data;
};

/* ---- Traffic (Google Analytics) ---- */
const num = (v) => Number(v || 0);
const rows = (report, names) =>
  (report?.rows || []).map((r) => ({
    label: r.dimensionValues?.[0]?.value || "",
    ...Object.fromEntries(names.map((n, i) => [n, num(r.metricValues[i].value)])),
  }));

export const loadTraffic = async (days) => {
  const { propertyId } = await GoogleSettings.get();
  if (!propertyId) throw new Error("Add your Google Analytics property number in the connection settings.");
  const base = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}`;
  const now = { startDate: `${days}daysAgo`, endDate: "yesterday", name: "now" };
  const before = { startDate: `${days * 2}daysAgo`, endDate: `${days + 1}daysAgo`, name: "before" };
  const m = (...names) => names.map((name) => ({ name }));
  const top = (dimension, metric, limit = 10) => ({
    dateRanges: [now], dimensions: m(dimension), metrics: m(metric), limit,
    orderBys: [{ metric: { metricName: metric }, desc: true }],
  });
  const totals = ["activeUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration"];
  const [one, two, live] = await Promise.all([
    api(`${base}:batchRunReports`, { requests: [
      { dateRanges: [now, before], metrics: m(...totals) },
      { dateRanges: [now], dimensions: m("date"), metrics: m("activeUsers"), orderBys: [{ dimension: { dimensionName: "date" } }], limit: 400, keepEmptyRows: true },
      top("pagePath", "screenPageViews"),
      top("sessionDefaultChannelGroup", "sessions"),
      { dateRanges: [now, before], metrics: m("eventCount"), dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { value: "generate_lead" } } } },
    ] }),
    api(`${base}:batchRunReports`, { requests: [top("sessionSource", "sessions"), top("city", "activeUsers"), top("deviceCategory", "activeUsers", 4)] }),
    api(`${base}:runRealtimeReport`, { metrics: m("activeUsers") }),
  ]);
  const byRange = (report, names) => {
    const list = rows(report, names);
    const empty = Object.fromEntries(names.map((n) => [n, 0]));
    return { now: list.find((r) => r.label === "now") || empty, before: list.find((r) => r.label === "before") || empty };
  };
  const [t, daily, pages, channels, leads] = one.reports;
  return {
    totals: byRange(t, totals),
    leads: byRange(leads, ["count"]),
    daily: rows(daily, ["value"]).map((r) => ({ date: r.label.replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3"), value: r.value })),
    pages: rows(pages, ["value"]), channels: rows(channels, ["value"]),
    sources: rows(two.reports[0], ["value"]), cities: rows(two.reports[1], ["value"]), devices: rows(two.reports[2], ["value"]),
    live: num(live.rows?.[0]?.metricValues?.[0]?.value),
  };
};

/* ---- Rankings (Search Console) ---- */
let siteId;
const findSite = async () => {
  if (siteId) return siteId;
  const { siteEntry = [] } = await api(`${GSC}/webmasters/v3/sites`);
  const mine = siteEntry.filter((s) => s.permissionLevel !== "siteUnverifiedUser" &&
    [`sc-domain:${HOST}`, `https://${HOST}/`, `https://www.${HOST}/`].includes(s.siteUrl));
  const best = mine.find((s) => s.siteUrl.startsWith("sc-domain:")) || mine[0];
  if (!best) throw new Error(`This Google account cannot see ${HOST} in Search Console. Add and verify the site there first.`);
  siteId = best.siteUrl;
  return siteId;
};
const day = (ago) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);

export const loadRankings = async (days) => {
  const site = await findSite();
  // Google needs about three days to finish a day's search numbers.
  const now = { startDate: day(days + 2), endDate: day(3) };
  const before = { startDate: day(days * 2 + 2), endDate: day(days + 3) };
  const q = async (range, dimensions, rowLimit = 1000) =>
    (await api(`${GSC}/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, { ...range, dimensions, rowLimit })).rows || [];
  const [daily, dailyBefore, words, wordsBefore, wordPages, pages] = await Promise.all([
    q(now, ["date"]), q(before, ["date"]), q(now, ["query"]), q(before, ["query"]), q(now, ["query", "page"], 5000), q(now, ["page"], 100),
  ]);
  return {
    range: now,
    totals: { now: summarise(daily), before: summarise(dailyBefore) },
    daily: daily.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })),
    keywords: mergeKeywords(words, wordsBefore, wordPages),
    pages: pages.map((r) => ({ page: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: r.position })),
  };
};

export const loadSitemaps = async () =>
  (await api(`${GSC}/webmasters/v3/sites/${encodeURIComponent(await findSite())}/sitemaps`)).sitemap || [];
export const submitSitemap = async () =>
  api(`${GSC}/webmasters/v3/sites/${encodeURIComponent(await findSite())}/sitemaps/${encodeURIComponent(`${WEBSITE_URL}/sitemap.xml`)}`, null, "PUT");
export const inspectPage = async (url) =>
  (await api(`${GSC}/v1/urlInspection/index:inspect`, { inspectionUrl: url, siteUrl: await findSite() })).inspectionResult?.indexStatusResult || {};

/* ---- Keeps the last report in this browser, so pages open with numbers. ---- */
export const readCache = (key) => {
  try { return JSON.parse(localStorage.getItem(`bc-${key}`)); } catch { return null; }
};
const writeCache = (key, value) => {
  try { localStorage.setItem(`bc-${key}`, JSON.stringify(value)); } catch { /* storage full or blocked */ }
};
export const useReport = (name, days, loader) => {
  const key = `${name}-${days}`;
  const connected = useConnected();
  const [state, setState] = useState({ key, saved: readCache(key), loading: false, error: "" });
  const refresh = useCallback(async () => {
    setState({ key, saved: readCache(key), loading: true, error: "" });
    try {
      const saved = { data: await loader(days), at: Date.now() };
      writeCache(key, saved);
      setState((s) => (s.key === key ? { key, saved, loading: false, error: "" } : s));
    } catch (error) {
      console.error(error);
      setState((s) => (s.key === key ? { ...s, loading: false, error: error.message } : s));
    }
  }, [key, days, loader]);
  useEffect(() => {
    if (connected) refresh();
    else setState({ key, saved: readCache(key), loading: false, error: "" });
  }, [connected, refresh, key]);
  return { ...state, data: state.key === key ? state.saved?.data : null, at: state.saved?.at, connected, refresh };
};
