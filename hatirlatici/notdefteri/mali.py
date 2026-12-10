"""Mali takvim: Türkiye'deki düzenli vergi / SGK son günleri ve hesaplanması.

Kural: son gün hafta sonuna veya resmi tatile denk gelirse izleyen ilk iş gününe kayar.
Tarihler GİB vergi takvimine göre hazırlanmıştır; mevzuat ve süre uzatmaları değişebilir.
"""

import calendar
from datetime import date, datetime, timedelta

CHECKED_ON = "10.11.2026"  # tarihlerin en son kontrol edildiği gün

# Resmi tatiller. Arife ve 28 Ekim yarım gündür; son gün hesabında iş günü sayılır.
FIXED_NAMED = [
    ((1, 1), "Yılbaşı"),
    ((4, 23), "Ulusal Egemenlik ve Çocuk Bayramı"),
    ((5, 1), "Emek ve Dayanışma Günü"),
    ((5, 19), "Atatürk'ü Anma, Gençlik ve Spor Bayramı"),
    ((7, 15), "Demokrasi ve Millî Birlik Günü"),
    ((8, 30), "Zafer Bayramı"),
    ((10, 29), "Cumhuriyet Bayramı"),
]
FIXED_HALF = [((10, 28), "Cumhuriyet Bayramı arifesi (yarım gün)")]
FIXED_HOLIDAYS = [md for md, _ in FIXED_NAMED]

# Dini bayramlar: (ad, arife, bayram gün sayısı). Kaynak: Diyanet İşleri Başkanlığı, yıllık "Dini Günler Listesi"
# (vakithesaplama.diyanet.gov.tr). 2033'te Ramazan Bayramı iki kez gelir.
DIYANET_BAYRAMLAR = [
    ("Ramazan Bayramı", date(2026, 3, 19), 3), ("Kurban Bayramı", date(2026, 5, 26), 4),
    ("Ramazan Bayramı", date(2027, 3, 8), 3), ("Kurban Bayramı", date(2027, 5, 15), 4),
    ("Ramazan Bayramı", date(2028, 2, 25), 3), ("Kurban Bayramı", date(2028, 5, 4), 4),
    ("Ramazan Bayramı", date(2029, 2, 13), 3), ("Kurban Bayramı", date(2029, 4, 23), 4),
    ("Ramazan Bayramı", date(2030, 2, 3), 3), ("Kurban Bayramı", date(2030, 4, 12), 4),
    ("Ramazan Bayramı", date(2031, 1, 23), 3), ("Kurban Bayramı", date(2031, 4, 1), 4),
    ("Ramazan Bayramı", date(2032, 1, 13), 3), ("Kurban Bayramı", date(2032, 3, 21), 4),
    ("Ramazan Bayramı", date(2033, 1, 1), 3), ("Kurban Bayramı", date(2033, 3, 10), 4),
    ("Ramazan Bayramı", date(2033, 12, 22), 3),
    ("Kurban Bayramı", date(2034, 2, 28), 4), ("Ramazan Bayramı", date(2034, 12, 11), 3),
    ("Kurban Bayramı", date(2035, 2, 17), 4), ("Ramazan Bayramı", date(2035, 11, 30), 3),
]
FIRST_OFFICIAL_YEAR = 2026
LAST_OFFICIAL_YEAR = 2035      # Diyanet listesinin kayıtlı olduğu son yıl
HIJRI_YEAR_DAYS = 354.36707    # ortalama hicri yıl (12 ay × 29,530589 gün)
ESTIMATE_NOTE = " (tahmini)"


def _estimated(year):
    """Kayıtlı yıllardan sonrası için son Diyanet tarihlerinden ortalama hicri yılla ileri hesap (±1 gün sapabilir)."""
    out = []
    for name in ("Ramazan Bayramı", "Kurban Bayramı"):
        _, anchor, n = [b for b in DIYANET_BAYRAMLAR if b[0] == name][-1]
        k = 1
        while True:
            arife = anchor + timedelta(days=round(k * HIJRI_YEAR_DAYS))
            if arife.year > year:
                break
            if arife.year >= year - 1 and arife.year > LAST_OFFICIAL_YEAR:
                out.append((name, arife, n, True))
            k += 1
    return out


