#!/usr/bin/env python3
"""Membuat www/data.js dari paket npm `quran-json` (lisensi CC BY-SA 4.0).

Cara pakai (dari folder proyek):
    npm pack quran-json && mkdir -p /tmp/qj && tar xzf quran-json-*.tgz -C /tmp/qj
    python3 tools/buat_data.py /tmp/qj/package/dist
"""
import json, re, sys

dist = sys.argv[1]
ar = json.load(open(f"{dist}/quran.json", encoding="utf-8"))
idn = json.load(open(f"{dist}/quran_id.json", encoding="utf-8"))
tr = json.load(open(f"{dist}/quran_transliteration.json", encoding="utf-8"))


def latin(s):
    """Ubah transliterasi gaya Inggris (Tanzil) agar lebih akrab dibaca orang Indonesia."""
    s = s.replace("AA", "'")
    for a, b in [("oo", "u"), ("ee", "i"), ("sh", "sy"), ("dh", "dz"), ("o", "u"), ("ou", "u")]:
        s = s.replace(a, b)
    s = s.replace("allath", "alladz")
    s = re.sub(r"\s+", " ", s).strip()
    return s


# nomor ayat global (untuk audio): surat s ayat v -> start[s] + v - 1
start, n = {}, 1
for c in ar:
    start[c["id"]] = n
    n += c["total_verses"]


def bersih(t):
    """Buang nomor catatan kaki Kemenag seperti 717) pada akhir kata."""
    out, i = "", 0
    for m in re.finditer(r"(?<=[^\s\d(])\d{1,4}\)", t):
        out += t[i:m.start()]
        before = t[:m.start()]
        out += ")" if before.count("(") > before.count(")") else ""
        i = m.end()
    return (out + t[i:]).replace("  ", " ")


def verse(s, v):
    i = v - 1
    return [ar[s - 1]["verses"][i]["text"], latin(tr[s - 1]["verses"][i]["transliteration"]), bersih(idn[s - 1]["verses"][i]["translation"])]


def surah(s):
    c = ar[s - 1]
    return {
        "nama": c["transliteration"],
        "arab": c["name"],
        "arti": idn[s - 1]["translation"],
        "mulai": start[s],
        "ayat": [verse(s, v) for v in range(1, c["total_verses"] + 1)],
    }


def ayat(s, a, b, judul, catatan=""):
    return {"judul": judul, "catatan": catatan, "items": [{"ref": f"QS {s}:{v}", "t": verse(s, v)} for v in range(a, b + 1)]}


def teks(ar_, lat_, id_, catatan=""):
    return {"ref": catatan, "t": [ar_, lat_, id_]}


