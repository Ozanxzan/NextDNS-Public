const fmt = n => new Intl.NumberFormat('id-ID').format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function rows(id, items, name, q){
  const max = Math.max(...items.map(q), 1);
  document.getElementById(id).innerHTML = items.map(x =>
    `<li><span class="name">${esc(name(x))}</span><span class="q">${fmt(q(x))}</span>` +
    `<span class="bar"><i style="width:${Math.max(2, q(x)/max*100)}%"></i></span></li>`).join('');
}

let LOGS = [], filter = 'all';
let CHART = [];
function drawChart(data){
  CHART = data;
  const c = document.getElementById('chart'), ctx = c.getContext('2d');
  const W = c.width, H = c.height, padL = 74, padR = 14, padT = 34, padB = 46;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const step = Math.max(1000, Math.ceil(Math.max(...data.map(x => x.total), 1) * 1.12 / 4 / 1000) * 1000);
  const max = step * 4;
  ctx.clearRect(0, 0, W, H);
  ctx.font = '21px ui-monospace, monospace';
  // garis bantu dan label sumbu kiri
  for (let g = 0; g <= 4; g++){
    const v = max * g / 4, y = padT + plotH - plotH * g / 4;
    ctx.strokeStyle = 'rgba(157,184,180,.15)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillStyle = '#9db8b4'; ctx.textAlign = 'right';
    ctx.fillText(v ? Math.round(v / 1000) + ' rb' : '0', padL - 12, y + 7);
  }
  const bw = plotW / Math.max(data.length, 1);
  const peak = data.reduce((m, x, i) => x.total > data[m].total ? i : m, 0);
  data.forEach((x, i) => {
    const x0 = padL + i * bw + bw * 0.21, w = bw * 0.58;
    const hTotal = plotH * x.total / max, hBlocked = plotH * x.blocked / max;
    ctx.fillStyle = '#57c8e8';
    ctx.fillRect(x0, padT + plotH - hTotal, w, hTotal);
    ctx.fillStyle = '#e8324a';
    ctx.fillRect(x0, padT + plotH - hBlocked, w, hBlocked);
    if (i % 3 === 0 || i === data.length - 1){
      const t = new Date(x.time).toLocaleTimeString('id-ID',
        {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'});
      ctx.fillStyle = '#9db8b4'; ctx.textAlign = 'center';
      ctx.fillText(t.replace(':', '.'), x0 + w / 2, H - 14);
    }
    if (i === peak){
      ctx.fillStyle = '#d8b36a'; ctx.textAlign = 'center';
      ctx.fillText(fmt(x.total), x0 + w / 2, padT + plotH - hTotal - 12);
    }
  });
  c._geom = {padL, bw};
}
function chartTip(ev){
  const c = document.getElementById('chart'), tip = document.getElementById('chart-tip');
  if (!CHART.length || !c._geom){ tip.hidden = true; return; }
  const r = c.getBoundingClientRect();
  const px = (ev.clientX - r.left) * c.width / r.width;
  const i = Math.floor((px - c._geom.padL) / c._geom.bw);
  if (i < 0 || i >= CHART.length){ tip.hidden = true; return; }
  const x = CHART[i];
  const t = new Date(x.time).toLocaleTimeString('id-ID',
    {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'});
  tip.innerHTML = `Jam ${esc(t.replace(':', '.'))}<br>Semua ${fmt(x.total)}<br>Diblokir ${fmt(x.blocked)}`;
  tip.hidden = false;
  const boxW = c.parentElement.clientWidth;
  tip.style.left = Math.min(Math.max(ev.clientX - r.left + 14, 0), boxW - 150) + 'px';
  tip.style.top = Math.max(ev.clientY - r.top - 10, 0) + 'px';
}

function renderSecurity(pub){
  if (!pub) return;
  const cfg = pub.security || {};
  const posture = [
    ['Penyaringan DNS', pub.blocked > 0 ? 'ACTIVE' : 'READY', ''],
    ['DNS terenkripsi', pub.encrypted > 0 ? 'ACTIVE' : '—', ''],
    ['DNSSEC', pub.dnssec ? 'ACTIVE' : '—', '']
  ];
  document.getElementById('posture').innerHTML = posture.map(([n,v,c]) =>
    `<li><span class="name">${esc(n)}</span><span class="st2 ${c}">${esc(v)}</span></li>`).join('');
  const features = [
    ['Threat Intelligence Feeds', cfg.threatIntelligenceFeeds],
    ['AI-Driven Threat Detection', cfg.aiThreatDetection],
    ['Google Safe Browsing', cfg.googleSafeBrowsing],
    ['Cryptocurrency Mining / Cryptojacking', cfg.cryptojacking],
    ['DNS Rebinding Protection', cfg.dnsRebinding],
    ['DNS Payload Delivery', cfg.dnsPayloadDelivery],
    ['Local Network Addresses', cfg.localNetworkAddresses],
    ['Decentralized Web Gateways', cfg.decentralizedWebGateways],
    ['High-Risk TLDs', cfg.highRiskTlds],
    ['IDN Homograph Attacks Protection', cfg.idnHomographs, 'ai'],
    ['Typosquatting Protection', cfg.typosquatting, 'ai'],
    ['Domain Generation Algorithms (DGA) Protection', cfg.dga],
    ['Newly Registered Domains (NRDs)', cfg.nrd],
    ['Newly Active Domains', cfg.newlyActiveDomains],
    ['Dynamic DNS Hostnames', cfg.ddns],
    ['Parked Domains', cfg.parking],
    ['Tunneling Endpoints', cfg.tunnelingEndpoints],
    ['Residential Hosting', cfg.residentialHosting],
    ['Untrusted Certificates', cfg.untrustedCertificates],
    ['Free Hosting Domains', cfg.freeHostingDomains],
    ['Child Sexual Abuse Material (CSAM)', cfg.csam],
    ['Custom Top-Level Domains (TLDs)', Array.isArray(cfg.tlds) ? cfg.tlds.length > 0 : null]
  ];
  const available = pub.securityAvailable !== false;
  document.getElementById('security').innerHTML = features.map(([name, enabled, dep]) => {
    let label = 'NOT EXPOSED', cls = 'unknown';
    if (!available) label = 'UNAVAILABLE';
    else if (dep === 'ai') {
      if (enabled === true || cfg.aiThreatDetection === true) {
        label = enabled === true ? 'ACTIVE' : 'INCLUDED IN AI'; cls = '';
      }
    } else if (typeof enabled === 'boolean') {
      label = enabled ? 'ACTIVE' : 'OFF'; cls = enabled ? '' : 'off';
    }
    return `<li><span class="name">${esc(name)}</span><span class="st2 ${cls}">${label}</span></li>`;
  }).join('');
  const e = pub.endpoints || {};
  const mask = v => String(v || '—').replace(/[A-Za-z0-9]{4,}/g, m => m.slice(0,2) + '•••');
  const items = [
    ['DNS-over-TLS/QUIC', e.dot],
    ['DNS-over-HTTPS', e.doh],
    ...(Array.isArray(e.ipv6) ? e.ipv6.map((v,i) => ['IPv6 ' + (i+1), v]) : [])
  ];
  document.getElementById('endpoints').innerHTML = items.map(([n,v]) =>
    `<li><span class="name">${esc(n)}<br><span class="endpoint-val" data-v="${esc(v || '—')}">${esc(mask(v))}</span></span>` +
    `<button class="eye" type="button" aria-pressed="false">Lihat</button></li>`).join('');
  document.querySelectorAll('#endpoints .eye').forEach(btn => btn.addEventListener('click', () => {
    const val = btn.parentElement.querySelector('.endpoint-val');
    const show = btn.getAttribute('aria-pressed') !== 'true';
    val.textContent = show ? val.dataset.v : mask(val.dataset.v);
    btn.textContent = show ? 'Sembunyikan' : 'Lihat';
    btn.setAttribute('aria-pressed', String(show));
  }));
}

function renderLogs(){
  const q = document.getElementById('q').value.trim().toLowerCase();
  const list = LOGS.filter(x => (filter === 'all' || x.status === filter) &&
    (!q || x.domain.toLowerCase().includes(q)));
  document.getElementById('log-body').innerHTML = list.map(x => {
    const t = new Date(x.t).toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
    return `<tr><td class="mono">${t}</td><td class="dom">${esc(x.domain)}</td>` +
      `<td class="st ${esc(x.status)}">${esc(x.status)}</td>` +
      `<td>${esc(x.reasons.join(', '))}</td><td>${esc(x.protocol || '')} ${esc(x.type || '')}</td></tr>`;
  }).join('') || '<tr><td colspan="5">Tidak ada log yang cocok.</td></tr>';
  document.getElementById('log-sub').textContent =
    `Menampilkan ${list.length} dari ${LOGS.length} entri terbaru. IP client tidak ditampilkan.`;
}

let headlineTimer = null;
function load(){
Promise.all([
  fetch('/api/dashboard').then(r => r.json()),
  fetch('/api/public?range=cumulative').then(r => r.json()).catch(() => null)
]).then(([d, pub]) => {
  const s = d.status_24h;
  document.getElementById('gen').textContent =
    new Date(d.generated_at).toLocaleString('id-ID', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) + ' MYT';
  document.getElementById('s-total').textContent = fmt(s.total);
  document.getElementById('s-blocked').textContent = fmt(s.blocked) + ' · ' + s.blocked_pct.toFixed(1).replace('.', ',') + '%';
  document.getElementById('s-default').textContent = fmt(s.default);
  document.getElementById('s-all').textContent = pub && pub.queries ? fmt(pub.queries) : '…';
  document.getElementById('big-blocked').textContent = fmt(s.blocked);
  document.getElementById('big-7d').textContent = fmt(d.status_7d.blocked);
  document.getElementById('rope').innerHTML =
    [['Diblokir', s.blocked], ['Lolos', s.default], ['Diizinkan', s.allowed], ['Relay', s.relayed]]
    .map(([n,v]) => `<div><b>${n}</b>${fmt(v)} query</div>`).join('');

  // judul berganti bahasa, meniru video
  const lines = [
    `<span class="n">${fmt(s.blocked)}</span> queries blocked today`,
    `<span class="n">${fmt(s.blocked)}</span> query diblokir hari ini`,
    `今日 <span class="n">${fmt(s.blocked)}</span> 件をブロック`
  ];
  const h = document.getElementById('headline');
  if (!headlineTimer) {
    let i = 0; h.innerHTML = lines[0];
    headlineTimer = setInterval(() => { h.classList.add('swap');
      setTimeout(() => { i = (i+1) % lines.length; h.innerHTML = lines[i]; h.classList.remove('swap'); }, 460);
    }, 4200);
  }

  rows('top-domains', d.top_domains, x => x.name, x => x.queries);
  rows('top-blocked', d.top_blocked, x => x.name, x => x.queries);
  rows('reasons', d.top_reasons, x => x.name, x => x.queries);
  rows('blocklists', d.blocklists.filter(x => x.name && x.entries).sort((a,b) => b.entries-a.entries).slice(0,10), x => x.name, x => x.entries);
  rows('devices', d.devices, x => x.name, x => x.queries);
  rows('clients', d.clients, x => [x.isp, x.city, x.country].filter(Boolean).join(' · '), x => x.queries);
  rows('proto', [...d.protocols, ...d.encryption.map(x => ({name: x.name === 'True' ? 'Terenkripsi' : 'Tidak terenkripsi', queries: x.queries}))], x => x.name, x => x.queries);
  rows('qtypes', d.query_types, x => x.name || x.type, x => x.queries);
  rows('countries', d.countries, x => x.code, x => x.queries);
  rows('companies', d.companies, x => x.company, x => x.queries);

  // grafik batang ramping per jam, 24 jam terakhir (pilihan Zan 28 Des 2026)
  drawChart(d.per_hour || []);

  LOGS = d.logs; renderLogs();
  renderSecurity(pub);
}).catch(() => {
  if (!LOGS.length) document.getElementById('headline').textContent = 'Data NextDNS belum bisa dimuat.';
});
}
load();
setInterval(load, 30000);

document.getElementById('q').addEventListener('input', renderLogs);
const chartEl = document.getElementById('chart');
chartEl.addEventListener('pointermove', chartTip);
chartEl.addEventListener('pointerdown', chartTip);
chartEl.addEventListener('pointerleave', () => { document.getElementById('chart-tip').hidden = true; });
document.querySelectorAll('.log-tools button').forEach(b => b.addEventListener('click', () => {
  filter = b.dataset.f;
  document.querySelectorAll('.log-tools button').forEach(x => x.setAttribute('aria-pressed', x === b));
  renderLogs();
}));