_BAYRAM_CACHE = {}


def religious(year):
    """O yıla değen dini bayramlar: [(ad, arife, gün sayısı, tahmini_mi)]."""
    if year not in _BAYRAM_CACHE:
        items = [(nm, a, n, False) for nm, a, n in DIYANET_BAYRAMLAR]
        if year >= LAST_OFFICIAL_YEAR:
            items += _estimated(year + 1)
        _BAYRAM_CACHE[year] = [b for b in items if b[1].year <= year <= (b[1] + timedelta(days=b[2])).year]
    return _BAYRAM_CACHE[year]


def _religious_days(year):
    return {b[1] + timedelta(days=i) for b in religious(year) for i in range(1, b[2] + 1)}


def holidays_known(year):
    """Bu yılın dini bayramları Diyanet listesinden mi (True) yoksa tahmini mi (False)?"""
    return FIRST_OFFICIAL_YEAR <= year <= LAST_OFFICIAL_YEAR


def holiday_list(year):
    """[(tarih, ad, yarım_gün_mü)] - yılın resmi tatilleri, tarih sırasıyla. Tahmini bayramların adında belirtilir."""
    out = [(date(year, m, d), name, False) for (m, d), name in FIXED_NAMED]
    out += [(date(year, m, d), name, True) for (m, d), name in FIXED_HALF]
    for name, arife, n, est in religious(year):
        note = ESTIMATE_NOTE if est else ""
        days = [(arife, name + " arifesi (yarım gün)" + note, True)]
        days += [(arife + timedelta(days=i), "%s %d. gün%s" % (name, i, note), False) for i in range(1, n + 1)]
        out += [h for h in days if h[0].year == year]
    # Aynı güne iki tatil düşerse (ör. 19 Mayıs 2027) bayram günü önce gelsin
    return sorted(out, key=lambda h: (h[0], 0 if ". gün" in h[1] else 1))


def holidays_between(start, end):
    """[start, end] arasındaki tatiller."""
    out = []
    for y in range(start.year, end.year + 1):
        out += [h for h in holiday_list(y) if start <= h[0] <= end]
    return out


def holiday_on(d):
    """(tarih, ad, yarım_gün) ya da None. Aynı güne iki tatil düşerse adlar birleşir."""
    same = [h for h in holiday_list(d.year) if h[0] == d]
    if not same:
        return None
    return (d, " · ".join(h[1] for h in same), all(h[2] for h in same))


def upcoming_holidays(today=None, count=6):
    """Sıradaki tatiller; çok günlü bayramlar tek satırda: (ilk gün, son gün, ad, yarım_gün)."""
    today = today or datetime.now().date()
    items = holidays_between(today, date(today.year + 2, 12, 31))
    grouped = []
    for d, name, half in items:
        est = name.endswith(ESTIMATE_NOTE)
        name = name[:-len(ESTIMATE_NOTE)] if est else name
        base = name.split(" arifesi")[0].rsplit(" ", 2)[0] if " gün" in name and not half else name
        base += ESTIMATE_NOTE if est else ""
        if grouped and not half and not grouped[-1][3] and grouped[-1][2] == base and (d - grouped[-1][1]).days == 1:
            grouped[-1] = (grouped[-1][0], d, base, False)
        else:
            grouped.append((d, d, base, half))
    return grouped[:count]

