'use strict';
{
const $ = id => document.getElementById(id);
const KEY = '2027-gunluk', KEY_TIP = '2027-ipucu', KEY_BACKUP = '2027-son-yedek';
const LAST = 364;
const AY = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const GUN = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
/* her ayın açık ve koyu tonu: çaba arttıkça kutucuk koyu tona yaklaşır */
const LIGHT = ['#6fb7ff','#56d0ea','#4bd8b2','#86dc5c','#c9de3f','#ffd63d','#ffb330','#ff8f45','#ff7a6b','#ff86b4','#dc95ff','#a49dff'];
const DEEP = ['#1f6fe8','#0899c6','#049c72','#2f9e12','#8aa300','#f09a00','#ec6c00','#e2430a','#d92a2a','#e02a78','#a236e6','#5646ee'];

const days = Array.from({length: 365}, (_, i) => {
  const d = new Date(2027, 0, 1 + i), m = d.getMonth(), n = d.getDate();
  return {m, d: n, w: d.getDay(), key: `2027-${String(m + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`};
});
const dayName = i => `${days[i].d} ${AY[days[i].m]} ${GUN[days[i].w]}`;

/* 1 Ocak 2027 = 0; daha önce eksi, yıl bitince 364'ten büyük */
const todayIndex = () => {
  const n = new Date();
  return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(2027, 0, 1)) / 864e5);
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- veri ---------- */
const whole = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), a, b) : null;
function cleanDay(x) {
  const o = {};
  if (!x || typeof x !== 'object') return o;
  if (x.done) o.done = true;
  const put = (k, v) => { if (v !== null) o[k] = v; };
  put('mental', whole(x.mental, 1, 10));
  put('physical', whole(x.physical, 1, 10));
  put('pages', whole(x.pages, 0, 9999));
  put('screen', whole(x.screen, 0, 1440));
  return o;
}
function cleanAll(src) {
  return days.map(d => cleanDay(src && typeof src === 'object' && Object.hasOwn(src, d.key) ? src[d.key] : null));
}
const filled = x => Object.keys(x).length > 0;
const packed = () => Object.fromEntries(days.map((d, i) => [d.key, data[i]]).filter(([, x]) => filled(x)));

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
};
function load() {
  const raw = store.get(KEY);
  if (!raw) return cleanAll(null);
  try { return cleanAll(JSON.parse(raw).days); }
  catch { store.set(KEY + '-bozuk', raw); return cleanAll(null); }
}
let data = load();
let persisted = false;
function save() {
  const ok = store.set(KEY, JSON.stringify({v: 1, days: packed()}));
  $('warn').hidden = ok;
  if (!ok) $('warn').textContent = 'Kaydedilemedi. Tarayıcının gizli modundan çık veya telefonda yer aç, sonra tekrar dene.';
  if (ok && !persisted) { persisted = true; navigator.storage?.persist?.().catch(() => {}); }
}

/* ---------- 2027 rakamları ---------- */
const seq = (a, b) => Array.from({length: Math.abs(b - a) + 1}, (_, k) => a + (b > a ? k : -k));
const row = (r, cols) => cols.map(c => [r, c]), col = (c, rows) => rows.map(r => [r, c]);
const TOP = [0, 1, 2], MID = [6, 7, 8], LOW = [12, 13, 14], LEFT = [0, 1, 2], RIGHT = [6, 7, 8];
const two = [...seq(0, 8).map(c => col(c, TOP)), ...seq(3, 5).map(r => row(r, RIGHT)), ...seq(8, 0).map(c => col(c, MID)), ...seq(9, 11).map(r => row(r, LEFT)), ...seq(0, 8).map(c => col(c, LOW))];
const zero = [...seq(0, 8).map(c => col(c, TOP)), ...seq(3, 11).map(r => row(r, RIGHT)), ...seq(8, 0).map(c => col(c, LOW)), ...seq(11, 3).map(r => row(r, LEFT))]
  .map(s => s.filter(([r, c]) => !((r === 0 || r === 14) && (c === 0 || c === 8))));
