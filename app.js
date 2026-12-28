const fmt = n => new Intl.NumberFormat('id-ID').format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function rows(id, items, name, q){
  const max = Math.max(...items.map(q), 1);
  document.getElementById(id).innerHTML = items.map(x =>
    `<li><span class="name">${esc(name(x))}</span><span class="q">${fmt(q(x))}</span>` +
    `<span class="bar"><i style="width:${Math.max(2, q(x)/max*100)}%"></i></span></li>`).join('');
}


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
    ctx.fillText(v ? Math.round(v / 1000) + 'k' : '0', padL - 12, y + 7);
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
    const labelEvery = data.length > 14 ? 5 : data.length > 8 ? 3 : 1;
    if (i % labelEvery === 0 || i === data.length - 1){
      const daily = RANGE === '7d' || RANGE === '30d' || RANGE === 'all';
      const t = daily
        ? new Date(x.time).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'Asia/Kuala_Lumpur'})
        : new Date(x.time).toLocaleTimeString('id-ID',
            {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'}).replace(':', '.');
      ctx.fillStyle = '#9db8b4'; ctx.textAlign = 'center';
      ctx.fillText(t, x0 + w / 2, H - 14);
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
  const daily = RANGE === '7d' || RANGE === '30d' || RANGE === 'all';
  const t = daily
    ? new Date(x.time).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', timeZone: 'Asia/Kuala_Lumpur'})
    : new Date(x.time).toLocaleTimeString('id-ID',
        {hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kuala_Lumpur'}).replace(':', '.');
  tip.innerHTML = `${esc(t)}<br>All ${fmt(x.total)}<br>Blocked ${fmt(x.blocked)}`;
  tip.hidden = false;
  const boxW = c.parentElement.clientWidth;
  tip.style.left = Math.min(Math.max(ev.clientX - r.left + 14, 0), boxW - 150) + 'px';
  tip.style.top = Math.max(ev.clientY - r.top - 10, 0) + 'px';
}

function renderSecurity(pub){
  if (!pub) return;
  const cfg = pub.security || {};
  const posture = [
    ['DNS filtering', pub.blocked > 0 ? 'ACTIVE' : 'READY', ''],
    ['Encrypted DNS', pub.encrypted > 0 ? 'ACTIVE' : '—', ''],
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
    `<button class="eye" type="button" aria-pressed="false">Show</button></li>`).join('');
  document.querySelectorAll('#endpoints .eye').forEach(btn => btn.addEventListener('click', () => {
    const val = btn.parentElement.querySelector('.endpoint-val');
    const show = btn.getAttribute('aria-pressed') !== 'true';
    val.textContent = show ? val.dataset.v : mask(val.dataset.v);
    btn.textContent = show ? 'Hide' : 'Show';
    btn.setAttribute('aria-pressed', String(show));
  }));
}


let headlineTimer = null;
// Animasi angka dari dashboard lama: berjalan halus 850ms dari nilai lama
// ke nilai baru tiap data segar masuk. Angka API tetap sumber kebenaran.
const counterValues = Object.create(null);
const counterFrames = Object.create(null);
function animateCounter(key, el, target, suffix = ''){
  const end = Number(target);
  if (!el || !Number.isFinite(end)) return;
  const start = Number.isFinite(counterValues[key]) ? counterValues[key] : 0;
  if (counterFrames[key]) cancelAnimationFrame(counterFrames[key]);
  if (start === end){ counterValues[key] = end; el.textContent = fmt(end) + suffix; return; }
  const duration = 850, startedAt = performance.now();
  const tick = now => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = fmt(Math.round(start + (end - start) * eased)) + suffix;
    if (progress < 1) counterFrames[key] = requestAnimationFrame(tick);
    else { counterValues[key] = end; el.textContent = fmt(end) + suffix; delete counterFrames[key]; }
  };
  counterValues[key] = start;
  counterFrames[key] = requestAnimationFrame(tick);
}
let headlineBlocked = 0;
let headlineIndex = 0;
let RANGE = '24h';
const RANGE_LABEL = {
  '30m': { id: 'Query 30 menit', en: 'in 30 minutes', idn: 'dalam 30 menit', jp: '30分で',
           chart: 'Queries per minute, last 30 minutes', big: 'Blocked in 30 minutes' },
  '6h': { id: 'Query 6 jam', en: 'in 6 hours', idn: 'dalam 6 jam', jp: '6時間で',
          chart: 'Queries per 10 minutes, last 6 hours', big: 'Blocked in 6 hours' },
  '24h': { id: 'Query 24 jam', en: 'today', idn: 'hari ini', jp: '今日',
           chart: 'Queries per hour, last 24 hours', big: 'Blocked in 24 hours' },
  '7d': { id: 'Query 7 hari', en: 'in 7 days', idn: 'dalam 7 hari', jp: '7日間で',
          chart: 'Queries per day, last 7 days', big: 'Blocked in 7 days' },
  '30d': { id: 'Query 30 hari', en: 'in 30 days', idn: 'dalam 30 hari', jp: '30日間で',
           chart: 'Queries per day, last 30 days', big: 'Blocked in 30 days' },
  'all': { id: 'Query all time', en: 'all time', idn: 'sepanjang waktu', jp: 'これまでに',
           chart: 'Queries per day, last 30 days', big: 'Blocked all time' }
};

function headlineLine(i){
  const rl = RANGE_LABEL[RANGE] || RANGE_LABEL['24h'];
  return [
    `<span class="n">${fmt(headlineBlocked)}</span> queries blocked ${rl.en}`,
    `<span class="n">${fmt(headlineBlocked)}</span> query diblokir ${rl.idn}`,
    `${rl.jp} <span class="n">${fmt(headlineBlocked)}</span> 件をブロック`
  ][i];
}

function load(){
Promise.all([
  fetch('/api/dashboard?range=' + RANGE).then(r => r.json()),
  fetch('/api/public?range=cumulative').then(r => r.json()).catch(() => null)
]).then(([d, pub]) => {
  const s = d.status_24h;
  document.getElementById('gen').textContent =
    new Date(d.generated_at).toLocaleString('id-ID', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) + ' MYT';
  const rl = RANGE_LABEL[RANGE] || RANGE_LABEL['24h'];
  document.getElementById('s-total-label').textContent = rl.id;
  document.getElementById('chart-title').textContent = rl.chart;
  document.getElementById('big-blocked-label').textContent = rl.big;
  animateCounter('s-total', document.getElementById('s-total'), s.total);
  animateCounter('s-blocked', document.getElementById('s-blocked'), s.blocked,
    ' · ' + s.blocked_pct.toFixed(1).replace('.', ',') + '%');
  animateCounter('s-default', document.getElementById('s-default'), s.default);
  if (pub && pub.queries) animateCounter('s-all', document.getElementById('s-all'), pub.queries);
  animateCounter('big-blocked', document.getElementById('big-blocked'), s.blocked);
  if (pub && pub.blocked) animateCounter('big-7d', document.getElementById('big-7d'), pub.blocked);
  document.getElementById('rope').innerHTML =
    [['Blocked', s.blocked], ['Passed', s.default], ['Allowed', s.allowed], ['Relay', s.relayed]]
    .map(([n,v]) => `<div><b>${n}</b><span data-k="rope-${n}"></span> queries</div>`).join('');
  [['Blocked', s.blocked], ['Passed', s.default], ['Allowed', s.allowed], ['Relay', s.relayed]]
    .forEach(([n,v]) => animateCounter('rope-' + n,
      document.querySelector(`[data-k="rope-${n}"]`), v));
  headlineBlocked = s.blocked;
  if (headlineTimer) {
    document.getElementById('headline').innerHTML = headlineLine(headlineIndex);
  }
  animateCounter('headline', document.querySelector('#headline .n'), s.blocked);

  // judul berganti bahasa, meniru video
  const h = document.getElementById('headline');
  if (!headlineTimer) {
    h.innerHTML = headlineLine(0);
    animateCounter('headline', h.querySelector('.n'), headlineBlocked);
    headlineTimer = setInterval(() => { h.classList.add('swap');
      setTimeout(() => { headlineIndex = (headlineIndex+1) % 3;
        h.innerHTML = headlineLine(headlineIndex); h.classList.remove('swap'); }, 460);
    }, 4200);
  }

  rows('top-domains', d.top_domains, x => x.name, x => x.queries);
  rows('top-blocked', d.top_blocked, x => x.name, x => x.queries);
  rows('reasons', d.top_reasons, x => x.name, x => x.queries);
  rows('blocklists', d.blocklists.filter(x => x.name && x.entries).sort((a,b) => b.entries-a.entries).slice(0,10), x => x.name, x => x.entries);
  rows('devices', d.devices, x => x.name, x => x.queries);
  rows('clients', d.clients, x => [x.isp, x.city, x.country].filter(Boolean).join(' · '), x => x.queries);
  rows('proto', [...d.protocols, ...d.encryption], x => x.name, x => x.queries);
  rows('qtypes', d.query_types, x => x.name || x.type, x => x.queries);
  rows('countries', d.countries, x => x.code, x => x.queries);
  rows('companies', d.companies, x => x.company, x => x.queries);

  // grafik batang ramping per jam, 24 jam terakhir (pilihan Zan 28 Des 2026)
  drawChart(d.per_hour || []);

  renderSecurity(pub);
}).catch(() => {
  document.getElementById('headline').textContent = 'Data NextDNS belum bisa dimuat.';
});
}
load();
setInterval(load, 30000);

document.querySelectorAll('#ranges button').forEach(btn =>
  btn.addEventListener('click', () => {
    if (btn.dataset.range === RANGE) return;
    RANGE = btn.dataset.range;
    document.querySelectorAll('#ranges button').forEach(b =>
      b.classList.toggle('on', b === btn));
    load();
  }));

const chartEl = document.getElementById('chart');
chartEl.addEventListener('pointermove', chartTip);
chartEl.addEventListener('pointerdown', chartTip);
chartEl.addEventListener('pointerleave', () => { document.getElementById('chart-tip').hidden = true; });