# (anahtar, ad, açıklama, grup, kural)
# kural: ("aylik", gün) | ("ay_sonu",) | ("yillik", [(ay, gün), ...])
ITEMS = [
    ("muhtasar", "Muhtasar ve Prim Hizmet Beyannamesi", "Beyan ve ödeme · her ayın 26'sı", "AYLIK", ("aylik", 26)),
    ("damga", "Damga Vergisi Beyannamesi", "Beyan ve ödeme · her ayın 26'sı", "AYLIK", ("aylik", 26)),
    ("kdv", "KDV Beyannamesi", "Beyan ve ödeme · her ayın 28'i", "AYLIK", ("aylik", 28)),
    ("sgk", "SGK Prim Ödemesi", "Her ayın son günü", "AYLIK", ("ay_sonu",)),
    ("babs", "Ba-Bs Formları", "Her ayın son günü", "AYLIK", ("ay_sonu",)),
    ("gecici", "Geçici Vergi Beyannamesi", "Beyan ve ödeme · 17 Şubat, 17 Mayıs, 17 Ağustos, 17 Kasım", "3 AYLIK",
     ("yillik", [(2, 17), (5, 17), (8, 17), (11, 17)])),  # 7566 s. Kanun: 2025'ten itibaren 4. dönem de var
    ("gelir", "Yıllık Gelir Vergisi Beyannamesi", "Beyan ve 1. taksit · 31 Mart", "YILLIK", ("yillik", [(3, 31)])),
    ("gelir2", "Gelir Vergisi 2. Taksit", "31 Temmuz", "YILLIK", ("yillik", [(7, 31)])),
    ("kurumlar", "Kurumlar Vergisi Beyannamesi", "Beyan ve ödeme · 30 Nisan", "YILLIK", ("yillik", [(4, 30)])),
    ("mtv", "Motorlu Taşıtlar Vergisi", "1. taksit 31 Ocak · 2. taksit 31 Temmuz", "YILLIK",
     ("yillik", [(1, 31), (7, 31)])),
    ("emlak", "Emlak Vergisi", "1. taksit 31 Mayıs · 2. taksit 30 Kasım", "YILLIK", ("yillik", [(5, 31), (11, 30)])),
]
ITEM = {i[0]: i for i in ITEMS}

# Her kalemin resmi dayanağı (pencerede gösterilir)
GIB_TABLO = "GİB · Beyanname Verme ve Ödeme Süreleri"
SOURCES = {
    "muhtasar": GIB_TABLO + " · SGK",
    "damga": GIB_TABLO,
    "kdv": GIB_TABLO + " (KDV Kanunu md. 41, 46)",
    "sgk": "5510 sayılı Kanun md. 88 · SGK",
    "babs": "GİB · 396 Sıra No.lu VUK Genel Tebliği",
    "gecici": GIB_TABLO + " (GVK mük. md. 120, 7566 s. Kanun)",
    "gelir": GIB_TABLO + " (GVK md. 92, 117)",
    "gelir2": GIB_TABLO + " (GVK md. 117)",
    "kurumlar": GIB_TABLO + " (KVK md. 14, 21)",
    "mtv": "197 sayılı MTV Kanunu md. 10",
    "emlak": "1319 sayılı Emlak Vergisi Kanunu md. 30",
}
TATIL_KAYNAK = "2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun · Diyanet İşleri Başkanlığı dini günler listesi"
GIB_TAKVIM_URL = "https://www.gib.gov.tr/vergi-takvimi"
DIYANET_URL = "https://vakithesaplama.diyanet.gov.tr/dinigunler.php"
DEFAULT_SELECTED = {"muhtasar", "damga", "kdv", "sgk", "babs", "gecici", "kurumlar"}


def is_holiday(d):
    return (d.month, d.day) in FIXED_HOLIDAYS or d in _religious_days(d.year)


def is_workday(d):
    return d.weekday() < 5 and not is_holiday(d)


def next_workday(d):
    while not is_workday(d):
        d += timedelta(days=1)
    return d


def _raw_dates(rule, year):
    """Bir yılın kayma öncesi son günleri."""
    kind = rule[0]
    if kind == "aylik":
        return [date(year, m, min(rule[1], calendar.monthrange(year, m)[1])) for m in range(1, 13)]
    if kind == "ay_sonu":
        return [date(year, m, calendar.monthrange(year, m)[1]) for m in range(1, 13)]
    if kind == "yillik":
        return [date(year, m, dd) for m, dd in rule[1]]
    return []


