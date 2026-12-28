/**
 * Dashboard endpoint for the Lucy hero page (owner decision 28 Dec 2026).
 *
 * Returns NextDNS aggregates plus the newest log entries so the public
 * page can show live activity. Client IP addresses are stripped here and
 * never leave the server; the API key stays in the Pages secret.
 * Responses are edge-cached for 30 seconds so visitor polls do not turn
 * into one NextDNS API fan-out per visitor.
 */
export async function onRequest(context) {
  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/dashboard", context.request.url));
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

  const [status24, status7, domains, blockedDomains, reasons, devices,
    protocols, encryption, queryTypes, countries, companies, ips,
    profileJson, logsJson, seriesJson] = await Promise.all([
    get("/analytics/status?from=-24h&limit=100"),
    get("/analytics/status?from=-7d&limit=100"),
    get("/analytics/domains?from=-24h&limit=10"),
    get("/analytics/domains?from=-24h&status=blocked&limit=10"),
    get("/analytics/reasons?from=-24h&limit=10"),
    get("/analytics/devices?from=-24h&limit=10"),
    get("/analytics/protocols?from=-24h&limit=10"),
    get("/analytics/encryption?from=-24h&limit=10"),
    get("/analytics/queryTypes?from=-24h&limit=10"),
    get("/analytics/destinations?from=-24h&type=countries&limit=10"),
    get("/analytics/destinations?from=-24h&type=gafam&limit=10"),
    get("/analytics/ips?from=-24h&limit=8"),
    get(""),
    get("/logs?limit=150&sort=desc&raw=1"),
    get("/analytics/status;series?from=-24h&interval=1h&alignment=clock&partials=all&limit=500")
  ]);

  if (!status24) return json({ error: "Unable to fetch NextDNS statistics." }, 502);

  const logsAll = rows(logsJson);
  const times = seriesJson?.meta?.series?.times || [];
  const seriesRows = rows(seriesJson);
  // Drop the first partial hour so the chart starts on a full hour.
  const perHour = times.slice(1).map((time, i) => ({
    time,
    total: seriesRows.reduce((n, r) => n + num(Array.isArray(r.queries) ? r.queries[i + 1] : 0), 0),
    blocked: seriesRows
      .filter(r => r.status === "blocked")
      .reduce((n, r) => n + num(Array.isArray(r.queries) ? r.queries[i + 1] : 0), 0)
  }));

  const blocklists = profileJson?.data?.privacy?.blocklists || [];

  const res = json({
    generated_at: new Date().toISOString(),
    status_24h: statusTotals(rows(status24)),
    status_7d: statusTotals(rows(status7)),
    top_domains: top(domains, "domain"),
    top_blocked: top(blockedDomains, "domain"),
    top_reasons: top(reasons, "name"),
    devices: rows(devices).slice(0, 10)
      .map(r => ({ name: r.name || "Perangkat tanpa nama", queries: num(r.queries) })),
    protocols: top(protocols, "protocol"),
    encryption: rows(encryption)
      .map(r => ({ name: String(r.encrypted), queries: num(r.queries) })),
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
    per_hour: perHour,
    logs: logsAll.slice(0, 150).map(x => ({
      t: x.timestamp,
      domain: x.domain,
      status: x.status,
      reasons: (x.reasons || []).map(r => r.name).filter(Boolean),
      protocol: x.protocol ?? null,
      type: x.type ?? null,
      encrypted: x.encrypted ?? null
    }))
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
