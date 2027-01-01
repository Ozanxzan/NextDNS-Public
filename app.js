// Jam dan label negara mengikuti zona waktu perangkat pengunjung, untuk
// semua negara: Malaysia tampil MY, Indonesia ID, Jepang JP, dan seterusnya.
// Peta zona ke kode negara dari tzdb (zone.tab); IP pengunjung tidak dibaca.
const visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuala_Lumpur';
const TZ_COUNTRY = {};
for (const group of `AD:Europe/Andorra
AE:Asia/Dubai
AF:Asia/Kabul
AG:America/Antigua
AI:America/Anguilla
AL:Europe/Tirane
AM:Asia/Yerevan
AO:Africa/Luanda
AQ:Antarctica/McMurdo,Antarctica/Casey,Antarctica/Davis,Antarctica/DumontDUrville,Antarctica/Mawson,Antarctica/Palmer,Antarctica/Rothera,Antarctica/Syowa,Antarctica/Troll,Antarctica/Vostok
AR:America/Argentina/Buenos_Aires,America/Argentina/Cordoba,America/Argentina/Salta,America/Argentina/Jujuy,America/Argentina/Tucuman,America/Argentina/Catamarca,America/Argentina/La_Rioja,America/Argentina/San_Juan,America/Argentina/Mendoza,America/Argentina/San_Luis,America/Argentina/Rio_Gallegos,America/Argentina/Ushuaia
AS:Pacific/Pago_Pago
AT:Europe/Vienna
AU:Australia/Lord_Howe,Antarctica/Macquarie,Australia/Hobart,Australia/Melbourne,Australia/Sydney,Australia/Broken_Hill,Australia/Brisbane,Australia/Lindeman,Australia/Adelaide,Australia/Darwin,Australia/Perth,Australia/Eucla
AW:America/Aruba
AX:Europe/Mariehamn
AZ:Asia/Baku
BA:Europe/Sarajevo
BB:America/Barbados
BD:Asia/Dhaka
BE:Europe/Brussels
BF:Africa/Ouagadougou
BG:Europe/Sofia
BH:Asia/Bahrain
BI:Africa/Bujumbura
BJ:Africa/Porto-Novo
BL:America/St_Barthelemy
BM:Atlantic/Bermuda
BN:Asia/Brunei
BO:America/La_Paz
BQ:America/Kralendijk
BR:America/Noronha,America/Belem,America/Fortaleza,America/Recife,America/Araguaina,America/Maceio,America/Bahia,America/Sao_Paulo,America/Campo_Grande,America/Cuiaba,America/Santarem,America/Porto_Velho,America/Boa_Vista,America/Manaus,America/Eirunepe,America/Rio_Branco
BS:America/Nassau
BT:Asia/Thimphu
BW:Africa/Gaborone
BY:Europe/Minsk
BZ:America/Belize
CA:America/St_Johns,America/Halifax,America/Glace_Bay,America/Moncton,America/Goose_Bay,America/Blanc-Sablon,America/Toronto,America/Iqaluit,America/Atikokan,America/Winnipeg,America/Resolute,America/Rankin_Inlet,America/Regina,America/Swift_Current,America/Edmonton,America/Cambridge_Bay,America/Inuvik,America/Vancouver,America/Creston,America/Dawson_Creek,America/Fort_Nelson,America/Whitehorse,America/Dawson
CC:Indian/Cocos
CD:Africa/Kinshasa,Africa/Lubumbashi
CF:Africa/Bangui
CG:Africa/Brazzaville
CH:Europe/Zurich
CI:Africa/Abidjan
CK:Pacific/Rarotonga
CL:America/Santiago,America/Coyhaique,America/Punta_Arenas,Pacific/Easter
CM:Africa/Douala
CN:Asia/Shanghai,Asia/Urumqi
CO:America/Bogota
CR:America/Costa_Rica
CU:America/Havana
CV:Atlantic/Cape_Verde
CW:America/Curacao
CX:Indian/Christmas
CY:Asia/Nicosia,Asia/Famagusta
CZ:Europe/Prague
DE:Europe/Berlin,Europe/Busingen
DJ:Africa/Djibouti
DK:Europe/Copenhagen
DM:America/Dominica
DO:America/Santo_Domingo
DZ:Africa/Algiers
EC:America/Guayaquil,Pacific/Galapagos
EE:Europe/Tallinn
EG:Africa/Cairo
EH:Africa/El_Aaiun
ER:Africa/Asmara
ES:Europe/Madrid,Africa/Ceuta,Atlantic/Canary
ET:Africa/Addis_Ababa
FI:Europe/Helsinki
FJ:Pacific/Fiji
FK:Atlantic/Stanley
FM:Pacific/Chuuk,Pacific/Pohnpei,Pacific/Kosrae
FO:Atlantic/Faroe
FR:Europe/Paris
GA:Africa/Libreville
GB:Europe/London
GD:America/Grenada
GE:Asia/Tbilisi
GF:America/Cayenne
GG:Europe/Guernsey
GH:Africa/Accra
GI:Europe/Gibraltar
GL:America/Nuuk,America/Danmarkshavn,America/Scoresbysund,America/Thule
GM:Africa/Banjul
GN:Africa/Conakry
GP:America/Guadeloupe
GQ:Africa/Malabo
GR:Europe/Athens
GS:Atlantic/South_Georgia
GT:America/Guatemala
GU:Pacific/Guam
GW:Africa/Bissau
GY:America/Guyana
HK:Asia/Hong_Kong
HN:America/Tegucigalpa
HR:Europe/Zagreb
HT:America/Port-au-Prince
HU:Europe/Budapest
ID:Asia/Jakarta,Asia/Pontianak,Asia/Makassar,Asia/Jayapura
IE:Europe/Dublin
IL:Asia/Jerusalem
IM:Europe/Isle_of_Man
IN:Asia/Kolkata
IO:Indian/Chagos
IQ:Asia/Baghdad
IR:Asia/Tehran
IS:Atlantic/Reykjavik
IT:Europe/Rome
JE:Europe/Jersey
JM:America/Jamaica
JO:Asia/Amman
JP:Asia/Tokyo
KE:Africa/Nairobi
KG:Asia/Bishkek
KH:Asia/Phnom_Penh
KI:Pacific/Tarawa,Pacific/Kanton,Pacific/Kiritimati
KM:Indian/Comoro
KN:America/St_Kitts
KP:Asia/Pyongyang
KR:Asia/Seoul
KW:Asia/Kuwait
KY:America/Cayman
KZ:Asia/Almaty,Asia/Qyzylorda,Asia/Qostanay,Asia/Aqtobe,Asia/Aqtau,Asia/Atyrau,Asia/Oral
LA:Asia/Vientiane
LB:Asia/Beirut
LC:America/St_Lucia
LI:Europe/Vaduz
LK:Asia/Colombo
LR:Africa/Monrovia
LS:Africa/Maseru
LT:Europe/Vilnius
LU:Europe/Luxembourg
LV:Europe/Riga
LY:Africa/Tripoli
MA:Africa/Casablanca
MC:Europe/Monaco
MD:Europe/Chisinau
ME:Europe/Podgorica
MF:America/Marigot
MG:Indian/Antananarivo
MH:Pacific/Majuro,Pacific/Kwajalein
MK:Europe/Skopje
ML:Africa/Bamako
MM:Asia/Yangon
MN:Asia/Ulaanbaatar,Asia/Hovd
MO:Asia/Macau
MP:Pacific/Saipan
MQ:America/Martinique
MR:Africa/Nouakchott
MS:America/Montserrat
MT:Europe/Malta
MU:Indian/Mauritius
MV:Indian/Maldives
MW:Africa/Blantyre
MX:America/Mexico_City,America/Cancun,America/Merida,America/Monterrey,America/Matamoros,America/Chihuahua,America/Ciudad_Juarez,America/Ojinaga,America/Mazatlan,America/Bahia_Banderas,America/Hermosillo,America/Tijuana
MY:Asia/Kuala_Lumpur,Asia/Kuching
MZ:Africa/Maputo
NA:Africa/Windhoek
NC:Pacific/Noumea
NE:Africa/Niamey
NF:Pacific/Norfolk
NG:Africa/Lagos
NI:America/Managua
NL:Europe/Amsterdam
NO:Europe/Oslo
NP:Asia/Kathmandu
NR:Pacific/Nauru
NU:Pacific/Niue
NZ:Pacific/Auckland,Pacific/Chatham
OM:Asia/Muscat
PA:America/Panama
PE:America/Lima
PF:Pacific/Tahiti,Pacific/Marquesas,Pacific/Gambier
PG:Pacific/Port_Moresby,Pacific/Bougainville
PH:Asia/Manila
PK:Asia/Karachi
PL:Europe/Warsaw
PM:America/Miquelon
PN:Pacific/Pitcairn
PR:America/Puerto_Rico
PS:Asia/Gaza,Asia/Hebron
PT:Europe/Lisbon,Atlantic/Madeira,Atlantic/Azores
PW:Pacific/Palau
PY:America/Asuncion
QA:Asia/Qatar
RE:Indian/Reunion
RO:Europe/Bucharest
RS:Europe/Belgrade
RU:Europe/Kaliningrad,Europe/Moscow,Europe/Kirov,Europe/Volgograd,Europe/Astrakhan,Europe/Saratov,Europe/Ulyanovsk,Europe/Samara,Asia/Yekaterinburg,Asia/Omsk,Asia/Novosibirsk,Asia/Barnaul,Asia/Tomsk,Asia/Novokuznetsk,Asia/Krasnoyarsk,Asia/Irkutsk,Asia/Chita,Asia/Yakutsk,Asia/Khandyga,Asia/Vladivostok,Asia/Ust-Nera,Asia/Magadan,Asia/Sakhalin,Asia/Srednekolymsk,Asia/Kamchatka,Asia/Anadyr
RW:Africa/Kigali
SA:Asia/Riyadh
SB:Pacific/Guadalcanal
SC:Indian/Mahe
SD:Africa/Khartoum
SE:Europe/Stockholm
SG:Asia/Singapore
SH:Atlantic/St_Helena
SI:Europe/Ljubljana
SJ:Arctic/Longyearbyen
SK:Europe/Bratislava
SL:Africa/Freetown
SM:Europe/San_Marino
SN:Africa/Dakar
SO:Africa/Mogadishu
SR:America/Paramaribo
SS:Africa/Juba
ST:Africa/Sao_Tome
SV:America/El_Salvador
SX:America/Lower_Princes
SY:Asia/Damascus
SZ:Africa/Mbabane
TC:America/Grand_Turk
TD:Africa/Ndjamena
TF:Indian/Kerguelen
TG:Africa/Lome
TH:Asia/Bangkok
TJ:Asia/Dushanbe
TK:Pacific/Fakaofo
TL:Asia/Dili
TM:Asia/Ashgabat
TN:Africa/Tunis
TO:Pacific/Tongatapu
TR:Europe/Istanbul
TT:America/Port_of_Spain
TV:Pacific/Funafuti
TW:Asia/Taipei
TZ:Africa/Dar_es_Salaam
UA:Europe/Simferopol,Europe/Kyiv
UG:Africa/Kampala
UM:Pacific/Midway,Pacific/Wake
US:America/New_York,America/Detroit,America/Kentucky/Louisville,America/Kentucky/Monticello,America/Indiana/Indianapolis,America/Indiana/Vincennes,America/Indiana/Winamac,America/Indiana/Marengo,America/Indiana/Petersburg,America/Indiana/Vevay,America/Chicago,America/Indiana/Tell_City,America/Indiana/Knox,America/Menominee,America/North_Dakota/Center,America/North_Dakota/New_Salem,America/North_Dakota/Beulah,America/Denver,America/Boise,America/Phoenix,America/Los_Angeles,America/Anchorage,America/Juneau,America/Sitka,America/Metlakatla,America/Yakutat,America/Nome,America/Adak,Pacific/Honolulu
UY:America/Montevideo
UZ:Asia/Samarkand,Asia/Tashkent
VA:Europe/Vatican
VC:America/St_Vincent
VE:America/Caracas
VG:America/Tortola
VI:America/St_Thomas
VN:Asia/Ho_Chi_Minh
VU:Pacific/Efate
WF:Pacific/Wallis
WS:Pacific/Apia
YE:Asia/Aden
YT:Indian/Mayotte
ZA:Africa/Johannesburg
ZM:Africa/Lusaka
ZW:Africa/Harare`.split('\n')) {
  const [country, zones] = group.split(':');
  for (const zone of zones.split(',')) TZ_COUNTRY[zone] = country;
}
function formatDataTime(value, timeZone = visitorTimeZone){
  const date = new Date(value);
  const label = TZ_COUNTRY[timeZone] ||
    new Intl.DateTimeFormat('id-ID', {timeZone, timeZoneName: 'short'})
      .formatToParts(date).find(p => p.type === 'timeZoneName')?.value ||
    timeZone;
  return date.toLocaleString('id-ID',
    {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone}) +
    ' ' + label;
}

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
        ? new Date(x.time).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})
        : new Date(x.time).toLocaleTimeString('id-ID',
            {hour: '2-digit', minute: '2-digit'}).replace(':', '.');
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
    ? new Date(x.time).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})
    : new Date(x.time).toLocaleTimeString('id-ID',
        {hour: '2-digit', minute: '2-digit'}).replace(':', '.');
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
           zh: '30分钟内', ar: 'خلال 30 دقيقة', ko: '30분 동안', hi: 'पिछले 30 मिनट में', pt: 'em 30 minutos', ru: 'за 30 минут',
           chart: 'Queries per minute, last 30 minutes', big: 'Blocked in 30 minutes' },
  '6h': { id: 'Query 6 jam', en: 'in 6 hours', idn: 'dalam 6 jam', jp: '6時間で',
           zh: '6小时内', ar: 'خلال 6 ساعات', ko: '6시간 동안', hi: 'पिछले 6 घंटों में', pt: 'em 6 horas', ru: 'за 6 часов',
          chart: 'Queries per 10 minutes, last 6 hours', big: 'Blocked in 6 hours' },
  '24h': { id: 'Query 24 jam', en: 'today', idn: 'hari ini', jp: '今日',
           zh: '今天', ar: 'اليوم', ko: '오늘', hi: 'आज', pt: 'hoje', ru: 'сегодня',
           chart: 'Queries per hour, last 24 hours', big: 'Blocked in 24 hours' },
  '7d': { id: 'Query 7 hari', en: 'in 7 days', idn: 'dalam 7 hari', jp: '7日間で',
           zh: '7天内', ar: 'خلال 7 أيام', ko: '7일 동안', hi: 'पिछले 7 दिनों में', pt: 'em 7 dias', ru: 'за 7 дней',
          chart: 'Queries per day, last 7 days', big: 'Blocked in 7 days' },
  '30d': { id: 'Query 30 hari', en: 'in 30 days', idn: 'dalam 30 hari', jp: '30日間で',
           zh: '30天内', ar: 'خلال 30 يومًا', ko: '30일 동안', hi: 'पिछले 30 दिनों में', pt: 'em 30 dias', ru: 'за 30 дней',
           chart: 'Queries per day, last 30 days', big: 'Blocked in 30 days' },
  'all': { id: 'Query all time', en: 'all time', idn: 'sepanjang waktu', jp: 'これまでに',
           zh: '迄今为止', ar: 'منذ البداية', ko: '누적', hi: 'कुल मिलाकर', pt: 'em todo o período', ru: 'за всё время',
           chart: 'Queries per day, last 30 days', big: 'Blocked all time' }
};