def deadlines(key, start, count=3):
    """`start` tarihinden itibaren (dahil) sıradaki `count` son gün (hafta sonu/tatil kayması uygulanmış)."""
    rule = ITEM[key][4]
    out, year = [], start.year
    while len(out) < count and year < start.year + 3:
        for d in _raw_dates(rule, year):
            shifted = next_workday(d)
            if shifted >= start and shifted not in out:
                out.append(shifted)
        year += 1
    return sorted(out)[:count]


def next_deadline(key, today=None):
    today = today or datetime.now().date()
    found = deadlines(key, today, 1)
    return found[0] if found else None


# --------------------------------------------------------- hatırlatma zamanları

def prev_workday(d):
    """d'den önceki (d hariç) ilk iş günü."""
    d -= timedelta(days=1)
    while not is_workday(d):
        d -= timedelta(days=1)
    return d


def _hm(text):
    try:
        h, m = (int(x) for x in (text or "09:00").split(":")[:2])
        return max(0, min(23, h)), max(0, min(59, m))
    except ValueError:
        return 9, 0


def tax_alerts(key, lead, sameday, time_text, start):
    """[(hatırlatma zamanı, son gün)] - start tarihinden itibaren. Hatırlatma günü iş günü değilse öncesine alınır."""
    hh, mm = _hm(time_text)
    out = []
    for d in deadlines(key, start, 6):
        if lead > 0:
            a = d - timedelta(days=lead)
            while not is_workday(a):
                a -= timedelta(days=1)
            out.append((datetime(a.year, a.month, a.day, hh, mm), d))
        if sameday or lead <= 0:
            out.append((datetime(d.year, d.month, d.day, hh, mm), d))
    return sorted(set(out))


def next_tax_alert(key, lead, sameday, time_text, after):
    """`after`dan sonraki ilk hatırlatma: (zaman, son gün) ya da (None, None)."""
    start = after.date() - timedelta(days=max(lead, 0) + 10)
    for t, d in tax_alerts(key, lead, sameday, time_text, start):
        if t > after:
            return t, d
    return None, None


def holiday_blocks(start, end):
    """Art arda tatil günlerini (arife dahil) tek blokta toplar: [(ilk gün, son gün, adlar)]."""
    blocks = []
    for d, name, half in holidays_between(start, end):
        if blocks and (d - blocks[-1][1]).days <= 1:
            first, _, names = blocks[-1]
            blocks[-1] = (first, d, names + ([name] if name not in names else []))
        else:
            blocks.append((d, d, [name]))
    return blocks


def describe_block(first, last, names):
    est = any(n.endswith(ESTIMATE_NOTE) for n in names)
    names = [n.replace(ESTIMATE_NOTE, "") for n in names]
    main = [n for n in names if "arifesi" not in n]
    title = (main[0].rsplit(" ", 2)[0] if main and " gün" in main[0] else (main[0] if main else names[0]))
    when = first.strftime("%d.%m.%Y") + ("" if first == last else " – " + last.strftime("%d.%m.%Y"))
    extra = " (arife yarım gün)" if any("arifesi" in n for n in names) else ""
    return "%s · %s%s%s" % (title, when, extra, ESTIMATE_NOTE if est else "")


def next_holiday_alert(after, time_text="16:00"):
    """Tatilden önceki iş günü hatırlatması: (zaman, açıklama) ya da (None, None)."""
    hh, mm = _hm(time_text)
    for first, last, names in holiday_blocks(after.date() - timedelta(days=7), date(after.year + 2, 12, 31)):
        a = prev_workday(first)
        t = datetime(a.year, a.month, a.day, hh, mm)
        if t > after:
            return t, describe_block(first, last, names)
    return None, None
