const fmt = n => new Intl.NumberFormat('id-ID').format(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function rows(id, items, name, q){
  const max = Math.max(...items.map(q), 1);
  document.getElementById(id).innerHTML = items.map(x =>
    `<li><span class="name">${esc(name(x))}</span><span class="q">${fmt(q(x))}</span>` +
    `<span class="bar"><i style="width:${Math.max(2, q(x)/max*100)}%"></i></span></li>`).join('');
}

let LOGS = [], filter = 'all';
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

  // grafik per menit
  const c = document.getElementById('chart'), ctx = c.getContext('2d');
  const data = d.per_minute; ctx.clearRect(0, 0, c.width, c.height); const max = Math.max(...data.map(x => x.total), 1);
  const W = c.width, H = c.height, pad = 46, bw = (W - pad*2) / data.length;
  ctx.font = '22px ui-monospace, monospace'; ctx.textAlign = 'center';
  data.forEach((x, j) => {
    const x0 = pad + j*bw + bw*0.18, w = bw*0.64;
    const hTotal = (H - 90) * x.total / max, hBlocked = (H - 90) * x.blocked / max;
    ctx.fillStyle = '#57c8e8'; ctx.fillRect(x0, H - 56 - hTotal, w, hTotal);
    ctx.fillStyle = '#e8324a'; ctx.fillRect(x0, H - 56 - hBlocked, w, hBlocked);
    ctx.fillStyle = '#9db8b4'; const [hh,mm] = x.minute.split(':').map(Number); ctx.fillText(String((hh+8)%24).padStart(2,'0') + ':' + String(mm).padStart(2,'0'), x0 + w/2, H - 18);
    ctx.fillStyle = '#e8f2f0'; ctx.fillText(fmt(x.total), x0 + w/2, H - 66 - hTotal);
  });

  LOGS = d.logs; renderLogs();
}).catch(() => {
  if (!LOGS.length) document.getElementById('headline').textContent = 'Data NextDNS belum bisa dimuat.';
});
}
load();
setInterval(load, 30000);

document.getElementById('q').addEventListener('input', renderLogs);
document.querySelectorAll('.log-tools button').forEach(b => b.addEventListener('click', () => {
  filter = b.dataset.f;
  document.querySelectorAll('.log-tools button').forEach(x => x.setAttribute('aria-pressed', x === b));
  renderLogs();
}));
