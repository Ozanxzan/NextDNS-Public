# Nazuaf DNS Public Dashboard

A privacy-safe public NextDNS dashboard deployed on Cloudflare Pages.

## Public data
- Aggregate query statistics
- Blocked queries and block rate
- Encrypted DNS percentage
- DNSSEC status
- Reasons for blocking
- NextDNS endpoint information
- Read-only security feature status (refreshed every 30 seconds)

## Security feature status
The dashboard reads the NextDNS profile's Security configuration server-side using `NEXTDNS_API_KEY` and returns only an allowlisted set of security flags to the public browser. It refreshes every 30 seconds and sends `Cache-Control: no-store` so the profile status is not served from a stale browser/CDN cache. Known NextDNS flags are shown as ACTIVE/OFF. Additional Early Access rows are included and populated when the API returns a recognized field or alias; otherwise they are explicitly shown as NOT EXPOSED (not incorrectly shown as OFF). IDN homograph and typosquatting protections are reported as INCLUDED IN AI when AI Threat Detection is enabled, because NextDNS documents those legacy fields as deprecated and integrated into AI Threat Detection. No API key, DNS logs, domains, devices, or client IP addresses are exposed.

## Cumulative counter
The "All time · since 19 Nov 2026" range reads our own counter from the
`CUMULATIVE` KV namespace (`nextdns-cumulative`, key `counter`) instead of a
NextDNS window, because NextDNS analytics only retains about 30 days and its
totals decrease as old data expires. The seed (19 Nov 2026 to 26 Dec 2026
06:00 MYT: 15,257,402 queries, 5,069,889 blocked) came from our daily NextDNS
reports. Each request older than 5 minutes adds only the queries recorded
since the counter's `last_ts`, so the numbers never decrease. The old
"Last 3 months" option was removed because it returned the same data as
"Last 30 days".

## Required Cloudflare Pages secrets
- `NEXTDNS_API_KEY`
- `NEXTDNS_PROFILE_ID`
- `PUBLIC_PROFILE_NAME`
