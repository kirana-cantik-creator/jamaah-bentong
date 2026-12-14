'use strict';
/* Waktu sholat dihitung di HP (tanpa internet), metode Kemenag RI:
   Subuh 20°, Isya 18°, Ashar mazhab Syafi'i, ihtiyati +2 menit (Terbit -2 menit).
   Lokasi bawaan: Ponorogo. Selisih 1-2 menit dengan jadwal masjid/Kemenag wajar. */
window.SHOLAT = (function () {
  const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R), tan = d => Math.tan(d * R);
  const asin = x => Math.asin(x) / R, acos = x => Math.acos(x) / R, atan2 = (y, x) => Math.atan2(y, x) / R;
  const fix = (a, m) => { a = a - m * Math.floor(a / m); return a < 0 ? a + m : a; };
  const julian = (y, m, d) => { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };
  function sunPos(jd) {
    const D = jd - 2451545.0, g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
  }
  const KOTA = { nama: 'Ponorogo', lat: -7.8650, lon: 111.4620, tz: 7 };
  function hitung(date, kota) {
    kota = kota || KOTA;
    const jd0 = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - kota.lon / (15 * 24);
    const mid = t => fix(12 - sunPos(jd0 + t).eqt, 24);
    const sudut = (ang, t, ccw) => {
      const dec = sunPos(jd0 + t).decl, noon = mid(t);
      const v = (-sin(ang) - sin(dec) * sin(kota.lat)) / (cos(dec) * cos(kota.lat));
      const h = acos(Math.max(-1, Math.min(1, v))) / 15; return noon + (ccw ? -h : h);
    };
    const asr = (f, t) => { const dec = sunPos(jd0 + t).decl, ang = -Math.atan(1 / (f + tan(Math.abs(kota.lat - dec)))) / R; return sudut(ang, t, false); };
    let T = { subuh: 5, terbit: 6, dzuhur: 12, ashar: 13, maghrib: 18, isya: 18 };
    for (let i = 0; i < 2; i++) {
      const t = k => T[k] / 24;
      T = { subuh: sudut(20, t('subuh'), true), terbit: sudut(0.833, t('terbit'), true), dzuhur: mid(t('dzuhur')),
        ashar: asr(1, t('ashar')), maghrib: sudut(0.833, t('maghrib'), false), isya: sudut(18, t('isya'), false) };
    }
    const adj = kota.tz - kota.lon / 15, out = {};
    const ih = { subuh: 2, terbit: -2, dzuhur: 2, ashar: 2, maghrib: 2, isya: 2 };
    Object.keys(T).forEach(k => { out[k] = fix(T[k] + adj + ih[k] / 60, 24); });
    return out;   // jam desimal (waktu setempat)
  }
  const hhmm = h => { let m = Math.round(h * 60); const hh = Math.floor(m / 60) % 24, mm = m % 60; return String(hh).padStart(2, '0') + '.' + String(mm).padStart(2, '0'); };
  return { hitung, hhmm, KOTA };
})();
