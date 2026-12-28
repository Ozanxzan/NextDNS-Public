/**
 * Dashboard endpoint for the Lucy hero page (owner decision 28 Dec 2026).
 *
 * Returns NextDNS aggregates only. No log entries and no client IP
 * addresses ever leave the server (owner decision 28 Dec 2026, privacy);
 * the API key stays in the Pages secret.
 * Responses are edge-cached for 30 seconds so visitor polls do not turn
 * into one NextDNS API fan-out per visitor.
 */
export async function onRequest(context) {
  const RANGES = {
    "30m": { from: "-30m", interval: "1m" },
    "6h": { from: "-6h", interval: "10m" },
    "24h": { from: "-24h", interval: "1h" },
    "7d": { from: "-7d", interval: "1d" },
    "30d": { from: "-30d", interval: "1d" },
    // All Time: headline totals, reasons and encryption come from our own
    // cumulative KV counter (since 19 Nov 2026); breakdowns NextDNS only
    // retains about 30 days, so those sections use the 30d window.
    "all": { from: "-30d", interval: "1d" }
  };
  const rangeKey = new URL(context.request.url).searchParams.get("range");
  const range = RANGES[rangeKey] ? rangeKey : "24h";
  const { from, interval } = RANGES[range];
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/dashboard?range=" + range, context.request.url));
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const key = context.env.NEXTDNS_API_KEY;
  const profile = context.env.NEXTDNS_PROFILE_ID;
  if (!key || !profile) return json({ error: "Dashboard is not configured." }, 500);

  const headers = { "X-Api-Key": key, "Accept": "application/json" };
  const base = `https://api.nextdns.io/profiles/${encodeURIComponent(profile)}`;
  const get = async (path) => {
    try {
      const res = await fetch(base + path, { headers });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) { return null; }
  };
  const rows = (j) => (j && Array.isArray(j.data) ? j.data : []);
  const top = (j, field) => rows(j).slice(0, 10)
    .map(r => ({ name: r[field] ?? null, queries: num(r.queries) }));

  const q = `?from=${from}&limit=`;
  const [status24, domains, blockedDomains, reasons, devices,
    protocols, encryption, queryTypes, countries, companies, ips,
    profileJson, seriesJson] = await Promise.all([
    get(`/analytics/status${q}100`),
    get(`/analytics/domains${q}10`),
    get(`/analytics/domains${q}10&status=blocked`),
    get(`/analytics/reasons${q}10`),
    get(`/analytics/devices${q}10`),
    get(`/analytics/protocols${q}10`),
    get(`/analytics/encryption${q}10`),
    get(`/analytics/queryTypes${q}10`),
    get(`/analytics/destinations${q}10&type=countries`),
    get(`/analytics/destinations${q}10&type=gafam`),
    get(`/analytics/ips${q}8`),
    get(""),
    get(`/analytics/status;series?from=${from}&interval=${interval}&alignment=clock&partials=all&limit=500`)
  ]);

  if (!status24) return json({ error: "Unable to fetch NextDNS statistics." }, 502);

  const times = seriesJson?.meta?.series?.times || [];
  const seriesRows = rows(seriesJson);
  // Drop the first partial bucket so the chart starts on a full one.
  const perHour = times.slice(1).map((time, i) => ({
    time,
    total: seriesRows.reduce((n, r) => n + num(Array.isArray(r.queries) ? r.queries[i + 1] : 0), 0),
    blocked: seriesRows
      .filter(r => r.status === "blocked")
      .reduce((n, r) => n + num(Array.isArray(r.queries) ? r.queries[i + 1] : 0), 0)
  }));

  const blocklists = profileJson?.data?.privacy?.blocklists || [];

  let status = statusTotals(rows(status24));
  let topReasons = top(reasons, "name");
  let encryptionRows = rows(encryption)
    .map(r => ({ name: (r.encrypted === true || String(r.encrypted).toLowerCase() === 'true') ? 'Encrypted' : 'Not encrypted', queries: num(r.queries) }));
  if (range === "all" && context.env.CUMULATIVE) {
    try {
      const counter = await context.env.CUMULATIVE.get("counter", "json");
      if (counter && counter.total) {
        const total = num(counter.total), blocked = num(counter.blocked);
        const allowed = num(counter.allowed), relayed = num(counter.relayed);
        status = { total, blocked, allowed, relayed,
          default: Math.max(0, total - blocked - allowed - relayed) };
        for (const k of ["default", "blocked", "allowed", "relayed"])
          status[k + "_pct"] = total ? Math.round(10000 * status[k] / total) / 100 : 0;
        topReasons = Object.entries(counter.reasons || {})
          .map(([name, q]) => ({ name, queries: num(q) }))
          .sort((a, b) => b.queries - a.queries).slice(0, 10);
        encryptionRows = [{ name: "Encrypted", queries: Math.min(num(counter.encrypted), total) }];
      }
    } catch (_) { /* fall back to the 30d window */ }
  }

  const res = json({
    generated_at: new Date().toISOString(),
    range,
    status_24h: status,
    top_domains: top(domains, "domain"),
    top_blocked: top(blockedDomains, "domain"),
    top_reasons: topReasons,
    devices: rows(devices).slice(0, 10)
      .map(r => ({ name: r.name || "Unnamed device", queries: num(r.queries) })),
    protocols: top(protocols, "protocol"),
    encryption: encryptionRows,
    query_types: rows(queryTypes).slice(0, 10)
      .map(r => ({ name: r.name ?? null, type: r.type ?? null, queries: num(r.queries) })),
    countries: rows(countries).slice(0, 10)
      .map(r => ({ code: r.code ?? null, queries: num(r.queries) })),
    companies: rows(companies).slice(0, 10)
      .map(r => ({ company: r.company ?? null, queries: num(r.queries) })),
    // ISP and city only. The IP itself never leaves this function.
    clients: rows(ips).slice(0, 8).map(r => ({
      isp: r.network?.isp ?? null,
      city: r.geo?.city ?? null,
      country: r.geo?.country ?? null,
      queries: num(r.queries)
    })),
    blocklists: blocklists
      .map(b => ({ name: b.name ?? null, entries: num(b.entries) }))
      .filter(b => b.name && b.entries)
      .sort((a, b) => b.entries - a.entries)
      .slice(0, 10),
    per_hour: perHour
  });
  res.headers.set("Cache-Control", "public, max-age=30");
  context.waitUntil(cache.put(cacheKey, res.clone()));
  return res;
}

function statusTotals(rows) {
  const out = { total: 0, default: 0, blocked: 0, allowed: 0, relayed: 0 };
  for (const r of rows) {
    out.total += num(r.queries);
    if (r.status in out) out[r.status] += num(r.queries);
  }
  for (const k of ["default", "blocked", "allowed", "relayed"]) {
    out[k + "_pct"] = out.total ? Math.round(10000 * out[k] / out.total) / 100 : 0;
  }
  return out;
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
