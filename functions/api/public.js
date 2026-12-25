/**
 * PUBLIC-SAFE NEXTDNS ENDPOINT
 *
 * Returns aggregated analytics only. No logs, domains, devices, IPs,
 * profile configuration or API credentials are ever returned.
 *
 * The headline 24h statistics are intentionally kept independent from the
 * chart request. If a time-series request is rejected by the NextDNS API,
 * the public dashboard remains ONLINE and simply falls back to a single
 * aggregate chart point.
 *
 * The "cumulative" range (since 19 Nov 2026, added 26 Dec 2026) reads our
 * own counter from the CUMULATIVE KV namespace instead of a NextDNS window,
 * because NextDNS analytics only retains about 30 days and its totals go
 * down as old data expires. Each request adds only the queries since the
 * counter's last timestamp, so the cumulative numbers never decrease.
 */
export async function onRequest(context) {
  const key = context.env.NEXTDNS_API_KEY;
  const profile = context.env.NEXTDNS_PROFILE_ID;
  const publicName = context.env.PUBLIC_PROFILE_NAME || "Nazuaf DNS";

  if (!key || !profile) {
    return json({ error: "Public dashboard is not configured." }, 500);
  }

  const url = new URL(context.request.url);
  const requested = url.searchParams.get("range") || "24h";
  const configs = {
    "24h": { from: "-24h", interval: "1h" },
    "7d":  { from: "-7d",  interval: "1d" },
    "30d": { from: "-30d", interval: "1d" },
    // Fallback window only; headline numbers come from the KV counter.
    "cumulative": { from: "-30d", interval: "1d" }
  };
  const cfg = configs[requested] || configs["24h"];

  const headers = {
    "X-Api-Key": key,
    "Accept": "application/json"
  };
  const base = `https://api.nextdns.io/profiles/${encodeURIComponent(profile)}/analytics`;

  try {
    // These are the critical requests. If status works, the dashboard is
    // considered healthy even when optional analytics/chart requests fail.
    const [statusRangeRes, status24Res, encryptionRes, dnssecRes, reasonsRes, securityRes] = await Promise.all([
      fetch(`${base}/status?from=${encodeURIComponent(cfg.from)}&limit=100`, { headers }),
      fetch(`${base}/status?from=-24h&limit=100`, { headers }),
      fetch(`${base}/encryption?from=${encodeURIComponent(cfg.from)}&limit=100`, { headers }),
      fetch(`${base}/dnssec?from=${encodeURIComponent(cfg.from)}&limit=100`, { headers }),
      fetch(`${base}/reasons?from=${encodeURIComponent(cfg.from)}&limit=6`, { headers }),
      fetch(`https://api.nextdns.io/profiles/${encodeURIComponent(profile)}/security`, { headers })
    ]);

    if (!statusRangeRes.ok) {
      throw new Error(`NextDNS range status request failed (${statusRangeRes.status})`);
    }
    if (!status24Res.ok) {
      throw new Error(`NextDNS 24h status request failed (${status24Res.status})`);
    }

    const statusRangeJson = await statusRangeRes.json();
    const statusRangeRows = Array.isArray(statusRangeJson.data) ? statusRangeJson.data : [];
    const status24Json = await status24Res.json();
    const status24Rows = Array.isArray(status24Json.data) ? status24Json.data : [];

    let queries = statusRangeRows.reduce((n, x) => n + num(x.queries), 0);
    let blocked = statusRangeRows
      .filter(x => String(x.status || "").toLowerCase() === "blocked")
      .reduce((n, x) => n + num(x.queries), 0);

    const queries24h = status24Rows.reduce((n, x) => n + num(x.queries), 0);
    const blocked24h = status24Rows
      .filter(x => String(x.status || "").toLowerCase() === "blocked")
      .reduce((n, x) => n + num(x.queries), 0);

    const encJson = encryptionRes.ok ? await encryptionRes.json() : { data: [] };
    const encRows = Array.isArray(encJson.data) ? encJson.data : [];
    let encrypted = encRows
      .filter(isEncryptedRow)
      .reduce((n, x) => n + num(x.queries), 0);

    // Keep 24h encryption too for backwards compatibility.
    let encrypted24h = encrypted;
    if (requested !== "24h") {
      try {
        const e24 = await fetch(`${base}/encryption?from=-24h&limit=100`, { headers });
        if (e24.ok) {
          const e24j = await e24.json();
          const e24rows = Array.isArray(e24j.data) ? e24j.data : [];
          encrypted24h = e24rows
            .filter(isEncryptedRow)
            .reduce((n, x) => n + num(x.queries), 0);
        }
      } catch (_) {}
    }

    const dnssecJson = dnssecRes.ok ? await dnssecRes.json() : { data: [] };
    const reasonsJson = reasonsRes.ok ? await reasonsRes.json() : { data: [] };
    const securityJson = securityRes.ok ? await securityRes.json() : { data: null };
    let reasons = Array.isArray(reasonsJson.data) ? reasonsJson.data.slice(0, 6) : [];
    const securityPayload = securityJson && securityJson.data && typeof securityJson.data === "object" ? securityJson.data : null;
    const securityData = securityPayload && securityPayload.security && typeof securityPayload.security === "object"
      ? securityPayload.security
      : (securityPayload || {});
    const readSecurityFlag = (...keys) => {
      for (const key of keys) {
        const value = securityData[key];
        if (typeof value === "boolean") return value;
        if (typeof value === "string" && /^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
        if (value && typeof value === "object" && typeof value.enabled === "boolean") return value.enabled;
      }
      return null;
    };
    const rawTlds = Array.isArray(securityData.tlds)
      ? securityData.tlds
      : (Array.isArray(securityData.blocked_tlds) ? securityData.blocked_tlds : null);
    const security = {
      threatIntelligenceFeeds: readSecurityFlag("threatIntelligenceFeeds", "threat_intelligence_feeds"),
      aiThreatDetection: readSecurityFlag("aiThreatDetection", "ai_threat_detection"),
      googleSafeBrowsing: readSecurityFlag("googleSafeBrowsing", "google_safe_browsing"),
      cryptojacking: readSecurityFlag("cryptojacking", "cryptocurrencyMining", "blockCryptocurrencyMining", "cryptocurrency_mining"),
      dnsRebinding: readSecurityFlag("dnsRebinding", "dns_rebinding"),
      idnHomographs: readSecurityFlag("idnHomographs", "homograph", "idn_homographs"),
      typosquatting: readSecurityFlag("typosquatting"),
      dga: readSecurityFlag("dga"),
      nrd: readSecurityFlag("nrd", "newlyRegisteredDomains", "blockNewlyRegisteredDomains"),
      newlyActiveDomains: readSecurityFlag("newlyActiveDomains", "blockNewlyActiveDomains", "newly_active_domains"),
      ddns: readSecurityFlag("ddns", "dynamicDnsHostnames", "blockDynamicDnsHostnames"),
      parking: readSecurityFlag("parking", "parked", "parkedDomains", "blockParkedDomains"),
      csam: readSecurityFlag("csam"),
      decentralizedWebGateways: readSecurityFlag("decentralizedWebGateways", "blockDecentralizedWebGateways", "web3Gateways", "ipfsGateways"),
      highRiskTlds: readSecurityFlag("highRiskTlds", "highRiskTLDs", "blockHighRiskTlds", "highRiskTopLevelDomains"),
      dataDropServices: readSecurityFlag("dataDropServices", "blockDataDropServices", "data_drop_services"),
      dnsPayloadDelivery: readSecurityFlag("dnsPayloadDelivery", "disruptDnsPayloadDelivery", "dns_payload_delivery"),
      localNetworkAddresses: readSecurityFlag("localNetworkAddresses", "blockLocalNetworkAddresses", "local_network_addresses"),
      tunnelingEndpoints: readSecurityFlag("tunnelingEndpoints", "blockTunnelingEndpoints", "tunneling_endpoints"),
      residentialHosting: readSecurityFlag("residentialHosting", "blockResidentialHosting", "residential_hosting"),
      untrustedCertificates: readSecurityFlag("untrustedCertificates", "blockUntrustedCertificates", "untrusted_certificates"),
      freeHostingDomains: readSecurityFlag("freeHostingDomains", "blockFreeHostingDomains", "free_hosting_domains"),
      tlds: rawTlds ? rawTlds.map(item => typeof item === "string" ? item : item && item.id).filter(Boolean) : null
    };
    const dnssecRows = Array.isArray(dnssecJson.data) ? dnssecJson.data : [];
    const dnssec = dnssecRows.some(x =>
      x.validated === true ||
      String(x.validated).toLowerCase() === "true" ||
      String(x.status || "").toLowerCase() === "validated"
    );
    const dnssec24h = dnssec;

    // Cumulative range: headline numbers come from our own KV counter.
    // Any failure falls back to the 30d window numbers above.
    let cumulative = null;
    if (requested === "cumulative") {
      try {
        cumulative = await loadCumulative(context.env, base, headers);
      } catch (_) {
        cumulative = null;
      }
      if (cumulative) {
        queries = num(cumulative.total);
        blocked = num(cumulative.blocked);
        encrypted = Math.min(num(cumulative.encrypted), queries);
        reasons = Object.entries(cumulative.reasons || {})
          .map(([name, q]) => ({ name, queries: num(q) }))
          .sort((a, b) => b.queries - a.queries)
          .slice(0, 6);
      }
    }

    // Try the requested time series separately. A chart failure must never
    // turn the whole public endpoint OFFLINE.
    let series = [];
    try {
      const qs = new URLSearchParams({
        from: cfg.from,
        interval: cfg.interval,
        alignment: "clock",
        partials: "all",
        limit: "500"
      });

      const seriesRes = await fetch(`${base}/status;series?${qs.toString()}`, { headers });
      if (seriesRes.ok) {
        const seriesJson = await seriesRes.json();
        const rows = Array.isArray(seriesJson.data) ? seriesJson.data : [];
        const times = Array.isArray(seriesJson.meta?.series?.times)
          ? seriesJson.meta.series.times
          : [];

        series = times.map((time, i) => ({
          time,
          queries: rows.reduce(
            (sum, row) => sum + num(Array.isArray(row.queries) ? row.queries[i] : 0),
            0
          )
        }));
      }
    } catch (_) {
      // Keep the endpoint healthy and use the aggregate fallback below.
    }

    // If NextDNS rejected the series request, show one truthful aggregate
    // point rather than an empty/offline dashboard.
    if (!series.length) {
      series = [{
        time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        queries: queries24h
      }];
    }

    const endpoints = {
      dot: `${profile}.dns.nextdns.io`,
      doh: `https://dns.nextdns.io/${profile}`,
      ipv6: [`2a07:a8c0::${profile}`, `2a07:a8c1::${profile}`]
    };

    return json({
      publicName,
      generatedAt: new Date().toISOString(),
      range: requested,
      endpoints,
      queries,
      blocked,
      encrypted,
      dnssec,
      queries24h,
      blocked24h,
      encrypted24h,
      dnssec24h,
      reasons,
      cumulative: cumulative
        ? { since: cumulative.since || null, lastTs: cumulative.last_ts || null }
        : null,
      security,
      securityAvailable: securityRes.ok && Boolean(securityPayload),
      series
    });
  } catch (_) {
    return json({ error: "Unable to fetch public network statistics." }, 502);
  }
}

function isEncryptedRow(x) {
  return x.encrypted === true ||
    String(x.encrypted).toLowerCase() === "true" ||
    String(x.encryption || "").toLowerCase() === "encrypted";
}

// Read the cumulative counter from KV and, when it is more than 5 minutes
// old, add only the queries NextDNS recorded since its last timestamp.
// The seed (19 Nov 2026 to 26 Dec 2026 06:00 MYT) came from our own daily
// NextDNS reports. Returns null when KV is not bound or not seeded.
async function loadCumulative(env, base, headers) {
  if (!env.CUMULATIVE) return null;
  const counter = await env.CUMULATIVE.get("counter", "json");
  if (!counter || !counter.last_ts) return null;

  const now = new Date();
  if (now - new Date(counter.last_ts) < 5 * 60 * 1000) return counter;

  const qs = `from=${encodeURIComponent(counter.last_ts)}&to=${encodeURIComponent(now.toISOString())}`;
  const [statusRes, encRes, reasonsRes] = await Promise.all([
    fetch(`${base}/status?${qs}&limit=100`, { headers }),
    fetch(`${base}/encryption?${qs}&limit=100`, { headers }),
    fetch(`${base}/reasons?${qs}&limit=100`, { headers })
  ]);
  if (!statusRes.ok) return counter;

  const statusRows = (await statusRes.json()).data || [];
  for (const row of statusRows) {
    const q = num(row.queries);
    counter.total = num(counter.total) + q;
    const st = String(row.status || "").toLowerCase();
    if (st === "blocked") counter.blocked = num(counter.blocked) + q;
    else if (st === "allowed") counter.allowed = num(counter.allowed) + q;
    else if (st === "relayed") counter.relayed = num(counter.relayed) + q;
  }

  if (encRes.ok) {
    const encRows = (await encRes.json()).data || [];
    counter.encrypted = num(counter.encrypted) + encRows
      .filter(isEncryptedRow)
      .reduce((n, x) => n + num(x.queries), 0);
  }

  if (reasonsRes.ok) {
    const reasonRows = (await reasonsRes.json()).data || [];
    counter.reasons = counter.reasons || {};
    for (const row of reasonRows) {
      const name = String(row.name || row.id || "");
      if (name) counter.reasons[name] = num(counter.reasons[name]) + num(row.queries);
    }
  }

  counter.last_ts = now.toISOString();
  await env.CUMULATIVE.put("counter", JSON.stringify(counter));
  return counter;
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