const seven = [...seq(0, 8).map(c => col(c, TOP)), ...seq(3, 14).map(r => row(r, RIGHT))];
const snake = g => g.flatMap((s, k) => k % 2 ? [...s].reverse() : s);
const LOWER_FROM = 203; /* telefonda ikinci sıradaki "27" bu günden başlar */

let n = 0;
const cells = [];
for (const shape of [two, zero, two, seven]) {
  const box = document.createElement('div');
  box.className = 'digit';
  for (const [r, c] of snake(shape)) {
    const i = n++, b = document.createElement('button');
    b.type = 'button';
    b.dataset.i = i;
    b.style.gridArea = `${r + 1}/${c + 1}`;
    b.style.setProperty('--mc', LIGHT[days[i].m]);
    b.style.setProperty('--mk', DEEP[days[i].m]);
    cells[i] = b;
    box.append(b);
  }
  $('digits').append(box);
}
$('months').innerHTML = AY.map((a, m) => `<button type="button" data-m="${m}" aria-label="${a}" style="--mc:${LIGHT[m]}"><span class="abbr">${a.slice(0, 3)}</span><span class="full">${a}</span></button>`).join('');
for (const s of document.querySelectorAll('.score')) {
  const label = s.dataset.k === 'mental' ? 'Psikolojik sağlık' : 'Fiziksel sağlık';
  s.innerHTML = seq(1, 10).map(v => `<button type="button" data-v="${v}" aria-label="${label} ${v}">${v}</button>`).join('');
}

/* ---------- çizim ---------- */
let today = todayIndex(), sel = clamp(today, 0, LAST);

function effort(x) {
  const v = [x.mental, x.physical].filter(k => k);
  return v.length ? v.reduce((a, b) => a + b) / v.length / 10 : .1;
}
function drawCell(i) {
  const x = data[i], b = cells[i];
  b.className = 'c' + (x.done ? ' on' : filled(x) ? ' part' : '') + (i === today ? ' today' : '') + (i === sel ? ' sel' : '');
  b.style.setProperty('--e', effort(x));
  b.tabIndex = i === sel ? 0 : -1;
  b.setAttribute('aria-label', dayName(i) + (x.done ? ', işaretli' : filled(x) ? ', bilgi girildi, işaretlenmedi' : ''));
}
function drawStats() {
  let run = 0, best = 0, total = 0;
  for (const x of data) { if (x.done) { run++; total++; best = Math.max(best, run); } else run = 0; }
  let now = 0;
  if (today >= 0) {
    let i = Math.min(today, LAST);
    if (today <= LAST && !data[i].done) i--; /* bugün daha bitmedi, zincir dünden sayılır */
    while (i >= 0 && data[i].done) { now++; i--; }
  }
  $('stat').innerHTML =
    today < 0 ? (today === -1 ? '1 Ocak yarın' : `1 Ocak’a ${-today} gün kaldı`) :
    today > LAST ? '2027 tamamlandı' :
    now ? `${now} gündür <span class="wide">zincir </span>kopmadı` : 'Zinciri bugün başlat';
  $('sub').textContent = total ? `En uzun zincir ${best} gün, toplam ${total} gün` : 'Henüz işaretli gün yok';
}
const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5 8 15l8.5-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function drawDay(skip) {
  const x = data[sel], d = days[sel];
  $('app').style.setProperty('--m', LIGHT[d.m]);
  $('app').classList.toggle('lower', sel >= LOWER_FROM);
  $('cta-day').textContent = sel === today ? `Bugün, ${d.d} ${AY[d.m]}` : `${d.d} ${AY[d.m]} ${GUN[d.w]}`;
  $('day-name').innerHTML = `${d.d} ${AY[d.m]}<small>${GUN[d.w]}${sel === today ? ', bugün' : ''}</small>`;
  $('prev').disabled = sel === 0;
  $('next').disabled = sel === LAST;
  $('mark').innerHTML = x.done ? TICK + 'İşaretlendi' : 'Günü işaretle';
  $('mark').setAttribute('aria-pressed', !!x.done);
  for (const s of document.querySelectorAll('.score')) {
    const v = x[s.dataset.k] || 0;
    $(s.dataset.k + '-out').textContent = v ? `${v}/10` : '';
    for (const b of s.children) {
      b.classList.toggle('on', +b.dataset.v <= v);
      b.setAttribute('aria-pressed', +b.dataset.v === v);
    }
  }
  const has = x.screen !== undefined;
  const show = {pages: x.pages ?? '', hours: has ? Math.floor(x.screen / 60) : '', minutes: has ? x.screen % 60 : ''};
  for (const k in show) if ($(k) !== skip) $(k).value = show[k];
  for (const b of $('months').children) b.classList.toggle('cur', +b.dataset.m === d.m);
}
function drawAll() { for (let i = 0; i <= LAST; i++) drawCell(i); drawStats(); drawDay(); }