// Judul berganti 9 bahasa: Inggris, Indonesia, Jepang, Cina, Arab,
// Korea, Hindi, Portugis, Rusia. Indeks 4 (Arab) tampil kanan ke kiri.
const HEADLINE_COUNT = 9;
function headlineLine(i){
  const rl = RANGE_LABEL[RANGE] || RANGE_LABEL['24h'];
  const n = `<span class="n">${fmt(headlineBlocked)}</span>`;
  return [
    `${n} queries blocked ${rl.en}`,
    `${n} query diblokir ${rl.idn}`,
    `${rl.jp} ${n} 件をブロック`,
    `${rl.zh}已拦截 ${n} 条查询`,
    `تم حظر ${n} من استعلامات DNS ${rl.ar}`,
    `${rl.ko} ${n}개의 쿼리가 차단되었습니다`,
    `${rl.hi} ${n} क्वेरी ब्लॉक की गईं`,
    `${n} consultas bloqueadas ${rl.pt}`,
    `Заблокировано ${n} запросов ${rl.ru}`
  ][i];
}
function setHeadline(i){
  const h = document.getElementById('headline');
  h.dir = i === 4 ? 'rtl' : 'ltr';
  h.innerHTML = headlineLine(i);
}

function load(){
Promise.all([
  fetch('/api/dashboard?range=' + RANGE).then(r => r.json()),
  fetch('/api/public?range=cumulative').then(r => r.json()).catch(() => null)
]).then(([d, pub]) => {
  const s = d.status_24h;
  document.getElementById('gen').textContent = formatDataTime(d.generated_at);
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
    setHeadline(headlineIndex);
  }
  animateCounter('headline', document.querySelector('#headline .n'), s.blocked);

  // judul berganti bahasa, meniru video
  const h = document.getElementById('headline');
  if (!headlineTimer) {
    setHeadline(0);
    animateCounter('headline', h.querySelector('.n'), headlineBlocked);
    headlineTimer = setInterval(() => { h.classList.add('swap');
      setTimeout(() => { headlineIndex = (headlineIndex+1) % HEADLINE_COUNT;
        setHeadline(headlineIndex); h.classList.remove('swap'); }, 460);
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
