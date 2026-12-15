'use strict';
/* ===== Halaman-halaman aplikasi ===== */

const members = () => [...S.anggota].sort((a, b) => a.no - b.no);
const nextJadwal = () => {
  const t = ymd(new Date());
  return [...S.jadwal].filter(j => j.tgl >= t).sort((a, b) => (a.tgl + a.jam).localeCompare(b.tgl + b.jam))[0];
};
function hijri(d) {
  try {
    const x = new Date(d.getTime() + (S.set.hijriAdj || 0) * 864e5);
    return new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(x);
  } catch (e) { return ''; }
}
function infoJumat(d) {
  const w = d.getDay(), h = d.getHours();
  if (w === 4 && h >= 18) return 'Malam ini malam Jumat 🌙';
  if (w === 4) return 'Nanti malam: malam Jumat';
  if (w === 5 && h < 18) return 'Hari ini hari Jumat 🕌';
  return '';
}
const ico = (e, t, s, href) => `<a class="mi" href="${href}"><i>${e}</i><span><b>${t}</b><small>${s}</small></span></a>`;

/* ================= TOMBOL CEPAT & SHOLAT ================= */
function quickHTML() {
  const ix = p => DATA.tahlil.findIndex(b => b.judul.startsWith(p));
  const q = [['Yasin', '#/baca/yasin'], ['Tahlil', '#/baca/tahlil'], ['Al-Fatihah', '#/baca/b/' + ix('Surat Al-Fatihah')], ['Al-Ikhlas', '#/baca/b/' + ix('Surat Al-Ikhlas')],
    ['Al-Falaq', '#/baca/b/' + ix('Surat Al-Falaq')], ['An-Nas', '#/baca/b/' + ix('Surat An-Nas')], ['Ayat Kursi', '#/baca/b/' + ix('Ayat Kursi')], ['Doa harian', '#/baca/doa']];
  return `<div class="quick">${q.map(x => `<a href="${x[1]}">${x[0]}</a>`).join('')}</div>`;
}
const SHOLAT5 = [['subuh', 'Subuh'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
function sholatNext(now) {
  const t = SHOLAT.hitung(now), cur = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  let n = SHOLAT5.find(x => t[x[0]] > cur), jam, besok = false;
  if (n) jam = t[n[0]]; else { const b = new Date(now); b.setDate(b.getDate() + 1); n = SHOLAT5[0]; jam = SHOLAT.hitung(b).subuh + 24; besok = true; }
  const menit = Math.max(0, Math.round((jam - cur) * 60));
  return { nama: n[1], jam: jam % 24, besok, menit };
}
const lagi = m => (m >= 60 ? Math.floor(m / 60) + ' jam ' : '') + (m % 60) + ' menit lagi';
function sholatCard() {
  try {
    const x = sholatNext(new Date());
    return `<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/lainnya/sholat"><div class="row sb"><span><b>🕌 ${x.nama}</b> ${SHOLAT.hhmm(x.jam)}${x.besok ? ' (besok)' : ''}</span><span class="muted">${lagi(x.menit)}</span></div></a>`;
  } catch (e) { return ''; }
}

/* ================= BERANDA ================= */
const nextAnn = tgl => {
  const now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = tgl.split('-').map(Number);
  let n = new Date(t0.getFullYear(), m - 1, d); if (n < t0) n = new Date(t0.getFullYear() + 1, m - 1, d);
  return { sel: Math.round((n - t0) / 864e5), n: n.getFullYear() - y };
};
const hariLagi = x => x === 0 ? 'hari ini 🎉' : x === 1 ? 'besok' : x + ' hari lagi';
function ultahHTML() {
  const u = S.anggota.filter(a => a.lahir).map(a => ({ a, ...nextAnn(a.lahir) })).filter(x => x.sel <= 30).sort((x, y) => x.sel - y.sel);
  const w = S.almarhum.filter(a => a.wafat).map(a => ({ a, ...nextAnn(a.wafat) })).filter(x => x.sel <= 30 && x.n > 0).sort((x, y) => x.sel - y.sel);
  if (!u.length && !w.length) return '';
  const wa = x => { const n = waNum(x.a.hp); return n ? `<a class="ib" style="display:flex;align-items:center;justify-content:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent('Selamat ulang tahun ' + x.a.nama + ', semoga panjang umur, sehat, dan berkah. Aamiin 🤲')}" title="Kirim ucapan">💬</a>` : ''; };
  return `<div class="card"><h2>🎂 Dalam 30 hari ke depan</h2><div class="list">
${u.map(x => `<div class="it"><div class="grow"><b>${esc(x.a.nama)}</b><small>Ulang tahun${x.n > 0 && x.n < 120 ? ' ke-' + x.n : ''} · ${hariLagi(x.sel)}</small></div>${wa(x)}</div>`).join('')}
${w.map(x => `<div class="it"><div class="grow"><b>${esc(x.a.nama)}</b><small>🕊️ Peringatan wafat ke-${x.n} (tahun Masehi) · ${hariLagi(x.sel)}</small></div></div>`).join('')}</div></div>`;
}
const apkCard = () => {
  const repo = (window.JB_CONFIG && JB_CONFIG.REPO || '').trim();
  if (isNative() || !repo) return '';
  try { if (localStorage.getItem('jb_noapk') === '1') return ''; } catch (e) { }
  if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return '';
  return `<div class="card"><h2>📲 Pasang aplikasi di HP</h2>
<p class="muted" style="margin:0 0 10px">Lebih praktis: ada pengingat jadwal dan malam Jumat, dan bisa dibuka tanpa browser.</p>
<button class="btn" style="display:block;width:100%" data-act="apk-unduh">⬇️ Unduh aplikasi (APK Android)</button>
<p class="muted" style="margin:10px 0 0;font-size:.9em">Setelah terunduh, buka file itu (dari notifikasi atau folder Download) lalu pilih Pasang. Kalau diminta izin, aktifkan Izinkan dari sumber ini.</p>
<p class="muted" style="margin:8px 0 0;font-size:.9em">Unduhan tidak mulai? <a href="https://github.com/${esc(repo)}/releases/latest" target="_blank" rel="noopener">Buka halaman rilis</a>.</p>
<p class="muted" style="margin:8px 0 0;font-size:.9em">Tanpa unduh: di Chrome ketuk ⋮ lalu <b>Tambahkan ke layar utama</b>.</p>
<div class="row" style="margin-top:8px"><button class="btn ghost" data-act="apk-tutup">Sembunyikan</button></div></div>`;
};
acts['apk-unduh'] = async () => {
  const repo = (window.JB_CONFIG && JB_CONFIG.REPO || '').trim(); if (!repo) return;
  toast('Menyiapkan unduhan…');
  try {
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(), a = (j.assets || []).find(x => /\.apk$/i.test(x.name));
    if (!a) throw new Error('tanpa apk');
    toast('Mengunduh ' + a.name);
    location.href = a.browser_download_url;
  } catch (e) { toast('Gagal menyiapkan unduhan, membuka halaman rilis'); setTimeout(() => window.open(`https://github.com/${repo}/releases/latest`, '_blank'), 900); }
};
acts['apk-tutup'] = () => { try { localStorage.setItem('jb_noapk', '1'); } catch (e) { } render(); };
pages.beranda = () => {
  const now = new Date(), nx = nextJadwal(), jm = infoJumat(now), hj = hijri(now);
  const misi = S.misi.split('\n').map(x => x.trim()).filter(Boolean);
  return {
    t: 'Beranda',
    html: `
<img class="logo" src="logo.jpg" alt="Jamaah Yasin Tahlil dan Arisan, Dusun Bentong, Desa Semanding">
<p class="muted center" style="margin:-4px 0 12px">Kec. Kauman, Ponorogo</p>
${syncCard()}
${infoDesaCard()}
${apkCard()}
${quickHTML()}
${sholatCard()}
<div class="card tgl"><b>${esc(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</b>
${hj ? `<br><span>${esc(hj)} H</span>` : ''}${jm ? `<br><span class="badge">${jm}</span>` : ''}</div>
${nx ? `<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/lainnya/jadwal/${nx.id}"><h2>📅 Kumpulan berikutnya</h2>
<b>${esc(tglId(nx.tgl))}</b><br>Jam ${esc(nx.jam)}${nx.tempat ? ' · ' + esc(nx.tempat) : ''}${tugasTeks(nx) ? '<br><small class="muted">' + esc(tugasTeks(nx)).replace(/\n/g, '<br>') + '</small>' : ''}</a>`
      : `<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/lainnya/jadwal"><h2>📅 Jadwal kumpulan</h2><span class="muted">Belum ada jadwal. Ketuk untuk menambah.</span></a>`}
${ultahHTML()}
<div class="card"><div class="ch"><h2>Visi</h2><button class="ib" data-act="edit-visi">✏️</button></div><p class="pre">${esc(S.visi)}</p></div>
<div class="card"><div class="ch"><h2>Misi</h2><button class="ib" data-act="edit-misi">✏️</button></div>
<ol style="margin:.3rem 0;padding-left:1.3rem">${misi.map(m => `<li>${esc(m)}</li>`).join('')}</ol></div>
<div class="card"><div class="ch"><h2>Pengurus</h2><button class="ib" data-act="add-pengurus">＋</button></div><div class="list">
${S.pengurus.map(p => `<div class="it"><div class="grow"><small>${esc(p.jabatan)}</small><b>${esc(p.nama)}</b></div>
<button class="ib" data-act="edit-pengurus" data-id="${p.id}">✏️</button><button class="ib" data-act="del-pengurus" data-id="${p.id}">🗑</button></div>`).join('') || '<p class="muted">Belum ada pengurus.</p>'}
</div></div>
${S.anggota.length ? '' : '<div class="card center"><p>Selamat datang! Mulai dengan menambahkan anggota di tab <b>Anggota</b>.</p></div>'}`
  };
};
acts['edit-visi'] = () => guard(() => form('Ubah Visi', [{ k: 'v', label: 'Visi', type: 'textarea', rows: 8, value: S.visi }], o => { S.visi = o.v; save(); render(); }));
acts['edit-misi'] = () => guard(() => form('Ubah Misi', [{ k: 'v', label: 'Misi (satu poin per baris)', type: 'textarea', rows: 9, value: S.misi }], o => { S.misi = o.v; save(); render(); }));
const formPengurus = (p, onSave) => form(p ? 'Ubah Pengurus' : 'Tambah Pengurus', [
  { k: 'jabatan', label: 'Jabatan', value: p?.jabatan, req: 1, ph: 'mis. Ketua' },
  { k: 'nama', label: 'Nama', value: p?.nama, req: 1 }], onSave);
acts['add-pengurus'] = () => guard(() => formPengurus(null, o => { S.pengurus.push({ id: uid(), ...o }); save(); render(); }));
acts['edit-pengurus'] = d => guard(() => { const p = S.pengurus.find(x => x.id === d.id); if (p) formPengurus(p, o => { Object.assign(p, o); save(); render(); }); });
acts['del-pengurus'] = d => guard(() => confirmBox('Hapus pengurus ini?', () => { S.pengurus = S.pengurus.filter(x => x.id !== d.id); save(); render(); }, 'Hapus'));

/* ================= ANGGOTA ================= */
pages.anggota = () => {
  const m = members();
  return {
    t: `Anggota (${m.length})`,
    html: `<div class="row" style="margin-bottom:10px;flex-wrap:nowrap"><input class="search grow" style="margin:0" placeholder="Cari nama / nomor…" data-inp="cari"><button class="btn" data-act="add-anggota">＋ Tambah</button></div>
<div class="row" style="margin:-2px 0 10px"><button class="btn ghost grow" data-act="add-banyak">📝 Tulis banyak nama sekaligus</button></div>
<div class="card list" id="alist">${m.length ? m.map(a => `<div class="it" data-s="${esc((a.no + ' ' + a.nama).toLowerCase())}"><div class="no">${a.no}</div>
<div class="grow"><b>${esc(a.nama)}</b>${a.hp ? `<small>📱 ${esc(a.hp)}</small>` : ''}${a.alamat ? `<small>🏠 ${esc(a.alamat)}</small>` : ''}${a.keluarga ? `<small>👪 ${esc(a.keluarga)}</small>` : ''}${a.lahir ? `<small>🎂 ${esc(tglPendek(a.lahir))}</small>` : ''}</div>
<button class="ib" data-act="edit-anggota" data-id="${a.id}">✏️</button><button class="ib" data-act="del-anggota" data-id="${a.id}">🗑</button></div>`).join('')
      : '<p class="muted center">Belum ada anggota. Tekan “Tambah”.</p>'}</div>
<p class="muted center">Nomor urut dipakai pada roulette arisan.</p>`
  };
};
chg.cari = (d, el) => { const q = el.value.trim().toLowerCase(); $$('#alist .it').forEach(r => { r.hidden = !(r.dataset.s || '').includes(q); }); };
function formAnggota(a, onSave) {
  const nx = Math.max(0, ...S.anggota.map(x => x.no)) + 1;
  form(a ? 'Ubah Anggota' : 'Tambah Anggota', [
    { k: 'nama', label: 'Nama', value: a?.nama, req: 1 },
    { k: 'no', label: 'Nomor urut', type: 'number', inputmode: 'numeric', value: a ? a.no : nx, req: 1 },
    { k: 'hp', label: 'No. HP / WhatsApp (boleh kosong)', type: 'tel', value: a?.hp },
    { k: 'alamat', label: 'Alamat / RT (boleh kosong)', value: a?.alamat },
    { k: 'keluarga', label: 'Nama keluarga / kepala keluarga (boleh kosong)', value: a?.keluarga, ph: 'mis. Keluarga Bpk. Slamet' },
    { k: 'lahir', label: 'Tanggal lahir (boleh kosong, untuk pengingat ulang tahun)', type: 'date', value: a?.lahir }], o => {
    const no = parseInt(o.no, 10);
    if (!(no > 0)) { toast('Nomor urut harus angka lebih dari 0'); return false; }
    if (S.anggota.some(x => x.no === no && x.id !== a?.id)) { toast('Nomor ' + no + ' sudah dipakai anggota lain'); return false; }
    return onSave({ ...o, no });
  });
}
acts['add-anggota'] = () => guard(() => formAnggota(null, o => { S.anggota.push({ id: uid(), ...o }); save(); render(); }));
acts['add-banyak'] = () => guard(() => form('Tulis banyak nama', [
  { k: 'n', label: 'Satu nama per baris. Nomor urut otomatis dilanjutkan.', type: 'textarea', rows: 10, ph: 'Bpk. Slamet\nIbu Siti\nBpk. Joko' }], o => {
  const names = o.n.split('\n').map(x => x.trim()).filter(Boolean);
  if (!names.length) { toast('Tulis minimal satu nama'); return false; }
  let no = Math.max(0, ...S.anggota.map(x => x.no));
  names.forEach(nm => S.anggota.push({ id: uid(), no: ++no, nama: nm, hp: '', alamat: '' }));
  save(); toast(names.length + ' anggota ditambahkan'); render();
}, { saveLabel: 'Tambahkan' }));
acts['edit-anggota'] = d => guard(() => { const a = S.anggota.find(x => x.id === d.id); if (a) formAnggota(a, o => { Object.assign(a, o); save(); render(); }); });
acts['del-anggota'] = d => guard(() => {
  const a = S.anggota.find(x => x.id === d.id); if (!a) return;
  confirmBox(`Hapus anggota "${a.nama}"?\nRiwayat pemenang arisan tetap tersimpan.`, () => { S.anggota = S.anggota.filter(x => x.id !== d.id); save(); render(); }, 'Hapus');
});

/* ================= BACA ================= */
const BSM = ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Bismillahir rahmanir rahim', 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.'];
function readerBar(extra = '') {
  const c = (k, l) => `<button class="chip ${S.set[k] ? 'on' : ''}" data-act="show" data-k="${k}">${l}</button>`;
  return `<div class="rbar"><div class="chips">${c('ar', 'Arab')}${c('lat', 'Latin')}${c('id', 'Terjemah')}</div>
<div class="tools"><button class="ib" data-act="font" data-d="-2">A−</button><button class="ib" data-act="font" data-d="2">A+</button><button class="ib" data-act="dark">🌙</button></div></div>${extra}`;
}
const verseHTML = (t, o = {}) => `<div class="v" ${o.i != null ? `data-i="${o.i}"` : ''}>
${o.i != null ? `<button class="vn" data-act="play" data-i="${o.i}" title="Putar dari ayat ini">▶ ${o.i + 1}</button>` : (o.ref ? `<span class="muted">${esc(o.ref)}</span>` : '')}
<div class="ar">${esc(t[0])}</div><div class="lat">${esc(t[1])}</div><div class="id">${esc(t[2])}</div></div>`;

function readerSurat(n) {
  const s = DATA.surat[n];
  if (!s) return pages.baca([]);
  AU.mulai = s.mulai;
  return {
    t: 'Surat ' + s.nama, back: '#/baca',
    html: readerBar(`<div class="row sb" style="margin-bottom:10px"><span class="muted">${esc(s.arab)} · ${esc(s.arti)} · ${s.ayat.length} ayat</span>
<button class="btn ghost" id="abtn" data-act="audio">▶ Putar murottal</button></div><p class="muted" style="margin-top:-4px">Murottal butuh internet. Ketuk nomor ayat untuk memutar mulai dari ayat itu.</p>`)
      + `<div class="bsm"><div class="ar">${BSM[0]}</div><div class="lat">${BSM[1]}</div><div class="id">${BSM[2]}</div></div>`
      + s.ayat.map((t, i) => verseHTML(t, { i })).join('')
  };
}
function almarhumBlock() {
  if (!S.almarhum.length) return '';
  const l = [...S.almarhum].sort((a, b) => a.nama.localeCompare(b.nama));
  return `<div class="sec">Daftar yang didoakan<small>${l.length} nama · ubah di Lainnya › Daftar Almarhum</small></div><div class="card"><div class="pills">${l.map(x => `<span class="pill">${esc(x.nama)}</span>`).join('')}</div></div>`;
}
function readerBagian(i) {
  const b = DATA.tahlil[i]; if (!b) return pages.baca([]);
  return { t: b.judul, back: '#/baca', html: readerBar() + (b.catatan ? `<p class="muted">${esc(b.catatan)}</p>` : '') + b.items.map(it => verseHTML(it.t, { ref: it.ref })).join('') };
}
function readerDoa() {
  return {
    t: 'Doa-doa Harian', back: '#/baca', html: readerBar() + '<p class="muted">Mohon dikoreksi ustaz setempat bila ada yang kurang tepat.</p>'
      + DOA.map(d => `<div class="sec">${esc(d[0])}${d[1] ? `<small>${esc(d[1])}</small>` : ''}</div>` + verseHTML([d[2], d[3], d[4]], {})).join('')
  };
}
function readerTahlil() {
  return {
    t: 'Bacaan Tahlil', back: '#/baca',
    html: readerBar() + almarhumBlock() + `<p class="muted">Urutan bacaan mengikuti kebiasaan umum. Silakan sesuaikan dengan kebiasaan jamaah / arahan ustaz.</p>`
      + DATA.tahlil.map(b => `<div class="sec">${esc(b.judul)}${b.catatan ? `<small>${esc(b.catatan)}</small>` : ''}</div>` + b.items.map(it => verseHTML(it.t, { ref: it.ref })).join('')).join('')
  };
}
pages.baca = ([sub, arg]) => {
  if (sub === 'yasin') return readerSurat(36);
  if (sub === 'tahlil') return readerTahlil();
  if (sub === 'doa') return readerDoa();
  if (sub === 'b') return readerBagian(+arg);
  if (sub === 's') return readerSurat(+arg);
  return {
    t: 'Baca', html: `<div class="menu">${ico('📖', 'Surat Yasin', 'Arab · Latin · Terjemah · 83 ayat', '#/baca/yasin')}
${ico('🤲', 'Bacaan Tahlil', 'Lengkap dengan terjemah', '#/baca/tahlil')}
${ico('🌿', 'Doa-doa Harian', 'Makan, tidur, bepergian, dan lainnya', '#/baca/doa')}</div>
<h2 style="margin:14px 4px 8px">Surat &amp; doa lainnya</h2><div class="menu">
${ico('📜', 'Surat Al-Waqiah', '96 ayat', '#/baca/s/56')}${ico('📜', 'Surat Al-Mulk', '30 ayat', '#/baca/s/67')}${ico('📜', 'Surat Ar-Rahman', '78 ayat', '#/baca/s/55')}</div>
<p class="muted center">Teks Al-Qur'an dari paket terbuka quran-json (terjemah Kemenag RI). Mohon dikoreksi oleh ustaz setempat sebelum disebarkan.</p>`
  };
};
acts.show = (d, el) => {
  const k = d.k, others = ['ar', 'lat', 'id'].filter(x => x !== k);
  if (S.set[k] && !others.some(x => S.set[x])) { toast('Minimal satu tampilan harus aktif'); return; }
  S.set[k] = !S.set[k]; save(); el.classList.toggle('on', S.set[k]); applyTheme();
};
acts.font = d => { S.set.font = Math.max(20, Math.min(60, S.set.font + (+d.d))); save(); applyTheme(); };
acts.dark = () => { S.set.dark = !S.set.dark; save(); applyTheme(); };
acts.audio = () => { if (AU.a) stopAudio(); else playAt(0); };
acts.play = d => playAt(+d.i);

/* ================= ARISAN ================= */
const eligible = () => {
  const won = new Set(S.pemenang.filter(w => w.putaran === S.putaran).map(w => w.mid));
  const fam = new Set(S.anggota.filter(m => won.has(m.id) && m.keluarga).map(m => m.keluarga.toLowerCase()));
  return members().filter(m => !won.has(m.id) && !(S.satuKeluarga && m.keluarga && fam.has(m.keluarga.toLowerCase())));
};
const wheel = { ang: 0, spinning: false, pending: null };
const lafal = n => String(n || '').replace(/\bBpk\.?/gi, 'Bapak').replace(/\bSdr\.?/gi, 'Saudara').replace(/\bHj\.?/g, 'Hajjah').replace(/\bH\.(?=\s)/g, 'Haji').replace(/\bAlm\.?/gi, 'Almarhum').replace(/\s+/g, ' ').trim();
async function ucap(teks) {
  if (!S.set.suara) return;
  const T = P().TextToSpeech;
  try {
    if (isNative() && T) { try { await T.stop(); } catch (e) { } await T.speak({ text: teks, lang: 'id-ID', rate: 0.9, pitch: 1.0, volume: 1.0, category: 'ambient' }); return; }
  } catch (e) { /* lanjut ke suara bawaan WebView */ }
  try { const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { }
}
const ucapMenang = m => ucap(`Alhamdulillah. Pemenang arisan, nomor ${m.no}, ${lafal(m.nama)}. Selamat ya, ${lafal(m.nama)}.`);
acts['ucap-menang'] = () => { const m = wheel.pending; if (m) { S.set.suara ? ucapMenang(m) : toast('Suara dimatikan di Lainnya › Tentang'); } };
const hasilHTML = () => wheel.pending ? `<div class="hasil"><div class="muted">Pemenang arisan</div><div class="big">${wheel.pending.no}</div>
<h2>${esc(wheel.pending.nama)}</h2><div class="row" style="justify-content:center;margin-top:8px">
<button class="btn" data-act="simpan-menang">✔ Simpan pemenang</button><button class="btn ghost" data-act="ucap-menang">🔊 Ucapkan</button><button class="btn ghost" data-act="bagi-menang">📤 Bagikan WA</button><button class="btn ghost" data-act="batal-menang">Putar ulang</button></div></div>` : '';

function drawWheel() {
  const cv = $('#wheel'); if (!cv) return;
  const el = eligible(), n = el.length, size = cv.clientWidth || 300, dpr = window.devicePixelRatio || 1;
  cv.width = cv.height = Math.round(size * dpr);
  const g = cv.getContext('2d'); if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size);
  const c = size / 2, r = c - 5, seg = 2 * Math.PI / Math.max(n, 1);
  const bg = ['#0f5132', '#d4a72c', '#2f8f6b'], fg = ['#fff', '#222', '#fff'];
  for (let i = 0; i < n; i++) {
    const a0 = wheel.ang - Math.PI / 2 + i * seg, a1 = a0 + seg, ci = (n % 2 === 1 && i === n - 1) ? 2 : i % 2;
    g.beginPath(); g.moveTo(c, c); g.arc(c, c, r, a0, a1); g.closePath();
    g.fillStyle = bg[ci]; g.fill(); g.lineWidth = 1; g.strokeStyle = '#fff8'; g.stroke();
    const mid = a0 + seg / 2, rr = r * 0.76, fs = Math.max(9, Math.min(30, rr * seg * 0.55));
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${fs}px sans-serif`; g.fillStyle = fg[ci];
    g.fillText(String(el[i].no), c + rr * Math.cos(mid), c + rr * Math.sin(mid));
  }
  g.beginPath(); g.arc(c, c, r, 0, 2 * Math.PI); g.lineWidth = 5; g.strokeStyle = '#c9a227'; g.stroke();
  g.beginPath(); g.arc(c, c, Math.max(18, r * 0.13), 0, 2 * Math.PI); g.fillStyle = '#fffdf7'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#c9a227'; g.stroke();
}
window.addEventListener('resize', () => drawWheel());

acts.spin = () => {
  if (wheel.spinning) return;
  const el = eligible(); if (!el.length) return;
  wheel.pending = null; const h = $('#hasil'); if (h) h.innerHTML = '';
  const i = randInt(el.length), seg = 2 * Math.PI / el.length, T = 2 * Math.PI;
  const t = (((-(i + 0.5) * seg) % T) + T) % T;
  const a0 = wheel.ang, base = Math.ceil((a0 - t) / T) * T + t, a1 = base + T * (5 + randInt(3));
  const dur = 5500, t0 = performance.now(), btn = $('#spin');
  wheel.spinning = true; if (btn) btn.disabled = true;
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    wheel.ang = a0 + (a1 - a0) * e; drawWheel();
    if (p < 1) { requestAnimationFrame(step); return; }
    wheel.spinning = false; wheel.ang = a1 % T; wheel.pending = el[i]; drawWheel();
    const b = $('#spin'); if (b) b.disabled = false;
    const hh = $('#hasil'); if (hh) hh.innerHTML = hasilHTML();
    ucapMenang(el[i]);
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { }
  };
  requestAnimationFrame(step);
};
acts['batal-menang'] = () => { wheel.pending = null; const h = $('#hasil'); if (h) h.innerHTML = ''; };
const menangTeks = w => `🎉 *Hasil undian arisan*\nJamaah Yasin Tahlil & Arisan Dusun Bentong\n\n📅 ${tglId(w.tgl)}\n🏆 Pemenang: *No. ${w.no} - ${w.nama}*${w.terima ? `\n💰 Uang arisan: ${rp(w.terima)}` : ''}\n(Putaran ke-${w.putaran})\n\nSelamat 🤲`;
acts['bagi-menang'] = () => { const m = wheel.pending; if (m) openExt('https://wa.me/?text=' + encodeURIComponent(menangTeks({ tgl: ymd(new Date()), no: m.no, nama: m.nama, putaran: S.putaran, terima: 0 }))); };
acts['bagi-riwayat'] = d => { const w = S.pemenang.find(x => x.id === d.id); if (w) openExt('https://wa.me/?text=' + encodeURIComponent(menangTeks(w))); };
acts['simpan-menang'] = () => guard(() => {
  const m = wheel.pending; if (!m) return;
  const j = curJ();
  form('Simpan pemenang', [{ k: 'terima', label: `Uang arisan yang diterima No. ${m.no} ${m.nama} (Rp, boleh kosong)`, type: 'number', inputmode: 'numeric', value: j ? (terkumpul(j) || '') : '' }], o => {
    S.pemenang.push({ id: uid(), putaran: S.putaran, mid: m.id, no: m.no, nama: m.nama, tgl: ymd(new Date()), terima: parseInt(o.terima, 10) || 0, serah: false });
    save(); wheel.pending = null; toast(`Tersimpan: No. ${m.no} ${m.nama}`); render();
  }, { saveLabel: 'Simpan pemenang' });
});
acts['putaran-baru'] = () => guard(() => confirmBox(`Mulai putaran ke-${S.putaran + 1}? Semua anggota bisa diundi lagi. Riwayat putaran lama tetap tersimpan.`, () => { S.putaran++; save(); wheel.ang = 0; render(); }, 'Mulai putaran baru'));

function proyeksiHTML() {
  const all = members(), el = eligible(); if (!all.length) return '';
  const slot = S.satuKeluarga ? new Set(el.map(m => m.keluarga ? 'k:' + m.keluarga.toLowerCase() : m.id)).size : el.length;
  const sudah = S.pemenang.filter(w => w.putaran === S.putaran).length;
  if (!slot) return `<div class="card center"><b>✅ Putaran ke-${S.putaran} selesai</b></div>`;
  const today = ymd(new Date()), fut = S.jadwal.filter(j => j.tgl >= today).map(j => j.tgl).sort(), past = S.jadwal.filter(j => j.tgl < today).map(j => j.tgl).sort().slice(-7);
  let gap = 7;
  if (past.length >= 2) { const ds = past.map(x => new Date(x + 'T00:00:00')), g = []; for (let i = 1; i < ds.length; i++) g.push((ds[i] - ds[i - 1]) / 864e5); gap = Math.max(1, Math.round(g.reduce((a, b) => a + b, 0) / g.length)); }
  let selesai;
  if (fut.length >= slot) selesai = fut[slot - 1];
  else { const d = new Date((fut[fut.length - 1] || today) + 'T00:00:00'); d.setDate(d.getDate() + gap * (slot - fut.length)); selesai = ymd(d); }
  const total = sudah + slot, pct = Math.round(sudah / total * 100);
  return `<div class="card"><h2>⏳ Sisa putaran ke-${S.putaran}</h2><div class="bar"><i class="hi" style="width:${pct}%"></i></div>
<p style="margin:6px 0 0"><b>${sudah}</b> dari ${total} sudah dapat · <b>${slot}</b> pertemuan lagi</p>
<p class="muted">Perkiraan selesai: ${esc(tglId(selesai))}${fut.length >= slot ? '' : ' (dikira tiap ' + gap + ' hari sekali)'}</p>
<p class="muted">Peluang tiap anggota yang belum dapat: 1 dari ${slot}. Perkiraan ini mengandaikan satu pemenang tiap pertemuan.</p></div>`;
}
let selJ = null;
function arisanTabs(on) {
  const t = (k, l, h) => `<a href="#/arisan${h}" class="${on === k ? 'on' : ''}">${l}</a>`;
  return `<div class="seg">${t('putar', '🎡 Putar', '')}${t('iuran', '💵 Iuran', '/iuran')}${t('riwayat', '🏆 Riwayat', '/riwayat')}</div>`;
}
pages.arisan = ([sub]) => {
  if (sub === 'iuran') return arisanIuran();
  if (sub === 'riwayat') return arisanRiwayat();
  const all = members(), el = eligible();
  if (roMode()) return {
    t: 'Arisan', html: arisanTabs('putar') + `<div class="card center"><b>Putaran ke-${S.putaran}</b><br><span class="muted">Belum dapat giliran: ${el.length} dari ${all.length} anggota</span></div>
<div class="card center"><p>Undian diputar oleh pengurus di depan jamaah. Hasilnya muncul di tab Riwayat setelah data diperbarui.</p><a class="btn ghost" href="#/arisan/riwayat">🏆 Lihat riwayat</a></div>
${proyeksiHTML()}
<div class="card"><h2>Belum dapat giliran</h2><div class="pills">${el.map(m => `<span class="pill">${m.no}. ${esc(m.nama)}</span>`).join('') || '<span class="muted">Semua sudah mendapat giliran.</span>'}</div></div>`
  };
  let h = arisanTabs('putar') + `<div class="card center"><b>Putaran ke-${S.putaran}</b><br><span class="muted">Belum dapat giliran: ${el.length} dari ${all.length} anggota</span></div>`;
  if (all.length < 2) h += '<div class="card center"><p>Tambahkan minimal 2 anggota dulu di tab <b>Anggota</b>.</p></div>';
  else if (!el.length) h += `<div class="card center"><p>🎉 Semua anggota sudah mendapat giliran di putaran ke-${S.putaran}.</p><button class="btn" data-act="putaran-baru">Mulai putaran baru</button></div>`;
  else h += `<div class="wheelbox"><div class="ptr"></div><canvas id="wheel"></canvas></div>
<div class="center" style="margin-bottom:12px"><button class="btn big" id="spin" data-act="spin">🎡 PUTAR</button></div>
<div id="hasil">${hasilHTML()}</div>
<div class="card"><h2>Peserta undian</h2><div class="pills">${el.map(m => `<span class="pill">${m.no}. ${esc(m.nama)}</span>`).join('')}</div></div>`;
  h += proyeksiHTML();
  if (S.anggota.some(m => m.keluarga)) h += `<label class="card chk"><input type="checkbox" data-chg="satukel" ${S.satuKeluarga ? 'checked' : ''}> Satu keluarga cukup satu giliran per putaran</label>`;
  return { t: 'Arisan', html: h, after: drawWheel };
};

const curJ = () => {
  const js = [...S.jadwal].sort((a, b) => b.tgl.localeCompare(a.tgl)), today = ymd(new Date());
  return js.find(x => x.id === selJ) || js.find(x => x.tgl <= today) || js[js.length - 1];
};
const amtPaid = (j, id) => (j.bayar || []).includes(id) ? S.iuran : Math.min(S.iuran || Infinity, (j.cicil || {})[id] || 0);
const terkumpul = j => j ? members().reduce((a, m) => a + amtPaid(j, m.id), 0) : 0;
function arisanIuran() {
  const js = [...S.jadwal].sort((a, b) => b.tgl.localeCompare(a.tgl));
  let h = arisanTabs('iuran');
  if (!js.length) return { t: 'Arisan', html: h + '<div class="card center"><p>Catat dulu jadwal kumpulan, lalu iuran bisa dicatat per pertemuan.</p><a class="btn" href="#/lainnya/jadwal">Buka Jadwal</a></div>' };
  const j = curJ(); selJ = j.id;
  const m = members(), paid = new Set(j.bayar || []), np = m.filter(x => paid.has(x.id)).length, tot = terkumpul(j), target = m.length * S.iuran;
  h += `<div class="card"><label class="fld"><span>Pertemuan</span><select data-chg="pilih-j">${js.map(x => `<option value="${x.id}" ${x.id === j.id ? 'selected' : ''}>${esc(tglPendek(x.tgl))}${x.tempat ? ' – ' + esc(x.tempat) : ''}</option>`).join('')}</select></label>
<div class="row sb"><span>Iuran per orang: <b>${rp(S.iuran)}</b></span><button class="ib" data-act="set-iuran">✏️</button></div>
<hr><div class="row sb"><span>Lunas: <b>${np}</b> dari ${m.length}</span><b class="in">${rp(tot)}</b></div>
<small class="muted">Target ${rp(target)} · masih kurang ${rp(Math.max(0, target - tot))}</small></div>
<div class="row" style="margin:0 0 10px"><button class="btn ghost" data-act="iuran-ingat" data-id="${j.id}">📣 Ingatkan semua yang belum bayar (WA)</button></div>
<div class="card list">${m.length ? m.map(a => {
    const ok = paid.has(a.id), part = (j.cicil || {})[a.id] || 0, kurang = Math.max(0, S.iuran - amtPaid(j, a.id)), n = waNum(a.hp);
    const st = ok ? '✅ lunas' : part ? `🟡 dibayar ${rp(part)} · kurang ${rp(kurang)}` : 'belum bayar';
    const msg = encodeURIComponent(`Assalamualaikum ${a.nama}, mengingatkan iuran arisan jamaah Yasin Tahlil Dusun Bentong untuk pertemuan ${tglPendek(j.tgl)}${kurang ? ' sebesar ' + rp(kurang) : ''}. Terima kasih 🙏`);
    return `<div class="it pay"><input type="checkbox" data-chg="bayar" data-id="${a.id}" ${ok ? 'checked' : ''}><div class="grow"><b>${a.no}. ${esc(a.nama)}</b><small>${st}</small></div>
${ok ? '' : `<button class="ib" data-act="cicil" data-id="${a.id}" title="Catat cicilan">Rp</button>`}
${!ok && n ? `<a class="ib" style="display:flex;align-items:center;justify-content:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${msg}" title="Ingatkan lewat WhatsApp">💬</a>` : ''}</div>`;
  }).join('') : '<p class="muted center">Belum ada anggota.</p>'}</div>`;
  return { t: 'Arisan', html: h };
}
chg['pilih-j'] = (d, el) => { selJ = el.value; render(); };
chg.satukel = (d, el) => guard(() => { S.satuKeluarga = el.checked; save(); render(); });
chg.bayar = (d, el) => {
  const want = el.checked; el.checked = !want;
  guard(() => {
    const j = S.jadwal.find(x => x.id === selJ); if (!j) return;
    const s = new Set(j.bayar || []); want ? s.add(d.id) : s.delete(d.id); j.bayar = [...s];
    if (j.cicil) delete j.cicil[d.id];
    save(); render();
  });
};
acts.cicil = d => guard(() => {
  const j = S.jadwal.find(x => x.id === selJ), a = S.anggota.find(x => x.id === d.id); if (!j || !a) return;
  form('Pembayaran ' + a.nama, [{ k: 'n', label: `Total yang sudah dibayar (Rp). Iuran penuh ${rp(S.iuran)}`, type: 'number', inputmode: 'numeric', value: (j.cicil || {})[d.id] || '', req: 1 }], o => {
    const n = Math.max(0, parseInt(o.n, 10) || 0); j.cicil = j.cicil || {};
    if (S.iuran && n >= S.iuran) { j.bayar = [...new Set([...(j.bayar || []), d.id])]; delete j.cicil[d.id]; }
    else if (n > 0) j.cicil[d.id] = n; else delete j.cicil[d.id];
    save(); render();
  });
});
acts['set-iuran'] = () => guard(() => form('Nominal iuran per orang', [{ k: 'n', label: 'Rupiah', type: 'number', inputmode: 'numeric', value: S.iuran || '', req: 1 }], o => { S.iuran = Math.max(0, parseInt(o.n, 10) || 0); save(); render(); }));

function arisanRiwayat() {
  const g = {};
  S.pemenang.forEach(w => (g[w.putaran] = g[w.putaran] || []).push(w));
  const ks = Object.keys(g).map(Number).sort((a, b) => b - a);
  return {
    t: 'Arisan', html: arisanTabs('riwayat') + (ks.length ? ks.map(k => `<div class="card"><h2>Putaran ke-${k}${k === S.putaran ? ' (berjalan)' : ''}</h2><div class="list">
${g[k].slice().reverse().map(w => `<div class="it"><div class="no">${w.no}</div><div class="grow"><b>${esc(w.nama)}</b><small>${esc(tglPendek(w.tgl))}${w.terima ? ' · diterima ' + rp(w.terima) : ''}</small><small>${w.serah ? '✅ sudah diserahkan' : '⏳ belum diserahkan'}</small></div>
<button class="ib" data-act="serah" data-id="${w.id}" title="Tandai sudah diserahkan">${w.serah ? '↩' : '✔'}</button><button class="ib" data-act="bagi-riwayat" data-id="${w.id}" title="Bagikan ke WhatsApp">📤</button><button class="ib" data-act="del-menang" data-id="${w.id}">🗑</button></div>`).join('')}</div></div>`).join('')
      : '<div class="card center muted">Belum ada pemenang yang tersimpan.</div>')
  };
}
acts.serah = d => guard(() => { const w = S.pemenang.find(x => x.id === d.id); if (w) { w.serah = !w.serah; save(); render(); } });
acts['del-menang'] = d => guard(() => confirmBox('Hapus catatan pemenang ini? Anggotanya akan ikut diundi lagi di putaran tersebut.', () => { S.pemenang = S.pemenang.filter(w => w.id !== d.id); save(); render(); }, 'Hapus'));

/* ================= LAINNYA ================= */
let galCache = [];
pages.lainnya = ([sub, arg]) => {
  switch (sub) {
    case 'jadwal': return arg ? jadwalDetail(arg) : jadwalList();
    case 'sinkron': return pgSinkron();
    case 'rekap': return pgRekap();
    case 'dalil': return pgDalil();
    case 'kas': return pgKas(arg);
    case 'santunan': return pgSantunan();
    case 'laporan': return pgLaporan();
    case 'sholat': return pgSholat();
    case 'pengumuman': return pgPengumuman();
    case 'infodesa': return pgInfoDesa();
    case 'tuan': return pgTuan();
    case 'peringkat': return pgPeringkat();
    case 'ekspor': return pgEkspor();
    case 'qr': return pgQR();
    case 'almarhum': return pgAlmarhum();
    case 'galeri': return pgGaleri();
    case 'link': return pgLink();
    case 'saran': return pgSaran();
    case 'backup': return pgBackup();
    case 'pin': return pgPin();
    case 'tentang': return pgTentang();
  }
  return {
    t: 'Lainnya', html: `<div class="menu">
${ico('📅', 'Jadwal & Absensi', 'Jadwal kumpulan, pengingat, daftar hadir', '#/lainnya/jadwal')}
${ico('🏠', 'Giliran Tuan Rumah', 'Urutan rumah kumpulan, rumah berikutnya, dan peta', '#/lainnya/tuan')}
${ico('📊', 'Rekap Kehadiran', 'Tabel dan persentase hadir tiap anggota', '#/lainnya/rekap')}
${ico('🏆', 'Peringkat Kehadiran', 'Anggota paling rajin per bulan dan tahun', '#/lainnya/peringkat')}
${ico('📚', 'Dalil dan Landasan', 'Dasar Yasin, tahlil, dan arisan menurut NU', '#/lainnya/dalil')}
${ico('🔄', 'Sinkron Data', roMode() ? 'Perbarui data dari pengurus' : 'Terbitkan data agar semua anggota sama', '#/lainnya/sinkron')}
${ico('📢', 'Pengumuman', 'Teks berjalan di atas aplikasi', '#/lainnya/pengumuman')}
${ico('🏛️', 'Info Desa Semanding', 'Kabar dan info penting dari desa', '#/lainnya/infodesa')}
${ico('🔳', 'Bagikan Aplikasi (Kode QR)', 'Tunjukkan kode QR agar anggota bisa membuka web', '#/lainnya/qr')}
${ico('🕊️', 'Daftar Almarhum', 'Nama yang didoakan saat tahlil', '#/lainnya/almarhum')}
${ico('💰', 'Kas dan Dana Sosial', 'Kas jamaah, infaq kotak, santunan', '#/lainnya/kas')}
${ico('🤝', 'Santunan', 'Bantuan untuk yang sakit atau berduka', '#/lainnya/santunan')}
${ico('🧾', 'Laporan', 'Bulanan dan akhir tahun, siap dibagikan', '#/lainnya/laporan')}
${ico('🕌', 'Jadwal Sholat', 'Ponorogo, plus pengingat malam Jumat', '#/lainnya/sholat')}
${ico('🖼️', 'Galeri Foto', 'Foto kegiatan jamaah', '#/lainnya/galeri')}
${ico('🔗', 'Grup WhatsApp & Link', 'Link grup dan tautan lainnya', '#/lainnya/link')}
${ico('💌', 'Kotak Saran', 'Kirim saran lewat WhatsApp', '#/lainnya/saran')}
${ico('📤', 'Ekspor Data', 'Anggota, kas, kehadiran, iuran (Excel / Sheets)', '#/lainnya/ekspor')}
${ico('💾', 'Cadangan Data', 'Simpan / pulihkan data jamaah', '#/lainnya/backup')}
${ico('🔐', 'PIN Pengurus', S.pinHash ? 'Aktif – hanya pengurus bisa mengubah data' : 'Belum diatur', '#/lainnya/pin')}
${ico('ℹ️', 'Tentang Aplikasi', 'Versi ' + APP_VERSION + ' · pembuat · pengaturan', '#/lainnya/tentang')}</div>`
  };
};

/* ---------- jadwal ---------- */
const hash32 = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) | 0; return (h & 0x3fffffff) * 2; };
async function jadwalNotif(j, ask) {
  const LN = P().LocalNotifications; if (!LN || !isNative()) return;
  try {
    const base = hash32(j.id);
    await LN.cancel({ notifications: [{ id: base }, { id: base + 1 }] });
    if (!j.ingat) return;
    const [y, m, d] = j.tgl.split('-').map(Number), [hh, mm] = (j.jam || '19:00').split(':').map(Number);
    const t = new Date(y, m - 1, d, hh, mm), h1 = new Date(y, m - 1, d - 1, 18, 0), h0 = new Date(t.getTime() - 2 * 3600e3), now = new Date();
    const lokasi = j.tempat ? ' di ' + j.tempat : '', list = [];
    if (h1 > now) list.push({ id: base, title: 'Besok ada kumpulan jamaah', body: `${tglId(j.tgl)}, jam ${j.jam}${lokasi}`, schedule: { at: h1 } });
    if (h0 > now) list.push({ id: base + 1, title: 'Kumpulan jamaah hari ini', body: `Jam ${j.jam}${lokasi}`, schedule: { at: h0 } });
    if (!list.length) return;
    let p = await LN.checkPermissions();
    if (p.display !== 'granted' && ask) p = await LN.requestPermissions();
    if (p.display === 'granted') await LN.schedule({ notifications: list });
  } catch (e) { /* abaikan */ }
}
function jadwalList() {
  const t = ymd(new Date()), up = S.jadwal.filter(j => j.tgl >= t).sort((a, b) => (a.tgl + a.jam).localeCompare(b.tgl + b.jam)), past = S.jadwal.filter(j => j.tgl < t).sort((a, b) => b.tgl.localeCompare(a.tgl));
  const row = j => `<a class="it" style="text-decoration:none;color:inherit" href="#/lainnya/jadwal/${j.id}"><div class="grow"><b>${esc(tglPendek(j.tgl))} · ${esc(j.jam)}</b><small>${esc(j.tempat || '(tempat belum diisi)')}</small></div><small>${(j.hadir || []).length ? '👥 ' + j.hadir.length : ''}</small></a>`;
  return {
    t: 'Jadwal', back: '#/lainnya', html: `<div class="row sb" style="margin:0 0 10px"><a class="btn ghost" href="#/lainnya/rekap">📊 Rekap kehadiran</a><button class="btn" data-act="add-jadwal">＋ Tambah jadwal</button></div>
<div class="card"><h2>Akan datang</h2><div class="list">${up.map(row).join('') || '<p class="muted">Belum ada.</p>'}</div></div>
<div class="card"><h2>Sudah lewat</h2><div class="list">${past.map(row).join('') || '<p class="muted">Belum ada.</p>'}</div></div>`
  };
}
function formJadwal(j, onSave, pre) {
  const b = j || pre;
  form(j ? 'Ubah Jadwal' : 'Tambah Jadwal', [
    { k: 'tgl', label: 'Tanggal', type: 'date', value: b?.tgl || ymd(new Date()), req: 1 },
    { k: 'jam', label: 'Jam', type: 'time', value: b?.jam || '19:30', req: 1 },
    { k: 'tempat', label: 'Tempat / giliran rumah', value: b?.tempat, ph: 'mis. Rumah Bpk. …' },
    { k: 'catatan', label: 'Catatan (boleh kosong)', type: 'textarea', rows: 2, value: j?.catatan },
    { k: 'ingat', label: 'Ingatkan lewat notifikasi (H-1 jam 18.00 & 2 jam sebelum acara)', type: 'checkbox', value: j ? j.ingat : (pre ? pre.ingat !== false : true) }], onSave);
}
acts['add-jadwal'] = () => guard(() => formJadwal(null, async o => {
  const j = { id: uid(), ...o, hadir: [], bayar: [] }; S.jadwal.push(j); save(); await jadwalNotif(j, true); render();
}));
function jadwalDetail(id) {
  const j = S.jadwal.find(x => x.id === id);
  if (!j) return { t: 'Jadwal', back: '#/lainnya/jadwal', html: '<div class="card center">Jadwal tidak ditemukan.</div>' };
  const m = members(), hd = new Set(j.hadir || []);
  const undangan = encodeURIComponent(`Assalamualaikum Wr. Wb.\nMengingatkan kumpulan Jamaah Yasin Tahlil & Arisan Dusun Bentong:\n📅 ${tglId(j.tgl)}\n🕗 Jam ${j.jam}\n📍 ${j.tempat || '-'}${j.catatan ? '\n📝 ' + j.catatan : ''}${tugasTeks(j) ? '\n\n' + tugasTeks(j) : ''}\n\nMohon hadir tepat waktu. Terima kasih 🙏`);
  return {
    t: 'Detail Jadwal', back: '#/lainnya/jadwal', html: `<div class="card"><h2>${esc(tglId(j.tgl))}</h2><p>🕗 Jam ${esc(j.jam)}</p><p>📍 ${esc(j.tempat || '-')}${j.tempat ? ` · <a href="${esc(petaTempat(j.tempat))}" target="_blank" rel="noopener">Buka peta</a>` : ''}</p>${j.catatan ? `<p class="pre">📝 ${esc(j.catatan)}</p>` : ''}
<p class="muted">${j.ingat ? '🔔 Pengingat aktif' : '🔕 Tanpa pengingat'}</p>
<div class="row" style="margin-top:8px"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${undangan}">📤 Bagikan ke WA</a>
<button class="ib" data-act="edit-jadwal" data-id="${j.id}">✏️</button><button class="ib" data-act="del-jadwal" data-id="${j.id}">🗑</button></div>
<div style="margin-top:8px"><a href="#/arisan/iuran" data-act="ke-iuran" data-id="${j.id}">💵 Lihat iuran pertemuan ini</a></div></div>
${tugasNotulenHTML(j)}
<div class="card"><h2>Daftar hadir (${hd.size}/${m.length}) · ${m.length ? Math.round(hd.size / m.length * 100) : 0}%</h2>
<div class="row" style="margin-bottom:6px"><button class="btn ghost" data-act="hadir-semua" data-id="${j.id}">✔ Semua hadir</button><button class="btn ghost" data-act="hadir-kosong" data-id="${j.id}">Kosongkan</button></div><div class="list">${m.length ? m.map(a => `<label class="it pay"><input type="checkbox" data-chg="hadir" data-j="${j.id}" data-id="${a.id}" ${hd.has(a.id) ? 'checked' : ''}><div class="grow"><b>${a.no}. ${esc(a.nama)}</b></div></label>`).join('') : '<p class="muted">Belum ada anggota.</p>'}</div></div>`
  };
}
acts['hadir-semua'] = d => guard(() => { const j = S.jadwal.find(x => x.id === d.id); if (j) { j.hadir = members().map(a => a.id); save(); render(); } });
acts['hadir-kosong'] = d => guard(() => confirmBox('Kosongkan semua tanda hadir pertemuan ini?', () => { const j = S.jadwal.find(x => x.id === d.id); if (j) { j.hadir = []; save(); render(); } }, 'Kosongkan'));
acts['ke-iuran'] = d => { selJ = d.id; nav('arisan/iuran'); };
chg.hadir = (d, el) => {
  const want = el.checked; el.checked = !want;
  guard(() => {
    const j = S.jadwal.find(x => x.id === d.j); if (!j) return;
    const s = new Set(j.hadir || []); want ? s.add(d.id) : s.delete(d.id); j.hadir = [...s]; save(); render();
  });
};
acts['edit-jadwal'] = d => guard(() => { const j = S.jadwal.find(x => x.id === d.id); if (j) formJadwal(j, async o => { Object.assign(j, o); save(); await jadwalNotif(j, true); render(); }); });
acts['del-jadwal'] = d => guard(() => confirmBox('Hapus jadwal ini beserta daftar hadir & iurannya?', async () => {
  const j = S.jadwal.find(x => x.id === d.id); if (j) { j.ingat = false; await jadwalNotif(j); }
  S.jadwal = S.jadwal.filter(x => x.id !== d.id); save(); nav('lainnya/jadwal');
}, 'Hapus'));

/* ---------- rekap kehadiran ---------- */
let rekapN = 0;
function rekapData() {
  const t = ymd(new Date());
  let js = S.jadwal.filter(j => j.tgl <= t && (j.hadir || []).length > 0).sort((a, b) => a.tgl.localeCompare(b.tgl));
  if (rekapN) js = js.slice(-rekapN);
  const m = members();
  const rows = m.map(a => { const c = js.filter(j => (j.hadir || []).includes(a.id)).length; return { a, c, pct: js.length ? Math.round(c / js.length * 100) : 0 }; });
  const tot = js.length && m.length ? Math.round(rows.reduce((x, r) => x + r.c, 0) / (js.length * m.length) * 100) : 0;
  return { js, m, rows, tot };
}
const lvl = p => p >= 75 ? 'hi' : p >= 50 ? 'mid' : 'lo';
function pgRekap() {
  const { js, m, rows, tot } = rekapData();
  const opt = (n, l) => `<option value="${n}" ${rekapN === n ? 'selected' : ''}>${l}</option>`;
  let h = `<div class="card"><label class="fld"><span>Periode</span><select data-chg="rekap-n">${opt(0, 'Semua pertemuan')}${opt(6, '6 pertemuan terakhir')}${opt(12, '12 pertemuan terakhir')}</select></label><p style="margin:8px 0 0"><a href="#/lainnya/peringkat">🏆 Lihat peringkat anggota rajin</a></p></div>`;
  if (!js.length || !m.length) return { t: 'Rekap Kehadiran', back: '#/lainnya', html: h + `<div class="card center"><p>${!m.length ? 'Belum ada anggota.' : 'Belum ada pertemuan yang daftar hadirnya diisi.'}</p><a class="btn" href="#/lainnya/jadwal">Buka Jadwal</a></div>` };
  const sorted = [...rows].sort((x, y) => y.pct - x.pct || x.a.no - y.a.no);
  h += `<div class="card center"><span class="muted">Rata-rata kehadiran</span><div class="saldo ${lvl(tot)}t">${tot}%</div><span class="muted">${js.length} pertemuan tercatat · ${m.length} anggota</span></div>
<div class="card"><h2>Persentase per anggota</h2><div class="list">${sorted.map(r => `<div class="it"><div class="no">${r.a.no}</div><div class="grow"><b>${esc(r.a.nama)}</b><div class="bar"><i class="${lvl(r.pct)}" style="width:${r.pct}%"></i></div></div><div class="pc ${lvl(r.pct)}t">${r.pct}%<small>${r.c}/${js.length}</small></div></div>`).join('')}</div></div>
<div class="card"><h2>Tabel kehadiran</h2><div class="tblw"><table class="rk"><thead><tr><th>Nama</th>${js.map(j => `<th>${esc(tglPendek(j.tgl).replace(/ \d{4}$/, ''))}</th>`).join('')}<th>%</th></tr></thead><tbody>
${rows.map(r => `<tr><th>${r.a.no}. ${esc(r.a.nama)}</th>${js.map(j => `<td>${(j.hadir || []).includes(r.a.id) ? '<span class="ya">✔</span>' : '<span class="tdk">·</span>'}</td>`).join('')}<td class="${lvl(r.pct)}t"><b>${r.pct}%</b></td></tr>`).join('')}
</tbody><tfoot><tr><th>Hadir</th>${js.map(j => { const n = m.filter(a => (j.hadir || []).includes(a.id)).length; return `<td><b>${Math.round(n / m.length * 100)}%</b><small>${n}</small></td>`; }).join('')}<td><b>${tot}%</b></td></tr></tfoot></table></div></div>
<p class="muted center">Hanya pertemuan yang daftar hadirnya sudah diisi (dan tanggalnya sudah lewat) yang dihitung. Warna: hijau 75% ke atas, kuning 50–74%, merah di bawah 50%.</p>
<button class="btn block ghost" data-act="rekap-bagi">📤 Bagikan rekap ke WhatsApp</button>`;
  return { t: 'Rekap Kehadiran', back: '#/lainnya', html: h };
}
chg['rekap-n'] = (d, el) => { rekapN = parseInt(el.value, 10) || 0; render(); };
acts['rekap-bagi'] = () => {
  const { js, rows, tot } = rekapData(); if (!js.length) return;
  const per = `${tglPendek(js[0].tgl)} s.d. ${tglPendek(js[js.length - 1].tgl)}`;
  const l = [...rows].sort((x, y) => y.pct - x.pct || x.a.no - y.a.no).map(r => `${r.a.no}. ${r.a.nama}: ${r.pct}% (${r.c}/${js.length})`).join('\n');
  openExt('https://wa.me/?text=' + encodeURIComponent(`📊 *Rekap kehadiran jamaah*\nYasin Tahlil & Arisan Dusun Bentong\n${per} (${js.length} pertemuan)\nRata-rata: *${tot}%*\n\n${l}`));
};

/* ---------- dalil dan landasan ---------- */
function pgDalil() {
  const D = window.DALIL;
  const ayat = (k, cat) => DATA.ayat[k] ? verseHTML(DATA.ayat[k], { ref: 'QS ' + k.replace(':', ': ') }) + (cat ? `<p class="muted pre" style="margin:-4px 4px 12px">${esc(cat)}</p>` : '') : '';
  const hadits = it => `<div class="card hd"><p class="pre"><b>${esc(it.h)}</b></p><p class="muted pre">${esc(it.s || '')}</p>${it.cat ? `<p class="pre" style="font-size:.92rem">${esc(it.cat)}</p>` : ''}</div>`;
  return {
    t: 'Dalil dan Landasan', back: '#/lainnya', html: readerBar() + `<div class="card"><p class="pre">${esc(D.pengantar)}</p></div>`
      + D.bagian.map(b => `<div class="sec">${esc(b.judul)}${b.ket ? `<small>${esc(b.ket)}</small>` : ''}</div>` + b.isi.map(it => it.a ? ayat(it.a, it.cat) : hadits(it)).join('')).join('')
      + `<div class="sec">Bacaan lebih lanjut<small>Perlu internet</small></div><div class="card list">${D.referensi.map(r => `<a class="it" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="${esc(r.u)}"><div class="grow"><b>${esc(r.t)}</b><small>nu.or.id</small></div><span>↗</span></a>`).join('')}</div>`
  };
}

/* ---------- pengumuman ---------- */
function pgPengumuman() {
  const today = ymd(new Date());
  return {
    t: 'Pengumuman', back: '#/lainnya', html: `<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-umum">＋ Tambah pengumuman</button></div>
<div class="card list">${S.pengumuman.length ? S.pengumuman.map(p => { const exp = p.sampai && p.sampai < today; return `<div class="it" ${exp ? 'style="opacity:.55"' : ''}><div class="grow"><b class="pre">${esc(p.teks)}</b><small>${p.sampai ? (exp ? 'Sudah berakhir ' : 'Tampil sampai ') + esc(tglPendek(p.sampai)) : 'Selalu tampil'}</small></div>
<button class="ib" data-act="edit-umum" data-id="${p.id}">✏️</button><button class="ib" data-act="del-umum" data-id="${p.id}">🗑</button></div>`; }).join('') : '<p class="muted center">Belum ada pengumuman.</p>'}</div>
<p class="muted center">Pengumuman tampil sebagai teks berjalan di bagian atas semua halaman. Ketuk teks berjalan untuk menahannya dan membuka halaman ini.</p>`
  };
}
const formUmum = (p, onSave) => form(p ? 'Ubah Pengumuman' : 'Tambah Pengumuman', [
  { k: 'teks', label: 'Isi pengumuman', type: 'textarea', rows: 4, value: p?.teks, req: 1, ph: 'mis. Kumpulan Jumat depan pindah ke rumah Bpk. …' },
  { k: 'sampai', label: 'Tampil sampai tanggal (kosongkan = selalu tampil)', type: 'date', value: p?.sampai }], onSave);
acts['add-umum'] = () => guard(() => formUmum(null, o => { S.pengumuman.push({ id: uid(), ...o }); save(); render(); }));
acts['edit-umum'] = d => guard(() => { const p = S.pengumuman.find(x => x.id === d.id); if (p) formUmum(p, o => { Object.assign(p, o); save(); render(); }); });
acts['del-umum'] = d => guard(() => confirmBox('Hapus pengumuman ini?', () => { S.pengumuman = S.pengumuman.filter(x => x.id !== d.id); save(); render(); }, 'Hapus'));


/* ---------- info desa Semanding ---------- */
const urutDesa = () => [...(S.infoDesa || [])].sort((a, b) => (b.penting ? 1 : 0) - (a.penting ? 1 : 0) || String(b.tgl || '').localeCompare(String(a.tgl || '')));
const desaAktif = x => !x.sampai || x.sampai >= ymd(new Date());
const desaTeks = x => `🏛️ *Info Desa Semanding*${x.penting ? ' — PENTING' : ''}\n*${x.judul}*\n${x.tgl ? tglId(x.tgl) + '\n' : ''}\n${x.isi || ''}${x.sumber ? '\n\nSumber: ' + x.sumber : ''}\n\n(Jamaah Yasin Tahlil & Arisan Dusun Bentong)`;
function infoDesaCard() {
  const l = urutDesa().filter(desaAktif).slice(0, 3);
  if (!l.length) return '';
  return `<div class="card"><h2>🏛️ Info Desa Semanding</h2><div class="list">${l.map(x => `<a class="it" style="text-decoration:none;color:inherit" href="#/lainnya/infodesa"><div class="grow"><b>${x.penting ? '❗ ' : ''}${esc(x.judul)}</b><small>${x.tgl ? esc(tglPendek(x.tgl)) + ' · ' : ''}${esc(String(x.isi || '').replace(/\s+/g, ' ').slice(0, 90))}${String(x.isi || '').length > 90 ? '…' : ''}</small></div></a>`).join('')}</div>
<div class="row end" style="margin-top:6px"><a href="#/lainnya/infodesa" class="btn ghost" style="text-decoration:none">Lihat semua</a></div></div>`;
}
function pgInfoDesa() {
  const l = urutDesa();
  return {
    t: 'Info Desa', back: '#/lainnya', html: `<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-desa">＋ Tambah info desa</button></div>
<div class="card list">${l.length ? l.map(x => { const exp = !desaAktif(x); return `<div class="it" ${exp ? 'style="opacity:.55"' : ''}><div class="grow"><b>${x.penting ? '❗ ' : ''}${esc(x.judul)}</b>${x.penting ? ' <span class="badge" style="margin:0">Penting</span>' : ''}
<small>${x.tgl ? esc(tglId(x.tgl)) : ''}${x.sampai ? ' · ' + (exp ? 'sudah berakhir' : 'tampil sampai ' + esc(tglPendek(x.sampai))) : ''}${x.sumber ? ' · ' + esc(x.sumber) : ''}</small>
<div class="pre" style="margin-top:6px">${esc(x.isi || '')}</div></div>
<div style="display:flex;flex-direction:column;gap:4px"><button class="ib" data-act="bagi-desa" data-id="${x.id}" title="Bagikan ke WhatsApp">📤</button><button class="ib" data-act="edit-desa" data-id="${x.id}">✏️</button><button class="ib" data-act="del-desa" data-id="${x.id}">🗑</button></div></div>`; }).join('') : '<p class="muted center">Belum ada info dari desa.</p>'}</div>
<p class="muted center">Catat di sini kabar dari Desa Semanding (kerja bakti, posyandu, pembagian bantuan, pengumuman kepala desa, dan lain-lain). Info yang ditandai <b>penting</b> juga tampil di teks berjalan. Setelah mengubah, ketuk <b>Terbitkan</b> di Sinkron Data supaya anggota ikut melihat.</p>`
  };
}
const formDesa = (x, onSave) => form(x ? 'Ubah Info Desa' : 'Tambah Info Desa', [
  { k: 'judul', label: 'Judul info', value: x?.judul, req: 1, ph: 'mis. Kerja bakti Minggu pagi', max: 120 },
  { k: 'isi', label: 'Isi info', type: 'textarea', rows: 6, value: x?.isi, req: 1, ph: 'Tulis kabar dari desa selengkapnya…' },
  { k: 'tgl', label: 'Tanggal info', type: 'date', value: x?.tgl || ymd(new Date()) },
  { k: 'sumber', label: 'Sumber (boleh kosong)', value: x?.sumber, ph: 'mis. Kepala Desa / Bapak RT / Balai Desa' },
  { k: 'sampai', label: 'Tampil sampai tanggal (kosongkan = selalu tampil)', type: 'date', value: x?.sampai },
  { k: 'penting', label: 'Tandai PENTING (ikut tampil di teks berjalan)', type: 'checkbox', value: x?.penting }], onSave);
acts['add-desa'] = () => guard(() => formDesa(null, o => { S.infoDesa.push({ id: uid(), ...o }); save(); render(); }));
acts['edit-desa'] = d => guard(() => { const x = S.infoDesa.find(i => i.id === d.id); if (x) formDesa(x, o => { Object.assign(x, o); save(); render(); }); });
acts['del-desa'] = d => guard(() => confirmBox('Hapus info desa ini?', () => { S.infoDesa = S.infoDesa.filter(i => i.id !== d.id); save(); render(); }, 'Hapus'));
acts['bagi-desa'] = d => { const x = S.infoDesa.find(i => i.id === d.id); if (x) openExt('https://wa.me/?text=' + encodeURIComponent(desaTeks(x))); };

/* ---------- kode QR bagikan aplikasi ---------- */
const webUrl = () => {
  const u = (S.set.webUrl || '').trim(); if (u) return u;
  const r = ((window.JB_CONFIG && JB_CONFIG.REPO) || S.sync.repo || '').trim().split('/');
  return r.length === 2 && r[0] && r[1] ? `https://${r[0].toLowerCase()}.github.io/${r[1]}/` : '';
};
function qrSvg(teks) {
  try { const q = qrcode(0, 'M'); q.addData(teks); q.make(); return q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }); } catch (e) { return ''; }
}
function pgQR() {
  const u = webUrl();
  return {
    t: 'Bagikan Aplikasi', back: '#/lainnya', html: `<div class="card center"><h2>Kode QR aplikasi web</h2>
${u ? `<div class="qrbox">${qrSvg(u)}</div><p style="word-break:break-all"><b>${esc(u)}</b></p>
<p class="muted">Anggota cukup memindai kode ini dengan kamera HP, atau Bapak bisa menangkap layar (screenshot) lalu mengirimnya ke grup.</p>
<div class="row" style="justify-content:center"><button class="btn" data-act="qr-salin">📋 Salin alamat</button><button class="btn ghost" data-act="qr-bagi">📤 Bagikan ke WA</button></div>`
      : '<p class="muted">Alamat web belum diketahui. Ketuk Ubah alamat lalu isi alamat web aplikasi.</p>'}
<div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" data-act="qr-ubah">✏️ Ubah alamat</button></div></div>
<div class="card"><h2>Alamat lebih pendek</h2><p class="muted" style="margin:0">Kalau punya link pendek (misalnya dari s.id atau bit.ly), ketuk <b>Ubah alamat</b> lalu isi link pendek itu. Kode QR dan tombol bagikan akan memakai alamat tersebut. Kosongkan untuk kembali ke alamat bawaan.</p></div>`
  };
}
acts['qr-salin'] = async () => { try { await navigator.clipboard.writeText(webUrl()); toast('Alamat disalin'); } catch (e) { toast('Gagal menyalin, tekan lama pada alamat'); } };
acts['qr-bagi'] = () => openExt('https://wa.me/?text=' + encodeURIComponent('Assalamu\'alaikum. Aplikasi Jamaah Yasin Tahlil & Arisan Dusun Bentong bisa dibuka lewat alamat ini:\n' + webUrl() + '\n\nPilih "Anggota" saat pertama kali membuka.'));
acts['qr-ubah'] = () => form('Alamat web aplikasi', [{ k: 'u', label: 'Alamat (kosongkan = bawaan)', value: S.set.webUrl || webUrl(), ph: 'https://…' }], o => {
  if (o.u && !/^https?:\/\//i.test(o.u)) { toast('Alamat harus diawali https://'); return false; }
  S.set.webUrl = (o.u === webUrlDefault() ? '' : o.u); save(); render();
});
const webUrlDefault = () => { const t = S.set.webUrl; S.set.webUrl = ''; const d = webUrl(); S.set.webUrl = t; return d; };

/* ---------- giliran tuan rumah ---------- */
const mapsCari = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const petaRumah = h => (h.peta && /^https?:\/\//i.test(h.peta)) ? h.peta : mapsCari((h.alamat || h.nama) + ' Dusun Bentong, Semanding, Kauman, Ponorogo');
const petaTempat = t => { const h = (S.tuanRumah || []).find(x => x.nama && String(t).toLowerCase().includes(x.nama.toLowerCase())); return h ? petaRumah(h) : mapsCari(t + ' Dusun Bentong, Semanding, Kauman, Ponorogo'); };
const tuanNext = () => { const l = S.tuanRumah || []; return l.length ? l[((S.tuanIdx || 0) % l.length + l.length) % l.length] : null; };
function pgTuan() {
  const l = S.tuanRumah || [], nx = tuanNext(), ni = nx ? l.indexOf(nx) : -1;
  const item = (h, i) => `<div class="it"><div class="no">${i + 1}</div><div class="grow"><b>${esc(h.nama)}</b>${i === ni ? ' <span class="badge" style="margin:0">Berikutnya</span>' : ''}<small>${esc(h.alamat || 'alamat belum diisi')}${h.ket ? ' · ' + esc(h.ket) : ''}</small>
<div class="row" style="margin-top:4px"><a href="${esc(petaRumah(h))}" target="_blank" rel="noopener">📍 Buka peta</a>${i !== ni ? `<button class="ib" data-act="tuan-giliran" data-id="${h.id}" title="Jadikan giliran berikutnya">▶</button>` : ''}</div></div>
<div style="display:flex;flex-direction:column;gap:4px"><button class="ib" data-act="edit-tuan-naik" data-id="${h.id}" title="Naikkan">▲</button><button class="ib" data-act="edit-tuan-turun" data-id="${h.id}" title="Turunkan">▼</button></div>
<div style="display:flex;flex-direction:column;gap:4px"><button class="ib" data-act="edit-tuan" data-id="${h.id}">✏️</button><button class="ib" data-act="del-tuan" data-id="${h.id}">🗑</button></div></div>`;
  return {
    t: 'Giliran Tuan Rumah', back: '#/lainnya', html: `${nx ? `<div class="card"><h2>🏠 Giliran berikutnya</h2><b style="font-size:1.1em">${esc(nx.nama)}</b><p class="muted" style="margin:4px 0">${esc(nx.alamat || '')}</p>
<div class="row"><a class="btn" href="${esc(petaRumah(nx))}" target="_blank" rel="noopener">📍 Buka peta</a><button class="btn ghost" data-act="edit-tuan-jadwal">📅 Buat jadwal di sini</button><button class="btn ghost" data-act="edit-tuan-maju">✔ Sudah, maju ke berikutnya</button></div></div>` : ''}
<div class="row sb" style="margin:0 0 10px"><button class="btn ghost" data-act="add-tuan-anggota">👥 Isi dari anggota</button><button class="btn" data-act="add-tuan">＋ Tambah rumah</button></div>
<div class="card list">${l.length ? l.map(item).join('') : '<p class="muted center">Belum ada daftar. Ketuk Isi dari anggota atau Tambah rumah.</p>'}</div>
<p class="muted center">Urutan rumah dipakai bergiliran. Setelah kumpulan selesai, ketuk "maju ke berikutnya". Tombol peta membuka Google Maps. Kalau Bapak mengisi link lokasi dari Google Maps, peta menunjuk titik yang tepat.</p>`
  };
}
const formTuan = (h, onSave) => form(h ? 'Ubah Rumah' : 'Tambah Rumah', [
  { k: 'nama', label: 'Nama tuan rumah', value: h?.nama, req: 1, ph: 'mis. Bpk. Slamet' },
  { k: 'alamat', label: 'Alamat / RT (boleh kosong)', value: h?.alamat },
  { k: 'peta', label: 'Link lokasi Google Maps (boleh kosong)', value: h?.peta, ph: 'https://maps.app.goo.gl/…' },
  { k: 'ket', label: 'Catatan (boleh kosong)', value: h?.ket }], o => {
  if (o.peta && !/^https?:\/\//i.test(o.peta)) { toast('Link peta harus diawali https://'); return false; }
  return onSave(o);
});
acts['add-tuan'] = () => guard(() => formTuan(null, o => { S.tuanRumah.push({ id: uid(), ...o }); save(); render(); }));
acts['edit-tuan'] = d => guard(() => { const h = S.tuanRumah.find(x => x.id === d.id); if (h) formTuan(h, o => { Object.assign(h, o); save(); render(); }); });
acts['del-tuan'] = d => guard(() => confirmBox('Hapus rumah ini dari daftar giliran?', () => {
  const nx = tuanNext(); S.tuanRumah = S.tuanRumah.filter(x => x.id !== d.id);
  const i = nx ? S.tuanRumah.indexOf(nx) : -1; S.tuanIdx = i >= 0 ? i : 0; save(); render();
}, 'Hapus'));
const tuanGeser = (id, dlt) => { const l = S.tuanRumah, i = l.findIndex(x => x.id === id), j = i + dlt; if (i < 0 || j < 0 || j >= l.length) return; const nx = tuanNext(); [l[i], l[j]] = [l[j], l[i]]; S.tuanIdx = l.indexOf(nx); save(); render(); };
acts['edit-tuan-naik'] = d => guard(() => tuanGeser(d.id, -1));
acts['edit-tuan-turun'] = d => guard(() => tuanGeser(d.id, 1));
acts['tuan-giliran'] = d => guard(() => { const i = S.tuanRumah.findIndex(x => x.id === d.id); if (i >= 0) { S.tuanIdx = i; save(); render(); } });
acts['edit-tuan-maju'] = () => guard(() => { const n = (S.tuanRumah || []).length; if (n) { S.tuanIdx = ((S.tuanIdx || 0) + 1) % n; save(); render(); toast('Giliran berikutnya: ' + tuanNext().nama); } });
acts['edit-tuan-jadwal'] = () => guard(() => {
  const h = tuanNext(); if (!h) return;
  formJadwal(null, async o => { const j = { id: uid(), ...o, hadir: [], bayar: [] }; S.jadwal.push(j); save(); await jadwalNotif(j, true); nav('lainnya/jadwal/' + j.id); },
    { tempat: 'Rumah ' + h.nama + (h.alamat ? ' (' + h.alamat + ')' : '') });
});
acts['add-tuan-anggota'] = () => guard(() => {
  const ada = new Set(S.tuanRumah.map(x => String(x.nama).toLowerCase())); let n = 0;
  members().forEach(a => { if (!ada.has(a.nama.toLowerCase())) { S.tuanRumah.push({ id: uid(), nama: a.nama, alamat: a.alamat || '', peta: '', ket: '' }); n++; } });
  save(); render(); toast(n ? n + ' rumah ditambahkan' : 'Semua anggota sudah ada di daftar');
});

/* ---------- tugas pertemuan & notulen ---------- */
const TUGAS = [['yasin', 'Pembaca Yasin', '📖'], ['tahlil', 'Pemimpin tahlil', '🕌'], ['doa', 'Pembaca doa', '🤲']];
const tugasTeks = j => { const t = j.tugas || {}; return TUGAS.filter(r => t[r[0]]).map(r => `${r[2]} ${r[1]}: ${t[r[0]]}`).join('\n'); };
function saranTugas(j) {
  const m = members(), pakai = new Set(), hasil = {};
  const lalu = S.jadwal.filter(x => x.id !== j.id && x.tugas && x.tgl <= j.tgl).sort((a, b) => a.tgl.localeCompare(b.tgl));
  TUGAS.forEach(([k]) => {
    const last = {}; lalu.forEach(x => { if (x.tugas[k]) last[x.tugas[k]] = x.tgl; });
    const urut = [...m].sort((a, b) => String(last[a.nama] || '').localeCompare(String(last[b.nama] || '')) || a.no - b.no);
    const pilih = urut.find(a => !pakai.has(a.id)) || urut[0];
    if (pilih) { hasil[k] = pilih.nama; pakai.add(pilih.id); }
  });
  return hasil;
}
function tugasNotulenHTML(j) {
  const t = j.tugas || {};
  return `<div class="card"><h2>Tugas pertemuan</h2><div class="list">${TUGAS.map(r => `<div class="it"><div class="grow"><small>${r[2]} ${r[1]}</small><b>${esc(t[r[0]] || '—')}</b></div></div>`).join('')}</div>
<div class="row" style="margin-top:6px"><button class="btn ghost" data-act="edit-tugas-saran" data-id="${j.id}">🔄 Saran bergilir</button><button class="btn ghost" data-act="edit-tugas" data-id="${j.id}">✏️ Ubah tugas</button></div>
<small class="muted">Saran bergilir memilih anggota yang paling lama tidak bertugas.</small></div>
<div class="card"><h2>Catatan pertemuan (notulen)</h2>${j.notulen ? `<p class="pre">${esc(j.notulen)}</p>` : '<p class="muted">Belum ada catatan.</p>'}
<div class="row"><button class="btn ghost" data-act="edit-notulen" data-id="${j.id}">✏️ ${j.notulen ? 'Ubah' : 'Tulis'} catatan</button><button class="btn" data-act="bagi-notulen" data-id="${j.id}">📤 Bagikan ke WA</button></div></div>`;
}
acts['edit-tugas-saran'] = d => guard(() => { const j = S.jadwal.find(x => x.id === d.id); if (!j) return; if (!members().length) { toast('Belum ada anggota'); return; } j.tugas = saranTugas(j); save(); render(); toast('Tugas diisi bergilir. Ketuk Ubah tugas untuk mengganti.'); });
acts['edit-tugas'] = d => guard(() => {
  const j = S.jadwal.find(x => x.id === d.id); if (!j) return; const t = j.tugas || {};
  form('Tugas Pertemuan', TUGAS.map(r => ({ k: r[0], label: r[1] + ' (boleh kosong)', value: t[r[0]], ph: 'nama anggota atau ustaz' })), o => { j.tugas = o; save(); render(); });
});
acts['edit-notulen'] = d => guard(() => {
  const j = S.jadwal.find(x => x.id === d.id); if (!j) return;
  form('Catatan Pertemuan', [{ k: 'n', label: 'Catatan / hasil kumpulan', type: 'textarea', rows: 8, value: j.notulen, ph: 'mis. Disepakati kumpulan berikutnya di rumah… Kas masuk… Hal lain…' }], o => { j.notulen = o.n; save(); render(); });
});
acts['bagi-notulen'] = d => {
  const j = S.jadwal.find(x => x.id === d.id); if (!j) return;
  const m = members(), n = (j.hadir || []).length, tt = tugasTeks(j);
  openExt('https://wa.me/?text=' + encodeURIComponent(`📝 *Catatan kumpulan Jamaah Yasin Tahlil & Arisan*\nDusun Bentong\n📅 ${tglId(j.tgl)}${j.tempat ? '\n📍 ' + j.tempat : ''}\n👥 Hadir: ${n} dari ${m.length}${m.length ? ' (' + Math.round(n / m.length * 100) + '%)' : ''}${S.iuran ? '\n💵 Iuran terkumpul: ' + rp(terkumpul(j)) : ''}${tt ? '\n\n' + tt : ''}${j.notulen ? '\n\n' + j.notulen : ''}`));
};

/* ---------- pengingat iuran massal ---------- */
acts['iuran-ingat'] = d => {
  const j = S.jadwal.find(x => x.id === d.id); if (!j) return;
  const bel = members().map(a => ({ a, k: Math.max(0, S.iuran - amtPaid(j, a.id)) })).filter(x => x.k > 0);
  if (!bel.length) { toast('Semua sudah lunas 👍'); return; }
  openExt('https://wa.me/?text=' + encodeURIComponent(`📣 *Pengingat iuran arisan*\nJamaah Yasin Tahlil & Arisan Dusun Bentong\nPertemuan ${tglId(j.tgl)}${j.tempat ? ' (' + j.tempat + ')' : ''}\nIuran per orang: ${rp(S.iuran)}\n\nBelum lunas (${bel.length} orang):\n${bel.map(x => `${x.a.no}. ${x.a.nama} – kurang ${rp(x.k)}`).join('\n')}\n\nMohon segera diselesaikan. Terima kasih 🙏`));
};

/* ---------- peringkat kehadiran ---------- */
let perPeringkat = 'tahun';
function peringkatData(per) {
  const now = new Date(), t = ymd(now), y = now.getFullYear(), mo = now.getMonth();
  const awalAkhir = per === 'bulan' ? [ymd(new Date(y, mo, 1)), ymd(new Date(y, mo + 1, 0))]
    : per === 'lalu' ? [ymd(new Date(y, mo - 1, 1)), ymd(new Date(y, mo, 0))]
    : per === 'tahun' ? [y + '-01-01', y + '-12-31'] : ['0000-00-00', '9999-12-31'];
  const js = S.jadwal.filter(j => j.tgl <= t && j.tgl >= awalAkhir[0] && j.tgl <= awalAkhir[1] && (j.hadir || []).length > 0);
  const rows = members().map(a => { const c = js.filter(j => (j.hadir || []).includes(a.id)).length; return { a, c, pct: js.length ? Math.round(c / js.length * 100) : 0 }; })
    .sort((x, y2) => y2.c - x.c || x.a.no - y2.a.no);
  return { js, rows };
}
const NAMA_PER = { bulan: 'Bulan ini', lalu: 'Bulan lalu', tahun: 'Tahun ini', semua: 'Semua waktu' };
function pgPeringkat() {
  const { js, rows } = peringkatData(perPeringkat), medal = ['🥇', '🥈', '🥉'];
  const sel = `<div class="card"><label class="fld"><span>Periode</span><select data-chg="peringkat-per">${Object.keys(NAMA_PER).map(k => `<option value="${k}" ${k === perPeringkat ? 'selected' : ''}>${NAMA_PER[k]}</option>`).join('')}</select></label></div>`;
  if (!js.length || !rows.length) return { t: 'Peringkat Kehadiran', back: '#/lainnya', html: sel + '<div class="card center"><p class="muted">Belum ada pertemuan dengan daftar hadir terisi pada periode ini.</p><a class="btn" href="#/lainnya/jadwal">Buka Jadwal</a></div>' };
  const penuh = rows.filter(r => r.c === js.length);
  return {
    t: 'Peringkat Kehadiran', back: '#/lainnya', html: sel + `<div class="card center"><span class="muted">${NAMA_PER[perPeringkat]} · ${js.length} pertemuan</span>${penuh.length ? `<p style="margin:6px 0 0">🌟 Hadir terus: <b>${penuh.map(r => esc(r.a.nama)).join(', ')}</b></p>` : ''}</div>
<div class="card"><h2>Anggota paling rajin</h2><div class="list">${rows.map((r, i) => `<div class="it"><div class="no">${i < 3 && r.c ? medal[i] : i + 1}</div><div class="grow"><b>${esc(r.a.nama)}</b><div class="bar"><i class="${lvl(r.pct)}" style="width:${r.pct}%"></i></div></div><div class="pc ${lvl(r.pct)}t">${r.c}/${js.length}<small>${r.pct}%</small></div></div>`).join('')}</div></div>
<button class="btn block" data-act="peringkat-bagi">📤 Bagikan peringkat ke WhatsApp</button>`
  };
}
chg['peringkat-per'] = (d, el) => { perPeringkat = el.value; render(); };
acts['peringkat-bagi'] = () => {
  const { js, rows } = peringkatData(perPeringkat); if (!js.length) return;
  const medal = ['🥇', '🥈', '🥉'];
  openExt('https://wa.me/?text=' + encodeURIComponent(`🏆 *Peringkat kehadiran jamaah*\nYasin Tahlil & Arisan Dusun Bentong\n${NAMA_PER[perPeringkat]} (${js.length} pertemuan)\n\n${rows.map((r, i) => `${i < 3 && r.c ? medal[i] : (i + 1) + '.'} ${r.a.nama} – ${r.c}/${js.length} (${r.pct}%)`).join('\n')}\n\nJazakumullah khairan atas kehadirannya 🤲`));
};

/* ---------- ekspor data (CSV, bisa dibuka di Excel / Google Sheets) ---------- */
const csvSel = v => { v = String(v ?? ''); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = rows => '﻿' + rows.map(r => r.map(csvSel).join(';')).join('\r\n');
async function simpanFile(nama, isi, mime) {
  try {
    const { Filesystem, Share } = P();
    if (isNative() && Filesystem && Share) {
      const r = await Filesystem.writeFile({ path: nama, data: isi, directory: 'CACHE', encoding: 'utf8' });
      await Share.share({ title: nama, text: nama, url: r.uri, dialogTitle: 'Simpan / kirim file' });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: mime || 'text/csv;charset=utf-8' })); a.download = nama; document.body.appendChild(a); a.click(); a.remove();
    }
  } catch (e) { toast('Gagal menyimpan file'); }
}
const EKS = {
  anggota: () => ['anggota', csv([['No', 'Nama', 'Keluarga', 'No HP', 'Alamat', 'Tanggal lahir'], ...members().map(a => [a.no, a.nama, a.keluarga || '', a.hp || '', a.alamat || '', a.lahir || ''])])],
  kas: () => ['kas', csv([['Tanggal', 'Akun', 'Jenis', 'Kategori', 'Keterangan', 'Jumlah'], ...[...S.kas].sort((a, b) => a.tgl.localeCompare(b.tgl)).map(k => [k.tgl, akunKas(k) === 'sosial' ? 'Dana Sosial' : 'Kas Jamaah', k.jenis === 'masuk' ? 'Masuk' : 'Keluar', k.kat || '', k.ket || '', k.jumlah])])],
  hadir: () => {
    const t = ymd(new Date()), js = S.jadwal.filter(j => j.tgl <= t && (j.hadir || []).length).sort((a, b) => a.tgl.localeCompare(b.tgl)), m = members();
    return ['kehadiran', csv([['No', 'Nama', ...js.map(j => j.tgl), 'Hadir', 'Persen'], ...m.map(a => { const c = js.filter(j => (j.hadir || []).includes(a.id)).length; return [a.no, a.nama, ...js.map(j => (j.hadir || []).includes(a.id) ? 1 : 0), c, js.length ? Math.round(c / js.length * 100) + '%' : '']; })])];
  },
  iuran: () => {
    const js = [...S.jadwal].sort((a, b) => a.tgl.localeCompare(b.tgl)), m = members();
    return ['iuran', csv([['No', 'Nama', ...js.map(j => j.tgl), 'Total'], ...m.map(a => { const v = js.map(j => amtPaid(j, a.id)); return [a.no, a.nama, ...v, v.reduce((x, y) => x + y, 0)]; })])];
  },
  pemenang: () => ['pemenang-arisan', csv([['Tanggal', 'Putaran', 'No', 'Nama', 'Uang diterima'], ...[...S.pemenang].sort((a, b) => a.tgl.localeCompare(b.tgl)).map(w => [w.tgl, w.putaran, w.no, w.nama, w.terima || 0])])]
};
function pgEkspor() {
  const b = (k, e, t, s) => `<div class="it"><div class="grow"><b>${e} ${t}</b><small>${s}</small></div><button class="btn ghost" data-act="ekspor" data-k="${k}">Simpan</button></div>`;
  return {
    t: 'Ekspor Data', back: '#/lainnya', html: `<div class="card list">${b('anggota', '👥', 'Daftar anggota', S.anggota.length + ' anggota')}${b('kas', '💰', 'Kas dan dana sosial', S.kas.length + ' transaksi')}${b('hadir', '📊', 'Tabel kehadiran', 'Per pertemuan dan persen')}${b('iuran', '💵', 'Iuran arisan', 'Per pertemuan dan total')}${b('pemenang', '🎡', 'Riwayat pemenang', S.pemenang.length + ' pemenang')}</div>
<p class="muted center">File berformat CSV. Buka dengan Excel atau Google Sheets, lalu simpan sebagai Excel atau PDF kalau perlu dicetak. Nomor HP dan alamat ikut diekspor, jadi simpan filenya dengan hati-hati.</p>`
  };
}
acts.ekspor = d => { const f = EKS[d.k]; if (!f) return; const [n, isi] = f(); simpanFile(`${n}-jamaah-bentong-${ymd(new Date())}.csv`, isi); };

/* ---------- daftar almarhum ---------- */
function pgAlmarhum() {
  const l = [...S.almarhum].sort((a, b) => a.nama.localeCompare(b.nama));
  return {
    t: 'Daftar Almarhum', back: '#/lainnya', html: `<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-alm">＋ Tambah nama</button></div>
<div class="card list">${l.length ? l.map(x => `<div class="it"><div class="grow"><b>${esc(x.nama)}</b>${x.ket ? `<small>${esc(x.ket)}</small>` : ''}${x.wafat ? `<small>Wafat: ${esc(tglPendek(x.wafat))}</small>` : ''}</div>
<button class="ib" data-act="edit-alm" data-id="${x.id}">✏️</button><button class="ib" data-act="del-alm" data-id="${x.id}">🗑</button></div>`).join('') : '<p class="muted center">Belum ada nama.</p>'}</div>
<p class="muted center">Nama-nama ini tampil di bagian atas Bacaan Tahlil. Tanggal wafat (boleh kosong) dipakai untuk pengingat peringatan.</p>`
  };
}
const formAlm = (x, onSave) => form(x ? 'Ubah Nama' : 'Tambah Nama Almarhum/ah', [
  { k: 'nama', label: 'Nama (mis. Bpk. … bin …)', value: x?.nama, req: 1 },
  { k: 'ket', label: 'Keterangan (boleh kosong)', value: x?.ket, ph: 'mis. ayah dari Bpk. …' },
  { k: 'wafat', label: 'Tanggal wafat (boleh kosong)', type: 'date', value: x?.wafat }], onSave);
acts['add-alm'] = () => guard(() => formAlm(null, o => { S.almarhum.push({ id: uid(), ...o }); save(); render(); }));
acts['edit-alm'] = d => guard(() => { const x = S.almarhum.find(y => y.id === d.id); if (x) formAlm(x, o => { Object.assign(x, o); save(); render(); }); });
acts['del-alm'] = d => guard(() => confirmBox('Hapus nama ini dari daftar?', () => { S.almarhum = S.almarhum.filter(y => y.id !== d.id); save(); render(); }, 'Hapus'));

/* ---------- kas dan dana sosial ---------- */
const KATEGORI = ['Iuran', 'Infaq kotak', 'Sumbangan', 'Konsumsi', 'Santunan', 'Perlengkapan', 'Lainnya'];
const NAMA_AKUN = { kas: 'Kas Jamaah', sosial: 'Dana Sosial' };
const akunKas = k => k.akun === 'sosial' ? 'sosial' : 'kas';
function saldoAkun(ak) {
  const l = S.kas.filter(k => akunKas(k) === ak), mi = l.filter(k => k.jenis === 'masuk').reduce((a, k) => a + k.jumlah, 0), ke = l.filter(k => k.jenis === 'keluar').reduce((a, k) => a + k.jumlah, 0);
  return { mi, ke, saldo: mi - ke };
}
function pgKas(ak) {
  ak = ak === 'sosial' ? 'sosial' : 'kas';
  const { mi, ke, saldo } = saldoAkun(ak), l = S.kas.filter(k => akunKas(k) === ak).sort((a, b) => b.tgl.localeCompare(a.tgl));
  const tab = (k, lb, h) => `<a href="#/lainnya/kas${h}" class="${ak === k ? 'on' : ''}">${lb}</a>`;
  return {
    t: 'Kas dan Dana Sosial', back: '#/lainnya', html: `<div class="seg">${tab('kas', '💰 Kas Jamaah', '')}${tab('sosial', '🤝 Dana Sosial', '/sosial')}</div>
<div class="card center"><span class="muted">Saldo ${NAMA_AKUN[ak]}</span><div class="saldo">${rp(saldo)}</div>
<div class="row" style="justify-content:center"><span class="in">⬆ ${rp(mi)}</span><span class="out">⬇ ${rp(ke)}</span></div>
${ak === 'sosial' ? '<p class="muted">Untuk infaq kotak, santunan, dan bantuan musibah.</p>' : ''}</div>
<div class="row sb" style="margin:0 0 10px"><a class="btn ghost" href="#/lainnya/laporan">🧾 Laporan</a><button class="btn" data-act="add-kas" data-ak="${ak}">＋ Catat transaksi</button></div>
<div class="card list">${l.length ? l.map(k => `<div class="it"><div class="grow"><b>${esc(k.ket || (k.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran'))}</b><small>${esc(tglPendek(k.tgl))}${k.kat ? ' · ' + esc(k.kat) : ''}</small></div>
<span class="${k.jenis === 'masuk' ? 'in' : 'out'}">${k.jenis === 'masuk' ? '+' : '−'}${rp(k.jumlah)}</span><button class="ib" data-act="del-kas" data-id="${k.id}">🗑</button></div>`).join('') : '<p class="muted center">Belum ada transaksi.</p>'}</div>`
  };
}
acts['add-kas'] = d => guard(() => form('Catat Transaksi ' + NAMA_AKUN[d.ak === 'sosial' ? 'sosial' : 'kas'], [
  { k: 'tgl', label: 'Tanggal', type: 'date', value: ymd(new Date()), req: 1 },
  { k: 'jenis', label: 'Jenis', type: 'select', value: 'masuk', options: [['masuk', 'Pemasukan'], ['keluar', 'Pengeluaran']] },
  { k: 'kat', label: 'Kategori', type: 'select', value: d.ak === 'sosial' ? 'Infaq kotak' : 'Iuran', options: KATEGORI.map(x => [x, x]) },
  { k: 'jumlah', label: 'Jumlah (Rp)', type: 'number', inputmode: 'numeric', req: 1 },
  { k: 'ket', label: 'Keterangan', ph: 'mis. Infaq kotak malam Jumat / beli konsumsi' }], o => {
  const n = parseInt(o.jumlah, 10); if (!(n > 0)) { toast('Jumlah harus lebih dari 0'); return false; }
  S.kas.push({ id: uid(), tgl: o.tgl, jenis: o.jenis, jumlah: n, ket: o.ket, kat: o.kat, akun: d.ak === 'sosial' ? 'sosial' : 'kas' }); save(); render();
}));
acts['del-kas'] = d => guard(() => confirmBox('Hapus transaksi ini?', () => { S.kas = S.kas.filter(k => k.id !== d.id); save(); render(); }, 'Hapus'));

/* ---------- santunan ---------- */
function pgSantunan() {
  const l = [...(S.santunan || [])].sort((a, b) => b.tgl.localeCompare(a.tgl)), tot = l.reduce((a, x) => a + (x.jumlah || 0), 0);
  return {
    t: 'Santunan', back: '#/lainnya', html: `<div class="card center"><span class="muted">Total santunan tercatat</span><div class="saldo">${rp(tot)}</div><span class="muted">${l.length} kali</span></div>
<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-santunan">＋ Catat santunan</button></div>
<div class="card list">${l.length ? l.map(x => `<div class="it"><div class="grow"><b>${esc(x.penerima)}</b><small>${esc(x.jenis)} · ${esc(tglPendek(x.tgl))}${x.ket ? ' · ' + esc(x.ket) : ''}</small></div>
${x.jumlah ? `<span class="out">${rp(x.jumlah)}</span>` : ''}<button class="ib" data-act="del-santunan" data-id="${x.id}">🗑</button></div>`).join('') : '<p class="muted center">Belum ada catatan santunan.</p>'}</div>`
  };
}
acts['add-santunan'] = () => guard(() => form('Catat Santunan', [
  { k: 'tgl', label: 'Tanggal', type: 'date', value: ymd(new Date()), req: 1 },
  { k: 'jenis', label: 'Jenis', type: 'select', value: 'Sakit', options: [['Sakit', 'Sakit'], ['Berduka', 'Berduka'], ['Musibah', 'Musibah'], ['Lainnya', 'Lainnya']] },
  { k: 'penerima', label: 'Penerima', req: 1, ph: 'mis. Bpk. Slamet' },
  { k: 'jumlah', label: 'Jumlah (Rp, boleh kosong)', type: 'number', inputmode: 'numeric' },
  { k: 'ket', label: 'Keterangan (boleh kosong)' },
  { k: 'catat', label: 'Catat juga sebagai pengeluaran Dana Sosial', type: 'checkbox', value: true }], o => {
  const n = Math.max(0, parseInt(o.jumlah, 10) || 0), id = uid();
  S.santunan.push({ id, tgl: o.tgl, jenis: o.jenis, penerima: o.penerima, jumlah: n, ket: o.ket });
  if (o.catat && n > 0) S.kas.push({ id: uid(), tgl: o.tgl, jenis: 'keluar', jumlah: n, kat: 'Santunan', akun: 'sosial', ket: `Santunan ${o.jenis.toLowerCase()}: ${o.penerima}`, ref: id });
  save(); render();
}));
acts['del-santunan'] = d => guard(() => confirmBox('Hapus catatan santunan ini? Pengeluaran Dana Sosial yang terkait ikut dihapus.', () => {
  S.santunan = S.santunan.filter(x => x.id !== d.id); S.kas = S.kas.filter(k => k.ref !== d.id); save(); render();
}, 'Hapus'));

/* ---------- laporan bulanan / akhir tahun ---------- */
const NAMA_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
let lapTh = new Date().getFullYear(), lapBln = 0;
const p2 = n => String(n).padStart(2, '0');
const inLap = tgl => !!tgl && tgl.startsWith(lapTh + (lapBln ? '-' + p2(lapBln) : ''));
function laporanData() {
  const t = ymd(new Date()), m = members();
  const js = S.jadwal.filter(j => inLap(j.tgl) && j.tgl <= t && (j.hadir || []).length > 0).sort((a, b) => a.tgl.localeCompare(b.tgl));
  const rows = m.map(a => { const c = js.filter(j => (j.hadir || []).includes(a.id)).length; return { a, c, pct: js.length ? Math.round(c / js.length * 100) : 0 }; });
  const tot = js.length && m.length ? Math.round(rows.reduce((x, r) => x + r.c, 0) / (js.length * m.length) * 100) : 0;
  const rajin = [...rows].sort((x, y) => y.pct - x.pct || x.a.no - y.a.no).filter(r => r.pct > 0).slice(0, 3);
  const menang = S.pemenang.filter(w => inLap(w.tgl)).sort((a, b) => a.tgl.localeCompare(b.tgl));
  const akun = ['kas', 'sosial'].map(ak => {
    const l = S.kas.filter(k => akunKas(k) === ak && inLap(k.tgl)), mi = l.filter(k => k.jenis === 'masuk').reduce((a, k) => a + k.jumlah, 0), ke = l.filter(k => k.jenis === 'keluar').reduce((a, k) => a + k.jumlah, 0), kat = {};
    l.forEach(k => { const key = (k.jenis === 'masuk' ? '+ ' : '− ') + (k.kat || 'Lainnya'); kat[key] = (kat[key] || 0) + k.jumlah; });
    return { ak, mi, ke, kat, akhir: saldoAkun(ak).saldo };
  });
  const san = (S.santunan || []).filter(x => inLap(x.tgl)).sort((a, b) => a.tgl.localeCompare(b.tgl));
  const alm = S.almarhum.filter(x => x.wafat && inLap(x.wafat));
  return { js, m, tot, rajin, menang, akun, san, alm };
}
const periodeLap = () => lapBln ? `${NAMA_BLN[lapBln - 1]} ${lapTh}` : `Tahun ${lapTh}`;
function laporanTeks() {
  const d = laporanData(), L = [];
  L.push(`🧾 *Laporan ${periodeLap()}*`, 'Jamaah Yasin Tahlil & Arisan Dusun Bentong', '');
  L.push(`👥 Anggota: ${d.m.length}`, `📅 Pertemuan tercatat: ${d.js.length}`, `✅ Rata-rata kehadiran: ${d.tot}%`);
  if (d.rajin.length) L.push('⭐ Paling rajin: ' + d.rajin.map(r => `${r.a.nama} (${r.pct}%)`).join(', '));
  L.push('', '🎡 *Arisan*');
  L.push(...(d.menang.length ? d.menang.map(w => `• ${tglPendek(w.tgl)}: No. ${w.no} ${w.nama}${w.terima ? ' (' + rp(w.terima) + ')' : ''}`) : ['• (belum ada pemenang)']));
  d.akun.forEach(a => { L.push('', `💰 *${NAMA_AKUN[a.ak]}*`, `Masuk ${rp(a.mi)} · Keluar ${rp(a.ke)}`); Object.keys(a.kat).sort().forEach(k => L.push(`  ${k}: ${rp(a.kat[k])}`)); L.push(`Saldo akhir: ${rp(a.akhir)}`); });
  if (d.san.length) { L.push('', '🤝 *Santunan*'); d.san.forEach(x => L.push(`• ${tglPendek(x.tgl)}: ${x.jenis} - ${x.penerima}${x.jumlah ? ' (' + rp(x.jumlah) + ')' : ''}`)); }
  if (d.alm.length) { L.push('', '🕊️ *Berpulang*'); d.alm.forEach(x => L.push(`• ${x.nama} (${tglPendek(x.wafat)})`)); }
  L.push('', 'Semoga amal ibadah kita diterima Allah SWT. Aamiin.');
  return L.join('\n');
}
function pgLaporan() {
  const yrs = new Set([new Date().getFullYear()]);
  [...S.jadwal, ...S.kas, ...S.pemenang, ...(S.santunan || [])].forEach(x => { if (x.tgl) yrs.add(+x.tgl.slice(0, 4)); });
  const ys = [...yrs].sort((a, b) => b - a), d = laporanData();
  let h = `<div class="card"><div class="row"><label class="fld grow" style="margin:0"><span>Tahun</span><select data-chg="lap-th">${ys.map(y => `<option ${y === lapTh ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
<label class="fld grow" style="margin:0"><span>Bulan</span><select data-chg="lap-bln"><option value="0" ${!lapBln ? 'selected' : ''}>Setahun penuh</option>${NAMA_BLN.map((n, i) => `<option value="${i + 1}" ${lapBln === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div></div>
<div class="card"><h2>Ringkasan ${esc(periodeLap())}</h2><div class="row sb"><span>Anggota</span><b>${d.m.length}</b></div><div class="row sb"><span>Pertemuan tercatat</span><b>${d.js.length}</b></div><div class="row sb"><span>Rata-rata kehadiran</span><b class="${lvl(d.tot)}t">${d.tot}%</b></div>
${d.rajin.length ? `<hr><span class="muted">⭐ Paling rajin hadir</span><div class="pills" style="margin-top:6px">${d.rajin.map(r => `<span class="pill">${esc(r.a.nama)} ${r.pct}%</span>`).join('')}</div>` : ''}</div>
<div class="card"><h2>🎡 Pemenang arisan (${d.menang.length})</h2><div class="list">${d.menang.length ? d.menang.map(w => `<div class="it"><div class="no">${w.no}</div><div class="grow"><b>${esc(w.nama)}</b><small>${esc(tglPendek(w.tgl))}${w.terima ? ' · ' + rp(w.terima) : ''}</small></div></div>`).join('') : '<p class="muted">Belum ada.</p>'}</div></div>`;
  d.akun.forEach(a => { h += `<div class="card"><h2>💰 ${NAMA_AKUN[a.ak]}</h2><div class="row sb"><span class="in">Masuk</span><b class="in">${rp(a.mi)}</b></div><div class="row sb"><span class="out">Keluar</span><b class="out">${rp(a.ke)}</b></div>
${Object.keys(a.kat).sort().map(k => `<div class="row sb muted"><span>${esc(k)}</span><span>${rp(a.kat[k])}</span></div>`).join('')}<hr><div class="row sb"><span>Saldo akhir</span><b>${rp(a.akhir)}</b></div></div>`; });
  h += `<div class="card"><h2>🤝 Santunan (${d.san.length})</h2>${d.san.length ? d.san.map(x => `<div class="row sb"><span>${esc(x.penerima)} <span class="muted">· ${esc(x.jenis)}</span></span><b>${x.jumlah ? rp(x.jumlah) : '-'}</b></div>`).join('') : '<p class="muted">Belum ada.</p>'}</div>`;
  if (d.alm.length) h += `<div class="card"><h2>🕊️ Berpulang</h2>${d.alm.map(x => `<p>${esc(x.nama)} <span class="muted">· ${esc(tglPendek(x.wafat))}</span></p>`).join('')}</div>`;
  h += '<button class="btn block" data-act="lap-bagi">📤 Bagikan laporan ke WhatsApp</button>';
  return { t: 'Laporan', back: '#/lainnya', html: h };
}
chg['lap-th'] = (d, el) => { lapTh = +el.value; render(); };
chg['lap-bln'] = (d, el) => { lapBln = +el.value; render(); };
acts['lap-bagi'] = () => openExt('https://wa.me/?text=' + encodeURIComponent(laporanTeks()));

/* ---------- jadwal sholat ---------- */
let sholatOff = 0;
async function jumatNotif() {
  const LN = P().LocalNotifications; if (!LN || !isNative()) return;
  try {
    await LN.cancel({ notifications: [{ id: 900001 }] });
    if (!S.set.malamJumat) return;
    let p = await LN.checkPermissions(); if (p.display !== 'granted') p = await LN.requestPermissions();
    if (p.display !== 'granted') return;
    await LN.schedule({ notifications: [{ id: 900001, title: 'Malam Jumat 🌙', body: 'Nanti malam Yasin dan tahlil. Jangan lupa hadir.', schedule: { on: { weekday: 5, hour: 17, minute: 30 }, allowWhileIdle: true } }] });
  } catch (e) { /* abaikan */ }
}
function pgSholat() {
  const d = new Date(); d.setDate(d.getDate() + sholatOff);
  const t = SHOLAT.hitung(d), now = new Date(), nx = sholatOff === 0 ? sholatNext(now) : null;
  const rows = [['subuh', 'Subuh'], ['terbit', 'Terbit'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
  return {
    t: 'Jadwal Sholat', back: '#/lainnya', html: `<div class="card center"><div class="row sb"><button class="ib" data-act="sholat-hari" data-d="-1">‹</button><div><b>${esc(d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</b><br><span class="muted">${esc(hijri(d))} H · ${SHOLAT.KOTA.nama}</span></div><button class="ib" data-act="sholat-hari" data-d="1">›</button></div>
${nx ? `<p class="badge" style="margin-top:8px">${nx.nama} ${SHOLAT.hhmm(nx.jam)} · ${lagi(nx.menit)}</p>` : ''}</div>
<div class="card list">${rows.map(r => `<div class="it"${nx && !nx.besok && nx.nama.toLowerCase() === r[0] ? ' style="background:var(--soft);border-radius:10px;padding-inline:8px"' : ''}><div class="grow"><b>${r[1]}</b></div><b style="font-size:1.2rem">${SHOLAT.hhmm(t[r[0]])}</b></div>`).join('')}</div>
<div class="card"><label class="chk"><input type="checkbox" data-chg="malamjumat" ${S.set.malamJumat ? 'checked' : ''}> Ingatkan setiap Kamis sore (malam Jumat), pukul 17.30</label></div>
<p class="muted center">Dihitung di HP dengan metode Kemenag RI (Subuh 20°, Isya 18°, ihtiyati 2 menit) untuk Ponorogo. Bisa selisih 1–2 menit dari jadwal masjid.</p>`
  };
}
acts['sholat-hari'] = d => { sholatOff += +d.d; render(); };
chg.malamjumat = (d, el) => { S.set.malamJumat = el.checked; save(); jumatNotif(); toast(el.checked ? 'Pengingat malam Jumat aktif' : 'Pengingat dimatikan'); };

/* ---------- galeri ---------- */
function pgGaleri() {
  return {
    t: 'Galeri Foto', back: '#/lainnya', html: `<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-foto">📷 Tambah foto</button></div>
<input type="file" id="fileFoto" accept="image/*" hidden data-chg="foto"><div id="gal" class="grid"><p class="muted">Memuat…</p></div>`,
    after: async () => {
      try { galCache = (await DB.all()).sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id.localeCompare(a.id)); } catch (e) { galCache = []; }
      const g = $('#gal'); if (!g) return;
      g.innerHTML = galCache.length ? galCache.map(f => `<img src="${f.data}" alt="${esc(f.ket)}" data-act="lihat-foto" data-id="${f.id}">`).join('') : '<p class="muted" style="grid-column:1/-1;text-align:center">Belum ada foto.</p>';
    }
  };
}
acts['add-foto'] = () => guard(() => $('#fileFoto').click());
function resizeImg(file, max) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
chg.foto = async (d, el) => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  try {
    const url = await resizeImg(f, 900);
    form('Keterangan foto', [{ k: 'ket', label: 'Keterangan (boleh kosong)', ph: 'mis. Kumpulan di rumah Bpk. …' }], async o => {
      await DB.put({ id: uid(), tgl: ymd(new Date()), ket: o.ket, data: url }); render();
    });
  } catch (e) { toast('Foto gagal dibaca'); }
};
acts['lihat-foto'] = d => {
  const f = galCache.find(x => x.id === d.id); if (!f) return;
  modal(`<img class="full" src="${f.data}" alt=""><p class="center">${esc(f.ket || '')}</p><p class="muted center">${esc(tglPendek(f.tgl))}</p>
<div class="row end"><button class="btn warn" data-act="del-foto" data-id="${f.id}">Hapus</button><button class="btn ghost" data-act="close">Tutup</button></div>`);
};
acts['del-foto'] = d => guard(() => confirmBox('Hapus foto ini?', async () => { await DB.del(d.id); render(); }, 'Hapus'));

/* ---------- link ---------- */
function pgLink() {
  return {
    t: 'Grup & Link', back: '#/lainnya', html: `<div class="row end" style="margin:0 0 10px"><button class="btn" data-act="add-link">＋ Tambah link</button></div>
<div class="card list">${S.links.length ? S.links.map(l => `<div class="it"><div class="grow"><b>${esc(l.label)}</b><small>${l.url ? esc(l.url) : 'belum diisi – ketuk ✏️'}</small></div>
${l.url ? `<a class="btn" target="_blank" rel="noopener" href="${esc(fixUrl(l.url))}">Buka</a>` : ''}
<button class="ib" data-act="edit-link" data-id="${l.id}">✏️</button><button class="ib" data-act="del-link" data-id="${l.id}">🗑</button></div>`).join('') : '<p class="muted center">Belum ada link.</p>'}</div>
<p class="muted center">Contoh: https://chat.whatsapp.com/xxxx (link undangan grup WhatsApp)</p>`
  };
}
const formLink = (l, onSave) => form(l ? 'Ubah Link' : 'Tambah Link', [
  { k: 'label', label: 'Nama link', value: l?.label, req: 1, ph: 'mis. Grup WhatsApp Jamaah' },
  { k: 'url', label: 'Alamat link (URL)', type: 'url', value: l?.url, ph: 'https://chat.whatsapp.com/…' }], onSave);
acts['add-link'] = () => guard(() => formLink(null, o => { S.links.push({ id: uid(), label: o.label, url: fixUrl(o.url) }); save(); render(); }));
acts['edit-link'] = d => guard(() => { const l = S.links.find(x => x.id === d.id); if (l) formLink(l, o => { l.label = o.label; l.url = fixUrl(o.url); save(); render(); }); });
acts['del-link'] = d => guard(() => confirmBox('Hapus link ini?', () => { S.links = S.links.filter(x => x.id !== d.id); save(); render(); }, 'Hapus'));

/* ---------- saran ---------- */
function pgSaran() {
  return {
    t: 'Kotak Saran', back: '#/lainnya', html: `<div class="card"><p>Punya saran, kritik, atau usulan untuk jamaah / aplikasi? Tulis di sini, lalu kirim lewat WhatsApp ke pengelola (<b>0856-0498-7866</b>).</p>
<label class="fld"><span>Nama (boleh dikosongkan)</span><input id="sn" autocomplete="off"></label>
<label class="fld"><span>Saran / pesan</span><textarea id="sp" rows="6" placeholder="Tulis saran Anda…"></textarea></label>
<div class="row end"><button class="btn ghost" data-act="salin-saran">Salin</button><button class="btn" data-act="kirim-saran">📤 Kirim lewat WhatsApp</button></div></div>`
  };
}
const teksSaran = () => {
  const p = ($('#sp').value || '').trim(); if (!p) { toast('Tulis dulu sarannya'); return ''; }
  return `Saran untuk Jamaah Yasin Tahlil & Arisan Dusun Bentong (aplikasi v${APP_VERSION})\nDari: ${($('#sn').value || '').trim() || '(tanpa nama)'}\n\n${p}`;
};
acts['kirim-saran'] = () => { const t = teksSaran(); if (t) openExt(`https://wa.me/${NOMOR_SARAN}?text=${encodeURIComponent(t)}`); };
acts['salin-saran'] = async () => { const t = teksSaran(); if (!t) return; try { await navigator.clipboard.writeText(t); toast('Pesan disalin'); } catch (e) { toast('Gagal menyalin'); } };

/* ---------- cadangan data ---------- */
function pgBackup() {
  return {
    t: 'Cadangan Data', back: '#/lainnya', html: `<div class="card"><h2>Simpan cadangan</h2><p class="muted">Data jamaah tersimpan di HP ini. Buat cadangan secara berkala, lalu kirim ke WhatsApp / Google Drive agar aman bila ganti HP.</p>
<label class="chk"><input type="checkbox" id="bkfoto" checked> Sertakan foto galeri</label>
<button class="btn block" data-act="export">💾 Buat &amp; bagikan cadangan</button></div>
<div class="card"><h2>Pulihkan dari cadangan</h2><p class="muted">Memilih file cadangan akan <b>mengganti</b> semua data di HP ini.</p>
<button class="btn block ghost" data-act="import">📂 Pilih file cadangan</button><input type="file" id="fileImp" accept=".json,application/json" hidden data-chg="imp"></div>
<div class="card"><h2>Hapus semua data</h2><p class="muted">Mengembalikan aplikasi ke kondisi awal.</p><button class="btn block warn" data-act="hapus-semua">🗑 Hapus semua data</button></div>`
  };
}
acts.export = async () => {
  try {
    const inc = $('#bkfoto') && $('#bkfoto').checked;
    const pack = { app: 'jamaah-bentong', versi: APP_VERSION, tgl: new Date().toISOString(), data: S, foto: inc ? await DB.all() : [] };
    const json = JSON.stringify(pack), name = `backup-jamaah-${ymd(new Date())}.json`;
    const { Filesystem, Share } = P();
    if (isNative() && Filesystem && Share) {
      const r = await Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      await Share.share({ title: 'Cadangan Jamaah Bentong', text: 'File cadangan data Jamaah Bentong', url: r.uri, dialogTitle: 'Simpan / kirim cadangan' });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
    }
  } catch (e) { toast('Gagal membuat cadangan'); }
};
acts.import = () => guard(() => $('#fileImp').click());
chg.imp = (d, el) => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    let pk; try { pk = JSON.parse(fr.result); } catch (e) { }
    if (!pk || pk.app !== 'jamaah-bentong' || !pk.data) { toast('File bukan cadangan Jamaah Bentong'); return; }
    confirmBox(`Ganti semua data dengan cadangan tanggal ${String(pk.tgl || '').slice(0, 10)} (versi ${pk.versi || '?'})?`, async () => {
      const d0 = DEF(), keepSync = S.sync; S = Object.assign(d0, pk.data); S.set = Object.assign(DEF().set, pk.data.set || {}); S.sync = keepSync;
      save();
      if (Array.isArray(pk.foto)) { await DB.clear(); for (const o of pk.foto) await DB.put(o); }
      unlocked = false; toast('Data berhasil dipulihkan'); reschedAll(); render();
    }, 'Ya, pulihkan');
  };
  fr.readAsText(f);
};
acts['hapus-semua'] = () => guard(() => confirmBox('Yakin hapus SEMUA data (anggota, kas, jadwal, foto, dll.)? Tindakan ini tidak bisa dibatalkan.', async () => {
  for (const j of S.jadwal) { j.ingat = false; await jadwalNotif(j); }
  localStorage.removeItem(KEY); try { await DB.clear(); } catch (e) { }
  S = DEF(); unlocked = false; wheel.ang = 0; wheel.pending = null; toast('Semua data dihapus'); nav('beranda'); render();
}, 'Hapus semua'));

/* ---------- PIN ---------- */
function pgPin() {
  return {
    t: 'PIN Pengurus', back: '#/lainnya', html: `<div class="card"><p>Dengan PIN, <b>hanya pengurus</b> yang bisa mengubah data (anggota, visi/misi, kas, jadwal, pemenang arisan, dll.). Anggota lain tetap bisa membaca Yasin/Tahlil dan melihat data.</p>
<p>Status: <b>${S.pinHash ? (unlocked ? '🔓 PIN aktif – mode pengurus terbuka' : '🔒 PIN aktif – terkunci') : 'Belum ada PIN (semua orang bisa mengubah data)'}</b></p>
${S.pinHash ? `<div class="row"><button class="btn" data-act="pin-ubah">Ubah PIN</button><button class="btn ghost" data-act="pin-hapus">Hapus PIN</button>${unlocked ? '<button class="btn ghost" data-act="lock">Kunci sekarang</button>' : ''}</div>`
        : '<button class="btn" data-act="pin-baru">Atur PIN</button>'}
<p class="muted" style="margin-top:12px">Jika lupa PIN: pulihkan dari file cadangan yang dibuat sebelum PIN diatur, atau hapus data aplikasi lewat Pengaturan HP (data akan hilang).</p></div>`
  };
}
function formPinBaru() {
  form('Atur PIN (4–6 angka)', [
    { k: 'a', label: 'PIN baru', type: 'password', inputmode: 'numeric', max: 6, req: 1 },
    { k: 'b', label: 'Ulangi PIN', type: 'password', inputmode: 'numeric', max: 6, req: 1 }], async o => {
    if (!/^\d{4,6}$/.test(o.a)) { toast('PIN harus 4–6 angka'); return false; }
    if (o.a !== o.b) { toast('PIN tidak sama'); return false; }
    S.pinHash = await hashPin(o.a); save(); unlocked = true; toast('PIN diatur'); updateLock(); render();
  });
}
acts['pin-baru'] = () => formPinBaru();
acts['pin-ubah'] = () => guard(formPinBaru);
acts['pin-hapus'] = () => guard(() => confirmBox('Hapus PIN? Semua orang bisa mengubah data.', () => { S.pinHash = null; save(); toast('PIN dihapus'); updateLock(); render(); }, 'Hapus PIN'));

/* ---------- tentang ---------- */
function pgTentang() {
  return {
    t: 'Tentang', back: '#/lainnya', html: `<img class="logo" src="logo.jpg" alt="Jamaah Yasin Tahlil dan Arisan"><p class="muted center">Dusun Bentong, Desa Semanding, Kec. Kauman, Ponorogo</p>
<div class="card center"><h2>Versi ${esc(APP_VERSION)}</h2><p>Dibuat oleh <b>Bapak Deni</b></p></div>
<div class="card"><h2>Pengaturan tampilan</h2>
<label class="chk"><input type="checkbox" data-chg="big" ${S.set.big ? 'checked' : ''}> Huruf besar di seluruh aplikasi</label>
<label class="chk"><input type="checkbox" data-chg="suara" ${S.set.suara ? 'checked' : ''}> Ucapkan nama pemenang arisan dengan suara</label>
<label class="chk"><input type="checkbox" data-chg="dark" ${S.set.dark ? 'checked' : ''}> Mode gelap</label>
<label class="fld"><span>Koreksi tanggal Hijriah (jika beda dengan kalender setempat)</span><select data-chg="hijri"><option value="-1" ${S.set.hijriAdj === -1 ? 'selected' : ''}>Mundur 1 hari</option><option value="0" ${!S.set.hijriAdj ? 'selected' : ''}>Standar</option><option value="1" ${S.set.hijriAdj === 1 ? 'selected' : ''}>Maju 1 hari</option></select></label></div>
<div class="card"><h2>Riwayat versi</h2>${CHANGELOG.map(c => `<p><b>Versi ${esc(c.v)}</b> <span class="muted">· ${esc(c.tgl)}</span></p><ul style="margin:.2rem 0 .8rem;padding-left:1.2rem">${c.catatan.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>
<div class="card"><h2>Sumber teks</h2><p class="muted">Teks Arab Al-Qur'an: The Noble Qur'an Encyclopedia. Terjemah Indonesia: Kementerian Agama RI. Transliterasi Latin: Tanzil.net (disesuaikan). Paket data quran-json (CC BY-SA 4.0). Font Arab: Amiri (SIL OFL). Doa/dzikir tahlil disusun dari bacaan umum dan sebaiknya dikoreksi oleh ustaz setempat.</p></div>`
  };
}
chg.suara = (d, el) => { S.set.suara = el.checked; save(); if (el.checked) ucap('Suara pemenang arisan aktif'); };
chg.big = (d, el) => { S.set.big = el.checked; save(); render(); };
chg.dark = (d, el) => { S.set.dark = el.checked; save(); applyTheme(); };
chg.hijri = (d, el) => { S.set.hijriAdj = parseInt(el.value, 10) || 0; save(); toast('Tersimpan'); };

/* ================= SINKRON DATA ================= */
const SHARED = ['visi', 'misi', 'pengurus', 'anggota', 'links', 'iuran', 'putaran', 'pemenang', 'kas', 'jadwal', 'pengumuman', 'infoDesa', 'tuanRumah', 'tuanIdx', 'almarhum', 'satuKeluarga', 'santunan'];
const syncRepo = () => (S.sync.repo || (window.JB_CONFIG && JB_CONFIG.REPO) || '').trim();
const syncBranch = () => (S.sync.branch || (window.JB_CONFIG && JB_CONFIG.BRANCH) || 'main').trim();
const rawUrl = () => `https://raw.githubusercontent.com/${syncRepo()}/${syncBranch()}/data/jamaah.json`;
const apiUrl = () => `https://api.github.com/repos/${syncRepo()}/contents/data/jamaah.json`;
const tglJam = ms => { try { return new Date(ms).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
const mergeById = (olds, news) => news.map(n => ({ ...(olds.find(o => o.id === n.id) || {}), ...n }));
const b64 = str => { let bin = ''; new TextEncoder().encode(str).forEach(c => { bin += String.fromCharCode(c); }); return btoa(bin); };
const syncCard = () => roMode() ? `<div class="card row sb"><span class="muted">👁 Mode Anggota<br>Data per ${S.sync.rev ? esc(tglJam(S.sync.rev)) : 'belum ada'}</span><button class="btn ghost" data-act="sync-now">🔄 Perbarui</button></div>` : '';

function buildPackage() {
  const o = S.sync.opt, d = {};
  SHARED.forEach(k => { d[k] = JSON.parse(JSON.stringify(S[k])); });
  if (!o.hp) d.anggota.forEach(a => { delete a.hp; delete a.alamat; });
  if (!o.lahir) d.anggota.forEach(a => { delete a.lahir; });
  if (!o.kas) delete d.kas;
  if (!o.iuran) d.jadwal.forEach(j => { delete j.bayar; delete j.cicil; delete j.hadir; });
  return { app: 'jamaah-bentong-sync', skema: 1, rev: Date.now(), versiApp: APP_VERSION, opt: { ...o }, data: d };
}
async function applyPackage(pkg, force) {
  if (!pkg || pkg.app !== 'jamaah-bentong-sync' || !pkg.data) throw new Error('Format data tidak dikenali');
  if (!pkg.rev) return 'kosong';
  if (!force && pkg.rev <= S.sync.rev) return 'terbaru';
  const d = pkg.data, ro = roMode();
  for (const j of S.jadwal) await jadwalNotif({ ...j, ingat: false });
  SHARED.forEach(k => {
    if (!(k in d)) return;
    S[k] = (!ro && (k === 'anggota' || k === 'jadwal')) ? mergeById(S[k], d[k]) : d[k];
  });
  S.sync.rev = pkg.rev; S.sync.last = Date.now();
  const ask = !S.sync.askedNotif; S.sync.askedNotif = true; save();
  S.jadwal.forEach((j, i) => jadwalNotif(j, ask && i === 0));
  return 'ok';
}
async function ambilData(force) {
  if (!syncRepo()) throw new Error('Alamat sinkron belum diatur. Hubungi pengurus.');
  let r; try { r = await fetch(rawUrl() + '?t=' + Date.now(), { cache: 'no-store' }); } catch (e) { throw new Error('Tidak ada koneksi internet'); }
  if (r.status === 404) return 'kosong';
  if (!r.ok) throw new Error('Gagal mengambil data (kode ' + r.status + ')');
  let pkg; try { pkg = await r.json(); } catch (e) { throw new Error('Isi data rusak'); }
  return applyPackage(pkg, force);
}
const hasilMsg = s => ({ ok: 'Data berhasil diperbarui dari pengurus', terbaru: 'Data sudah yang terbaru', kosong: 'Pengurus belum menerbitkan data' }[s]);
let syncing = false;
acts['sync-now'] = async () => {
  if (syncing) return; syncing = true; toast('Memeriksa data terbaru…');
  try { const s = await ambilData(false); toast(hasilMsg(s)); if (s === 'ok') render(); } catch (e) { toast(e.message); }
  syncing = false;
};
acts['sync-auto'] = async () => {
  if (syncing) return; syncing = true;
  try { if (await ambilData(false) === 'ok') { toast('Data terbaru dari pengurus sudah dimuat'); render(); } } catch (e) { /* diam saja bila offline */ }
  syncing = false;
};

/* --- menerbitkan (pengurus) --- */
const ghErr = c => new Error(c === 401 ? 'Kunci akses GitHub salah atau sudah kedaluwarsa' : (c === 403 || c === 404) ? 'Tidak punya izin ke repository (cek kunci akses dan nama repository)' : 'GitHub menolak (kode ' + c + ')');
acts['sync-terbit'] = () => guard(async () => {
  const tok = localStorage.getItem('jb_token');
  if (!syncRepo()) { toast('Isi nama repository dulu'); return acts['sync-set'](); }
  if (!tok) { toast('Isi kunci akses GitHub dulu'); return acts['sync-set'](); }
  if (syncing) return; syncing = true; toast('Menerbitkan data…');
  try {
    const pkg = buildPackage(), H = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' };
    let g; try { g = await fetch(apiUrl() + '?ref=' + encodeURIComponent(syncBranch()) + '&t=' + Date.now(), { headers: H, cache: 'no-store' }); } catch (e) { throw new Error('Tidak ada koneksi internet'); }
    let sha; if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404) throw ghErr(g.status);
    const body = { message: 'Perbarui data jamaah ' + ymd(new Date()), content: b64(JSON.stringify(pkg)), branch: syncBranch() };
    if (sha) body.sha = sha;
    const r = await fetch(apiUrl(), { method: 'PUT', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw ghErr(r.status);
    S.sync.rev = pkg.rev; S.sync.last = Date.now(); save(); toast('✅ Data diterbitkan. Anggota tinggal menekan Perbarui.'); render();
  } catch (e) { toast(e.message); }
  syncing = false;
});
acts['sync-file'] = () => guard(async () => {
  try {
    const pkg = buildPackage(), json = JSON.stringify(pkg), name = `data-jamaah-${ymd(new Date())}.json`, { Filesystem, Share } = P();
    if (isNative() && Filesystem && Share) {
      const r = await Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      await Share.share({ title: 'Data Jamaah Bentong', text: 'Data terbaru dari pengurus. Buka di aplikasi: Lainnya > Sinkron Data > Buka file data.', url: r.uri, dialogTitle: 'Kirim ke anggota' });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click();
    }
    S.sync.rev = pkg.rev; save();
  } catch (e) { toast('Gagal membuat file data'); }
});
acts['sync-pilih'] = () => roMode() ? $('#fileSync').click() : guard(() => $('#fileSync').click());
chg['sync-imp'] = (d, el) => {
  const f = el.files && el.files[0]; el.value = ''; if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    let pkg; try { pkg = JSON.parse(fr.result); } catch (e) { }
    if (!pkg || pkg.app !== 'jamaah-bentong-sync' || !pkg.data) { toast('File ini bukan data dari pengurus'); return; }
    const lama = pkg.rev && pkg.rev < S.sync.rev;
    confirmBox((lama ? '⚠ File ini LEBIH LAMA dari data di HP ini.\n' : '') + `Ganti data di HP ini dengan data pengurus tanggal ${tglJam(pkg.rev)}?`, async () => {
      try { const s = await applyPackage(pkg, true); toast(s === 'kosong' ? 'File data masih kosong' : 'Data berhasil dimuat'); render(); } catch (e) { toast(e.message); }
    }, 'Ya, ganti data');
  };
  fr.readAsText(f);
};
chg['sync-opt'] = (d, el) => guard(() => { S.sync.opt[d.k] = el.checked; save(); });
acts['sync-set'] = () => guard(() => form('Pengaturan GitHub', [
  { k: 'repo', label: 'Nama repository (pemilik/nama), mis. deni123/jamaah-bentong', value: syncRepo(), req: 1 },
  { k: 'branch', label: 'Cabang (branch)', value: syncBranch() },
  { k: 'tok', label: localStorage.getItem('jb_token') ? 'Kunci akses GitHub (kosongkan jika tidak diubah)' : 'Kunci akses GitHub (token)', type: 'password' }], o => {
  if (!/^[\w.-]+\/[\w.-]+$/.test(o.repo)) { toast('Format harus pemilik/nama'); return false; }
  S.sync.repo = o.repo; S.sync.branch = o.branch || 'main';
  if (o.tok) { try { localStorage.setItem('jb_token', o.tok.trim()); } catch (e) { } }
  save(); toast('Tersimpan'); render();
}));
acts['sync-hapus-token'] = () => { try { localStorage.removeItem('jb_token'); } catch (e) { } toast('Kunci akses dihapus dari HP ini'); render(); };

/* --- peran --- */
acts['mode-anggota'] = () => confirmBox('Jadikan HP ini Mode Anggota?\nHP ini hanya bisa melihat dan akan mengikuti data pengurus. Perubahan yang dibuat di HP ini akan tertimpa saat data diperbarui.', () => {
  S.sync.mode = 'anggota'; S.sync.asked = true; unlocked = false; save(); updateLock(); render(); acts['sync-now']();
}, 'Ya, mode Anggota');
acts['mode-pengurus'] = () => {
  const go = () => { S.sync.mode = 'pengurus'; S.sync.asked = true; save(); toast('Mode Pengurus aktif'); updateLock(); render(); };
  if (!S.pinHash) { confirmBox('Ganti ke Mode Pengurus? HP ini akan bisa mengubah data.', go, 'Ya, Pengurus'); return; }
  form('PIN pengurus', [{ k: 'pin', label: 'Masukkan PIN pengurus', type: 'password', inputmode: 'numeric', req: 1, max: 6 }], async o => {
    if (await hashPin(o.pin) === S.pinHash) { unlocked = true; go(); return; }
    toast('PIN salah'); return false;
  }, { saveLabel: 'Buka' });
};
function askRole() {
  modal(`<h3>Selamat datang 👋</h3><p>HP ini dipakai sebagai apa?</p>
<button class="btn block" data-act="role-anggota">👥 Anggota jamaah<small>Hanya melihat. Data mengikuti pengurus.</small></button>
<div style="height:10px"></div>
<button class="btn block ghost" data-act="role-pengurus">✍️ Pengurus<small>Mengelola dan mengubah data.</small></button>
<p class="muted" style="margin-top:10px">Bisa diganti nanti di Lainnya › Sinkron Data.</p>`);
  $('#modal').onclick = null;
}
acts['role-anggota'] = () => { S.sync.mode = 'anggota'; S.sync.asked = true; save(); closeModal(); updateLock(); render(); acts['sync-now'](); };
acts['role-pengurus'] = () => { S.sync.mode = 'pengurus'; S.sync.asked = true; save(); closeModal(); updateLock(); toast('Sebaiknya atur PIN di Lainnya › PIN Pengurus'); render(); };

function pgSinkron() {
  const ro = roMode(), sy = S.sync, repo = syncRepo(), tok = !!localStorage.getItem('jb_token');
  const peran = `<div class="card"><h2>Peran HP ini</h2><p><b>${ro ? '👁 Anggota: hanya melihat, mengikuti data pengurus' : '✍️ Pengurus: bisa mengubah data'}</b></p>
<p class="muted">Data per: ${sy.rev ? esc(tglJam(sy.rev)) : 'belum ada'}</p>
<button class="btn ghost" data-act="${ro ? 'mode-pengurus' : 'mode-anggota'}">${ro ? 'Ganti ke mode Pengurus' : 'Ganti ke mode Anggota'}</button></div>
<input type="file" id="fileSync" accept=".json,application/json" hidden data-chg="sync-imp">`;
  if (ro) return {
    t: 'Sinkron Data', back: '#/lainnya', html: peran + `<div class="card"><h2>Ikuti data pengurus</h2>
<button class="btn block" data-act="sync-now">🔄 Perbarui data sekarang</button>
<p class="muted">Aplikasi juga memeriksa sendiri setiap dibuka, bila ada internet. Setelah pengurus menerbitkan data, bisa tertunda beberapa menit sebelum muncul.</p><hr>
<p>Tidak ada internet? Simpan file data yang dikirim pengurus di WhatsApp, lalu buka di sini:</p>
<button class="btn block ghost" data-act="sync-pilih">📂 Buka file data pengurus</button></div>`
  };
  const ck = (k, l) => `<label class="chk"><input type="checkbox" data-chg="sync-opt" data-k="${k}" ${sy.opt[k] ? 'checked' : ''}> ${l}</label>`;
  return {
    t: 'Sinkron Data', back: '#/lainnya', html: peran + `<div class="card"><h2>Data yang dibagikan ke anggota</h2>
<p class="muted">Nama, nomor urut, visi/misi, pengurus, pengumuman, jadwal, hasil undian, dan daftar almarhum selalu ikut. Pilih tambahan:</p>
${ck('kas', 'Kas jamaah')}${ck('iuran', 'Status iuran dan daftar hadir')}${ck('lahir', 'Tanggal lahir anggota')}${ck('hp', 'Nomor HP dan alamat anggota')}
<p class="muted">File data di GitHub bisa dibaca siapa saja yang tahu alamatnya. Biarkan nomor HP dan alamat tidak dicentang kecuali perlu.</p></div>
<div class="card"><h2>Kirim ke anggota</h2>
<button class="btn block" data-act="sync-terbit">☁️ Terbitkan lewat GitHub<small>Anggota tinggal menekan Perbarui</small></button>
<div style="height:10px"></div>
<button class="btn block ghost" data-act="sync-file">📤 Bagikan file lewat WhatsApp<small>Anggota membuka file itu di aplikasi</small></button></div>
<div class="card"><h2>Pengaturan GitHub</h2>
<p class="muted">Repository: <b>${repo ? esc(repo) : 'belum diatur'}</b><br>Kunci akses: <b>${tok ? 'sudah diisi' : 'belum diisi'}</b></p>
<div class="row"><button class="btn ghost" data-act="sync-set">Atur repository dan kunci</button>${tok ? '<button class="btn ghost" data-act="sync-hapus-token">Hapus kunci</button>' : ''}</div>
${repo ? `<p class="muted" style="margin-top:10px">Alamat data anggota:</p><p class="mono">${esc(rawUrl())}</p>` : ''}
<details><summary>Cara membuat kunci akses (sekali saja)</summary>
<ol style="padding-left:1.2rem">
<li>Buka github.com, masuk, lalu ketuk foto profil › Settings › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token.</li>
<li>Repository access: pilih Only select repositories, lalu pilih repository jamaah ini.</li>
<li>Permissions › Repository permissions › Contents: pilih Read and write.</li>
<li>Expiration: pilih yang paling lama. Ketuk Generate token, lalu salin tulisan github_pat_…</li>
<li>Kembali ke sini, ketuk Atur repository dan kunci, isi nama repository dan tempel kunci. Kunci hanya disimpan di HP ini dan tidak ikut cadangan.</li></ol></details></div>`
  };
}

/* ---------- mulai ---------- */
function reschedAll(ask) { S.jadwal.forEach(j => jadwalNotif(j, !!ask)); }
render();
setTimeout(() => reschedAll(false), 1500);
if (!S.sync.asked) askRole();
else if (roMode()) setTimeout(() => acts['sync-auto'](), 1200);
if ('serviceWorker' in navigator && !isNative() && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