function pick(i) {
  if (i < 0 || i > LAST) return;
  const old = sel;
  sel = i;
  drawCell(old); drawCell(i); drawDay();
}
function change(skip) { save(); drawCell(sel); drawStats(); drawDay(skip); }

/* ---------- gün formu: telefonda alttan açılır, geri tuşu kapatır ---------- */
const desk = matchMedia('(min-width:860px) and (min-height:600px)');
const isOpen = () => $('app').classList.contains('open');
function setOpen(on) {
  $('app').classList.toggle('open', on);
  $('sheet').inert = !on && !desk.matches;
}
function openDay() {
  if (desk.matches || isOpen()) return;
  history.pushState({day: 1}, '');
  setOpen(true);
  $('sheet').scrollTop = 0;
  $('sheet').focus({preventScroll: true});
}
function closeDay() {
  if (!isOpen()) return;
  if (history.state?.day) history.back(); else setOpen(false);
  cells[sel].focus({preventScroll: true});
}
addEventListener('popstate', () => setOpen(false));
desk.addEventListener('change', () => setOpen(isOpen()));
if (history.state?.day) history.replaceState(null, '');
setOpen(false);

$('digits').addEventListener('click', e => {
  const b = e.target.closest('.c');
  if (!b) return;
  e.stopPropagation();
  pick(+b.dataset.i);
  openDay();
});
$('year').addEventListener('click', closeDay);
$('digits').addEventListener('keydown', e => {
  const step = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1}[e.key];
  if (!step) return;
  e.preventDefault();
  pick(sel + step);
  cells[sel].focus();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('backup').open) closeDay(); });
$('months').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const m = +b.dataset.m;
  pick(today >= 0 && today <= LAST && days[today].m === m ? today : days.findIndex(d => d.m === m));
});
$('cta').addEventListener('click', openDay);
$('close').addEventListener('click', closeDay);
$('prev').addEventListener('click', () => pick(sel - 1));
$('next').addEventListener('click', () => pick(sel + 1));
$('mark').addEventListener('click', () => {
  const x = data[sel];
  if (x.done) delete x.done; else x.done = true;
  change();
  if (x.done) cells[sel].classList.add('pop');
});
for (const s of document.querySelectorAll('.score')) s.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const x = data[sel], k = s.dataset.k, v = +b.dataset.v;
  if (x[k] === v) delete x[k]; else x[k] = v; /* aynı puana tekrar dokunmak siler */
  change();
});
const typed = (id, max) => $(id).value.trim() === '' ? null : clamp(Math.round(+$(id).value) || 0, 0, max);
for (const id of ['pages', 'hours', 'minutes']) {
  $(id).addEventListener('input', () => {
    const x = data[sel];
    if (id === 'pages') { const v = typed('pages', 9999); if (v === null) delete x.pages; else x.pages = v; }
    else {
      const h = typed('hours', 24), m = typed('minutes', 59);
      if (h === null && m === null) delete x.screen; else x.screen = Math.min(1440, (h || 0) * 60 + (m || 0));
    }
    save(); drawCell(sel); /* yazarken kutular değişmesin */
  });
  $(id).addEventListener('change', () => drawDay());
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
}

