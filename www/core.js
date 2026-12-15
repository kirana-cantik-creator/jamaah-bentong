'use strict';
/* ===== Inti aplikasi: data, bantuan, formulir, PIN, router ===== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const tglId = s => {
  if (!s) return '';
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};
const tglPendek = s => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};
const randInt = n => { const u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] % n; };
const P = () => (window.Capacitor && window.Capacitor.Plugins) || {};
const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

/* nomor WA: 0856... -> 62856... */
const waNum = h => {
  let n = String(h || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
};
const NOMOR_SARAN = '6285604987866';

/* ---------- data ---------- */
const KEY = 'jb_data_v1';
const DEF = () => ({
  visi: 'Mewujudkan jamaah yang rukun, guyub, dan istiqomah dalam beribadah, serta mempererat tali silaturahmi antarwarga.\n\n(Contoh - silakan ubah lewat tombol ✏️)',
  misi: 'Mengadakan pembacaan Yasin dan Tahlil secara rutin\nMempererat silaturahmi dan kebersamaan warga\nMembantu sesama warga yang sedang tertimpa musibah\nMengelola arisan dan kas jamaah secara jujur dan transparan\n(Contoh - silakan ubah lewat tombol ✏️)',
  pengurus: [
    { id: uid() + 'a', jabatan: 'Ketua', nama: '(isi nama)' },
    { id: uid() + 'b', jabatan: 'Sekretaris', nama: '(isi nama)' },
    { id: uid() + 'c', jabatan: 'Bendahara', nama: '(isi nama)' }
  ],
  anggota: [],
  links: [{ id: uid() + 'l', label: 'Grup WhatsApp Jamaah', url: '' }],
  iuran: 0,
  putaran: 1,
  pemenang: [],
  kas: [],
  jadwal: [],
  pengumuman: [{ id: uid() + 'n', teks: 'Selamat datang di aplikasi Jamaah Yasin Tahlil & Arisan Dusun Bentong. Pengumuman dari pengurus akan tampil di sini.', sampai: '' }],
  almarhum: [],
  infoDesa: [],
  tuanRumah: [],
  tuanIdx: 0,
  satuKeluarga: false,
  santunan: [],
  sync: { mode: 'pengurus', asked: false, rev: 0, last: 0, repo: '', branch: '', askedNotif: false, opt: { hp: false, lahir: false, kas: true, iuran: true } },
  pinHash: null,
  set: { malamJumat: false, suara: true, big: false, font: 30, dark: false, ar: true, lat: true, id: true, hijriAdj: 0 }
});
let S = loadState();
function loadState() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    const d = DEF();
    if (j && typeof j === 'object') {
      Object.assign(d, j);
      d.set = Object.assign(DEF().set, j.set || {});
      d.sync = Object.assign(DEF().sync, j.sync || {});
      d.sync.opt = Object.assign(DEF().sync.opt, (j.sync || {}).opt || {});
    }
    return d;
  } catch (e) { return DEF(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Gagal menyimpan data (penyimpanan penuh?)'); }
}

/* ---------- foto (IndexedDB) ---------- */
const DB = {
  open() {
    return this._p || (this._p = new Promise((res, rej) => {
      const r = indexedDB.open('jb_foto', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('foto', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('foto', mode);
      const q = fn(t.objectStore('foto'));
      t.oncomplete = () => res(q && q.result);
      t.onerror = () => rej(t.error);
    });
  },
  all() { return this.tx('readonly', s => s.getAll()); },
  put(o) { return this.tx('readwrite', s => s.put(o)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); },
  clear() { return this.tx('readwrite', s => s.clear()); }
};

/* ---------- tampilan: toast, modal, formulir ---------- */
let toastT;
function toast(m) {
  const t = $('#toast');
  t.textContent = m; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}
function modal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.classList.add('on');
  m.onclick = e => { if (e.target === m) closeModal(); };
}
function closeModal() { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; }

function form(title, fields, onSave, opt = {}) {
  const h = fields.map(f => {
    const v = f.value ?? '';
    if (f.type === 'checkbox') return `<label class="chk"><input type="checkbox" name="${f.k}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    let inp;
    if (f.type === 'textarea') inp = `<textarea name="${f.k}" rows="${f.rows || 4}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
    else if (f.type === 'select') inp = `<select name="${f.k}">${f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
    else inp = `<input name="${f.k}" type="${f.type || 'text'}" value="${esc(v)}" placeholder="${esc(f.ph || '')}" ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.max ? `maxlength="${f.max}"` : ''} autocomplete="off">`;
    return `<label class="fld"><span>${esc(f.label)}</span>${inp}</label>`;
  }).join('');
  modal(`<h3>${esc(title)}</h3><form id="mf" novalidate>${h}<div class="row end"><button type="button" class="btn ghost" data-act="close">Batal</button><button class="btn">${esc(opt.saveLabel || 'Simpan')}</button></div></form>`);
  $('#mf').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target), o = {};
    fields.forEach(f => { o[f.k] = f.type === 'checkbox' ? fd.has(f.k) : String(fd.get(f.k) ?? '').trim(); });
    for (const f of fields) if (f.req && !o[f.k]) { toast(f.label + ' wajib diisi'); return; }
    const r = await onSave(o);
    if (r !== false) closeModal();
  };
}
function confirmBox(msg, onYes, label = 'Ya, lanjutkan') {
  modal(`<h3>Konfirmasi</h3><p class="pre">${esc(msg)}</p><div class="row end"><button class="btn ghost" data-act="close">Batal</button><button class="btn warn" id="cy">${esc(label)}</button></div>`);
  $('#cy').onclick = () => { closeModal(); onYes(); };
}
function openExt(url) {
  const B = P().Browser;
  if (isNative() && B) { B.open({ url }); return; }
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
const fixUrl = u => { u = String(u || '').trim(); if (!u) return ''; return /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u; };

/* ---------- PIN pengurus ---------- */
let unlocked = false;
async function hashPin(pin) {
  const s = 'jb-bentong|' + pin;
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
    return 'x' + h;
  }
}
const roMode = () => S.sync.mode === 'anggota';
const canEdit = () => !roMode() && (!S.pinHash || unlocked);
/* jalankan aksi pengubah data; minta PIN bila perlu */
function guard(fn) {
  if (roMode()) { toast('Mode Anggota: hanya pengurus yang bisa mengubah data'); return; }
  if (canEdit()) return fn();
  form('Mode Pengurus', [{ k: 'pin', label: 'Masukkan PIN pengurus', type: 'password', inputmode: 'numeric', req: 1, max: 6 }], async o => {
    if (await hashPin(o.pin) === S.pinHash) {
      closeModal(); unlocked = true; toast('Mode pengurus aktif'); updateLock(); fn(); return false;
    }
    toast('PIN salah'); return false;
  }, { saveLabel: 'Buka' });
}
function updateLock() {
  const l = $('#lock');
  l.hidden = !(S.pinHash || roMode());
  l.textContent = roMode() ? '👁' : (unlocked ? '🔓' : '🔒');
}

/* ---------- tema & pengaturan tampilan ---------- */
function applyTheme() {
  document.documentElement.dataset.theme = S.set.dark ? 'dark' : 'light';
  document.documentElement.style.setProperty('--fs', S.set.font + 'px');
  const v = $('#view');
  v.classList.toggle('no-ar', !S.set.ar);
  v.classList.toggle('no-lat', !S.set.lat);
  v.classList.toggle('no-id', !S.set.id);
  document.documentElement.style.fontSize = S.set.big ? '21px' : '';
  document.body.classList.toggle('ro', roMode());
  const mt = document.querySelector('meta[name=theme-color]');
  if (mt) mt.content = '#0f5132';
}

/* ---------- teks berjalan (pengumuman) ---------- */
function renderTicker() {
  const t = $('#ticker'), today = ymd(new Date());
  const l = (S.pengumuman || []).filter(p => !p.sampai || p.sampai >= today).map(p => String(p.teks).replace(/\s+/g, ' ').trim()).filter(Boolean);
  (S.infoDesa || []).filter(x => x.penting && (!x.sampai || x.sampai >= today)).forEach(x => l.push('🏛️ Info Desa: ' + String(x.judul).replace(/\s+/g, ' ').trim()));
  if (!l.length) { t.hidden = true; t.dataset.k = ''; return; }
  t.hidden = false;
  const txt = l.join('   ✦   ');
  if (t.dataset.k === txt) return;
  t.dataset.k = txt;
  const dur = Math.max(14, Math.round(txt.length * 0.24));
  t.innerHTML = `<span class="tk-ico">📢</span><div class="tk-win"><div class="tk-run" style="animation-duration:${dur}s"><span>${esc(txt)}</span><span>${esc(txt)}</span></div></div>`;
}

/* ---------- audio murottal (internet) ---------- */
const AU = { a: null, mulai: 0 };
function stopAudio() {
  if (AU.a) { AU.a.onended = null; AU.a.onerror = null; AU.a.pause(); AU.a = null; }
  $$('.v.playing').forEach(e => e.classList.remove('playing'));
  const b = $('#abtn'); if (b) { b.textContent = '▶ Putar murottal'; b.dataset.on = ''; }
}
function playAt(i) {
  const el = $(`.v[data-i="${i}"]`);
  if (!el) { stopAudio(); return; }
  if (!AU.a) AU.a = new Audio();
  $$('.v.playing').forEach(e => e.classList.remove('playing'));
  el.classList.add('playing');
  el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  AU.a.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${AU.mulai + i}.mp3`;
  AU.a.onended = () => playAt(i + 1);
  AU.a.onerror = () => { toast('Audio gagal dimuat. Pastikan internet aktif.'); stopAudio(); };
  AU.a.play().catch(() => { });
  const b = $('#abtn'); if (b) { b.textContent = '⏹ Berhenti'; b.dataset.on = '1'; }
}

/* ---------- router ---------- */
const pages = {};   // diisi di pages.js
const acts = {};    // aksi klik  (data-act)
const chg = {};     // aksi change (data-chg)
let lastHash = null, afterFn = null;

function render() {
  stopAudio();
  const h = location.hash || '#/beranda';
  const [tab, ...rest] = h.slice(2).split('/');
  const pg = (pages[tab] || pages.beranda)(rest.map(decodeURIComponent));
  const keep = h === lastHash ? window.scrollY : 0;
  lastHash = h;
  $('#title').textContent = pg.t;
  const b = $('#back'); b.hidden = !pg.back; if (pg.back) b.href = pg.back;
  $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === (pages[tab] ? tab : 'beranda')));
  $('#view').innerHTML = pg.html;
  applyTheme(); updateLock(); renderTicker();
  const th = $('#top').offsetHeight, tk = $('#ticker');
  document.documentElement.style.setProperty('--th', th + 'px');
  document.documentElement.style.setProperty('--hh', (th + (tk.hidden ? 0 : tk.offsetHeight)) + 'px');
  window.scrollTo(0, keep);
  afterFn = pg.after || null;
  if (afterFn) afterFn();
}
const nav = h => { location.hash = '#/' + h; };

document.addEventListener('click', e => {
  const ext = e.target.closest('a[target=_blank]');
  if (ext && isNative() && P().Browser) { e.preventDefault(); P().Browser.open({ url: ext.href }); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const f = acts[el.dataset.act];
  if (f) { e.preventDefault(); f(el.dataset, el, e); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-chg]');
  if (el && chg[el.dataset.chg]) chg[el.dataset.chg](el.dataset, el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-inp]');
  if (el && chg[el.dataset.inp]) chg[el.dataset.inp](el.dataset, el, e);
});
window.addEventListener('hashchange', () => { closeModal(); render(); });
acts.close = () => closeModal();
acts.lock = () => { if (roMode()) { nav('lainnya/sinkron'); return; } unlocked = false; toast('Mode pengurus dikunci'); updateLock(); render(); };