TAHLIL = [
    {
        "judul": "Pembukaan (Hadiah Al-Fatihah)",
        "catatan": "",
        "items": [
            teks(
                "إِلَىٰ حَضْرَةِ النَّبِيِّ الْمُصْطَفَىٰ مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ، وَعَلَىٰ آلِهِ وَأَصْحَابِهِ وَأَزْوَاجِهِ وَذُرِّيَّاتِهِ وَأَهْلِ بَيْتِهِ أَجْمَعِينَ، شَيْءٌ لِلَّهِ لَهُمُ الْفَاتِحَةُ",
                "Ila hadrotin nabiyyil mushthafa Muhammadin shallallahu 'alaihi wa sallam, wa 'ala alihi wa ash-habihi wa azwajihi wa dzurriyyatihi wa ahli baitihi ajma'in, syai-un lillahi lahumul fatihah.",
                "Kepada yang mulia Nabi pilihan, Muhammad shallallahu 'alaihi wa sallam, beserta keluarga, para sahabat, istri-istri, keturunan, dan ahli baitnya semuanya; (pahala bacaan ini) karena Allah untuk mereka, Al-Fatihah.",
            )
        ],
    },
    ayat(1, 1, 7, "Surat Al-Fatihah"),
    ayat(112, 1, 4, "Surat Al-Ikhlas"),
    ayat(113, 1, 5, "Surat Al-Falaq"),
    ayat(114, 1, 6, "Surat An-Nas"),
    ayat(2, 1, 5, "Al-Baqarah ayat 1-5"),
    ayat(2, 163, 163, "Al-Baqarah ayat 163"),
    ayat(2, 255, 255, "Ayat Kursi (Al-Baqarah 255)"),
    ayat(2, 284, 286, "Al-Baqarah ayat 284-286"),
    {
        "judul": "Istighfar",
        "catatan": "Dibaca 3 kali",
        "items": [teks("أَسْتَغْفِرُ اللهَ الْعَظِيمَ", "Astaghfirullahal 'azhim.", "Aku memohon ampun kepada Allah Yang Maha Agung.")],
    },
    {
        "judul": "Tahlil",
        "catatan": "Dibaca berulang-ulang (umumnya 100 kali atau sesuai kebiasaan jamaah)",
        "items": [
            teks("لَا إِلَٰهَ إِلَّا اللهُ", "Laa ilaaha illallah.", "Tiada tuhan selain Allah."),
            teks(
                "لَا إِلَٰهَ إِلَّا اللهُ مُحَمَّدٌ رَسُولُ اللهِ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ",
                "Laa ilaaha illallah, Muhammadur rasulullah shallallahu 'alaihi wa sallam.",
                "Tiada tuhan selain Allah, Muhammad adalah utusan Allah, semoga shalawat dan salam tercurah kepadanya.",
            ),
        ],
    },
    {
        "judul": "Tasbih dan Shalawat",
        "catatan": "",
        "items": [
            teks("سُبْحَانَ اللهِ وَبِحَمْدِهِ سُبْحَانَ اللهِ الْعَظِيمِ", "Subhanallahi wa bihamdihi, subhanallahil 'azhim.", "Maha Suci Allah dengan segala puji bagi-Nya; Maha Suci Allah Yang Maha Agung."),
            teks(
                "اللَّهُمَّ صَلِّ عَلَىٰ سَيِّدِنَا مُحَمَّدٍ وَعَلَىٰ آلِ سَيِّدِنَا مُحَمَّدٍ",
                "Allahumma shalli 'ala sayyidina Muhammadin wa 'ala ali sayyidina Muhammad.",
                "Ya Allah, limpahkanlah shalawat kepada junjungan kami Nabi Muhammad dan kepada keluarga beliau.",
            ),
        ],
    },
    {
        "judul": "Doa untuk Almarhum/Almarhumah",
        "catatan": "",
        "items": [
            teks(
                "اللَّهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ وَعَافِهِمْ وَاعْفُ عَنْهُمْ",
                "Allahummaghfir lahum warhamhum wa 'afihim wa'fu 'anhum.",
                "Ya Allah, ampunilah mereka, rahmatilah mereka, selamatkanlah mereka, dan maafkanlah mereka.",
            )
        ],
    },
    ayat(2, 201, 201, "Doa Sapu Jagat (Al-Baqarah 201)"),
    ayat(37, 180, 182, "Penutup (Ash-Shaffat 180-182)"),
]

DALIL_AYAT = ["33:41", "33:42", "47:19", "13:28", "18:28", "59:10", "49:10", "5:2", "3:44", "37:141"]

data = {
    "surat": {str(s): surah(s) for s in (36, 55, 56, 67)},
    "tahlil": TAHLIL,
    "ayat": {k: verse(*map(int, k.split(":"))) for k in DALIL_AYAT},
}

with open("www/data.js", "w", encoding="utf-8") as f:
    f.write("// Dibuat otomatis oleh tools/buat_data.py - jangan diedit manual.\n")
    f.write("// Teks Arab: The Noble Qur'an Encyclopedia; terjemah Indonesia: Kemenag RI;\n")
    f.write("// transliterasi: Tanzil.net (disesuaikan). Paket quran-json, lisensi CC BY-SA 4.0.\n")
    f.write("window.DATA = ")
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("OK", len(data["surat"]["36"]["ayat"]), "ayat Yasin")