/* ---------- gün değişimi, başka sekme ---------- */
function tickDay() {
  const t = todayIndex();
  if (t === today) return;
  const old = today, follow = sel === clamp(old, 0, LAST) && !isOpen();
  today = t;
  if (cells[old]) drawCell(old);
  if (cells[t]) drawCell(t);
  drawStats();
  if (follow) pick(clamp(t, 0, LAST)); else drawDay();
}
setInterval(tickDay, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tickDay(); });
addEventListener('storage', e => { if (e.key === KEY) { data = load(); drawAll(); } });

/* ---------- yedek ---------- */
let incoming = null;
const count = list => list.filter(filled).length;
function backupView(confirming, msg = '') {
  $('backup-main').hidden = confirming;
  $('backup-confirm').hidden = !confirming;
  $('backup-msg').textContent = msg;
  const last = store.get(KEY_BACKUP);
  $('backup-last').textContent = last ? `Son yedek: ${last}` : 'Henüz yedek almadın.';
}
const dateText = d => `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`;
$('backup-open').addEventListener('click', () => { incoming = null; backupView(false); $('backup').showModal(); });
$('backup-close').addEventListener('click', () => $('backup').close());
$('backup-save').addEventListener('click', async () => {
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const file = new File([JSON.stringify({app: '2027', v: 1, days: packed()}, null, 1)], `2027-yedek-${stamp}.json`, {type: 'application/json'});
  try {
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({files: [file]})) await navigator.share({files: [file]});
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
  } catch (err) {
    if (err?.name !== 'AbortError') backupView(false, 'Yedek kaydedilemedi, tekrar dene.');
    return;
  }
  store.set(KEY_BACKUP, dateText(now));
  backupView(false, `${count(data)} günün yedeği hazırlandı.`);
});
$('backup-pick').addEventListener('click', () => $('backup-file').click());
$('backup-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let list = null;
  try { const j = JSON.parse(await file.text()); if (j?.app === '2027' && j.days) list = cleanAll(j.days); } catch { /* aşağıda bildirilir */ }
  if (!list) return backupView(false, 'Bu dosya bir 2027 yedeği değil. Adı “2027-yedek” ile başlayan dosyayı seç.');
  incoming = list;
  $('backup-question').textContent = count(data)
    ? `Yedekte ${count(list)} gün var. Bu cihazdaki ${count(data)} günün yerine geçecek.`
    : `Yedekte ${count(list)} gün var. Bu cihaza yüklenecek.`;
  backupView(true);
});
$('backup-no').addEventListener('click', () => { incoming = null; backupView(false); });
$('backup-yes').addEventListener('click', () => {
  if (!incoming) return;
  data = incoming; incoming = null;
  save(); drawAll();
  backupView(false, `${count(data)} gün geri yüklendi.`);
});

/* ---------- ana ekrana ekleme ---------- */
const installed = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/mac/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const phone = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
let installEvent = null;
const tip = on => { $('tip').hidden = !on; };
if (!installed && phone && !store.get(KEY_TIP)) {
  $('tip-text').textContent = ios
    ? 'Tarayıcının Paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun. Girişlerini hep ana ekrandaki 2027’den yap, tarayıcıda girdiklerin oraya taşınmaz.'
    : 'Tarayıcının menüsünü açıp “Ana ekrana ekle”ye dokun. 2027 kendi ikonuyla, uygulama gibi açılır.';
  tip(true);
}
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEvent = e;
  $('tip-text').textContent = '2027 kendi ikonuyla, uygulama gibi açılır ve internetsiz de çalışır.';
  $('tip-install').hidden = false;
});
$('tip-install').addEventListener('click', async () => {
  if (!installEvent) return;
  installEvent.prompt();
  const {outcome} = await installEvent.userChoice;
  installEvent = null;
  $('tip-install').hidden = true;
  if (outcome === 'accepted') { store.set(KEY_TIP, '1'); tip(false); }
});
$('tip-close').addEventListener('click', () => { store.set(KEY_TIP, '1'); tip(false); });
addEventListener('appinstalled', () => { store.set(KEY_TIP, '1'); tip(false); });

drawAll();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
