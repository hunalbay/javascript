"""Notların saklanması, hatırlatma zamanları ve tekrar kuralları.

Arayüzden bağımsızdır; sadece Python'un standart kütüphanesini kullanır.
Tüm zamanlar bilgisayarın yerel saatiyle, saat dilimi bilgisi olmadan tutulur.
"""

import calendar
import json
import os
import sys
import uuid
from datetime import datetime, timedelta

ISO = "%Y-%m-%dT%H:%M"

# (anahtar, görünen ad, renk)
PRIORITIES = [
    ("dusuk", "Düşük", "#868e96"),
    ("normal", "Normal", "#1c7ed6"),
    ("yuksek", "Yüksek", "#f08c00"),
    ("kritik", "Kritik", "#e03131"),
]
PRIORITY_NAME = {k: n for k, n, _ in PRIORITIES}
PRIORITY_COLOR = {k: c for k, _, c in PRIORITIES}
PRIORITY_RANK = {k: i for i, (k, _, _) in enumerate(PRIORITIES)}

REPEAT_TYPES = [
    ("none", "Tekrar yok"),
    ("daily", "Her gün"),
    ("weekdays", "Hafta içi her gün"),
    ("weekly", "Her hafta (seçili günler)"),
    ("monthly", "Her ay"),
    ("interval", "Belirli aralıkla"),
]
REPEAT_NAME = dict(REPEAT_TYPES)
# Mali takvimden eklenen notların özel tekrar türleri (düzenleme ekranındaki listede yer almaz)
REPEAT_NAME["mali"] = "Mali takvim (otomatik)"
REPEAT_NAME["tatil"] = "Resmi tatil hatırlatması (otomatik)"

UNITS = [("minute", "dakika"), ("hour", "saat"), ("day", "gün")]
UNIT_NAME = dict(UNITS)
UNIT_DELTA = {"minute": timedelta(minutes=1), "hour": timedelta(hours=1), "day": timedelta(days=1)}

DAY_SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]  # datetime.weekday() sırası


def to_iso(dt):
    return dt.strftime(ISO) if dt else None


def from_iso(s):
    if not s:
        return None
    return datetime.strptime(s[:16], ISO)


def fmt_dt(dt):
    """Türkçe kısa tarih: 09.11.2026 Pzt 14:30"""
    if not dt:
        return ""
    return "%s %s %s" % (dt.strftime("%d.%m.%Y"), DAY_SHORT[dt.weekday()], dt.strftime("%H:%M"))


def fmt_short(dt):
    """Liste için kısa tarih: 09.11 Pzt 14:30 (yıl farklıysa yıl da yazılır)"""
    if not dt:
        return ""
    day = dt.strftime("%d.%m") if dt.year == datetime.now().year else dt.strftime("%d.%m.%Y")
    return "%s %s %s" % (day, DAY_SHORT[dt.weekday()], dt.strftime("%H:%M"))


_FOLD = str.maketrans({"ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "\u0307": None})


def fold(text):
    """Aramada büyük/küçük harf ve Türkçe karakter farkını yok sayar: 'ÇEKLERİ' = 'cekleri'."""
    return (text or "").replace("İ", "i").replace("I", "i").lower().translate(_FOLD)


def fmt_friendly(dt, now=None):
    """Bugün 14:30 / Yarın 09:00 / 12.11 Per 10:00"""
    if not dt:
        return ""
    now = now or datetime.now()
    diff = (dt.date() - now.date()).days
    if diff == 0:
        return "Bugün " + dt.strftime("%H:%M")
    if diff == 1:
        return "Yarın " + dt.strftime("%H:%M")
    if diff == -1:
        return "Dün " + dt.strftime("%H:%M")
    return fmt_short(dt)


def default_repeat():
    return {"type": "none", "days": [], "every": 1, "unit": "hour"}


def new_note():
    now = to_iso(datetime.now())
    return {
        "id": uuid.uuid4().hex,
        "title": "",
        "body": "",
        "priority": "normal",
        "remind": False,
        "remind_at": None,   # kullanıcının seçtiği ilk/temel zaman
        "next_at": None,     # bir sonraki pop-up zamanı (ertelemeyle değişir)
        "repeat": default_repeat(),
        "done": False,
        "created": now,
        "updated": now,
    }


# ---------------------------------------------------------------- tekrar

def _add_months(dt, k):
    m = dt.month - 1 + k
    y = dt.year + m // 12
    m = m % 12 + 1
    day = min(dt.day, calendar.monthrange(y, m)[1])
    return dt.replace(year=y, month=m, day=day)


def _day_matches(t, rep):
    typ = rep.get("type")
    if typ == "daily":
        return True
    if typ == "weekdays":
        return t.weekday() < 5
    if typ == "weekly":
        return t.weekday() in (rep.get("days") or [])
    return False


def first_occurrence(base, rep, after):
    """base zamanından itibaren tekrar kuralına uyan ve `after`dan sonraki ilk zaman."""
    typ = rep.get("type", "none")
    if typ == "none":
        return base if base > after else None

    if typ == "mali":  # vergi/SGK son günü: X gün önce (+ son gün) hatırlat
        from . import mali
        return mali.next_tax_alert(rep.get("rule"), int(rep.get("lead", 3)), bool(rep.get("sameday", True)),
                                   rep.get("time", "09:00"), after)[0]
    if typ == "tatil":  # resmi tatilden önceki iş günü
        from . import mali
        return mali.next_holiday_alert(after, rep.get("time", "16:00"))[0]

    if typ in ("daily", "weekdays", "weekly"):
        if typ == "weekly" and not rep.get("days"):
            rep = dict(rep, days=[base.weekday()])
        start = max(0, (after - base).days - 1)
        for d in range(start, start + 400):
            t = base + timedelta(days=d)
            if t > after and _day_matches(t, rep):
                return t
        return None

    if typ == "monthly":
        start = max(0, (after.year - base.year) * 12 + after.month - base.month - 1)
        for k in range(start, start + 30):
            t = _add_months(base, k)
            if t > after:
                return t
        return None

    if typ == "interval":
        step = UNIT_DELTA.get(rep.get("unit"), UNIT_DELTA["hour"]) * max(1, int(rep.get("every") or 1))
        if base > after:
            return base
        k = (after - base) // step + 1
        return base + step * k

    return None


def describe_repeat(rep):
    typ = (rep or {}).get("type", "none")
    if typ == "weekly":
        days = rep.get("days") or []
        return "Her hafta: " + (", ".join(DAY_SHORT[d] for d in sorted(days)) if days else "aynı gün")
    if typ == "interval":
        return "Her %s %s" % (rep.get("every") or 1, UNIT_NAME.get(rep.get("unit"), "saat"))
    if typ == "mali":
        lead = int(rep.get("lead", 3))
        return "Mali takvim · %d gün önce%s" % (lead, " + son gün" if rep.get("sameday", True) else "")
    return REPEAT_NAME.get(typ, "Tekrar yok") if typ != "none" else ""


def refresh_dynamic(note, now=None):
    """Mali takvim notlarında sıradaki son günü / tatili notun metnine yazar (pop-up'ta da görünsün)."""
    rep = note.get("repeat") or {}
    typ = rep.get("type")
    if typ not in ("mali", "tatil"):
        return
    from . import mali
    nxt = from_iso(note.get("next_at"))
    if not nxt:
        return
    if typ == "mali":
        _, deadline = mali.next_tax_alert(rep.get("rule"), int(rep.get("lead", 3)), bool(rep.get("sameday", True)),
                                          rep.get("time", "09:00"), nxt - timedelta(minutes=1))
        if deadline:
            item = mali.ITEM.get(rep.get("rule"))
            note["deadline"] = deadline.isoformat()
            note["body"] = "Son gün: %s\n%s\nKaynak: %s" % (
                fmt_dt(datetime.combine(deadline, datetime.min.time()))[:-6], item[2] if item else "",
                mali.SOURCES.get(rep.get("rule"), ""))
    else:
        _, text = mali.next_holiday_alert(nxt - timedelta(minutes=1), rep.get("time", "16:00"))
        if text:
            note["body"] = "Yaklaşan resmi tatil: " + text


def hidden_in_list(note, settings):
    """Mali takvim notları ayara göre listede (ve yapışkan notta) gizlenir; tatil notu hep gizlidir."""
    kind = note.get("mali")
    return bool(kind) and (kind == "tatil" or not settings.get("mali_in_list", False))


# ---------------------------------------------------------- not işlemleri

def is_repeating(note):
    return (note.get("repeat") or {}).get("type", "none") != "none"


def schedule_on_save(note, now=None):
    """Not kaydedilirken bir sonraki hatırlatma zamanını hesaplar."""
    now = now or datetime.now()
    base = from_iso(note.get("remind_at"))
    if note.get("done") or not note.get("remind") or not base:
        note["next_at"] = None
    elif not is_repeating(note):
        note["next_at"] = to_iso(base)  # geçmişte kaldıysa hemen hatırlatılır
    else:
        # Şu anki dakika da sayılsın diye 1 dakika geriden bakılır.
        nxt = first_occurrence(base, note["repeat"], now - timedelta(minutes=1))
        note["next_at"] = to_iso(nxt)
    refresh_dynamic(note)
    note["updated"] = to_iso(now)
    return note


def due_notes(notes, now=None):
    now = now or datetime.now()
    out = [n for n in notes if not n.get("done") and n.get("next_at") and from_iso(n["next_at"]) <= now]
    out.sort(key=lambda n: (-PRIORITY_RANK.get(n.get("priority"), 1), n["next_at"]))
    return out


def snooze(note, until):
    note["next_at"] = to_iso(until)


def dismiss(note, now=None):
    """Pop-up kapatıldı: tekrarlıysa bir sonraki zamana geçer, değilse hatırlatma biter."""
    now = now or datetime.now()
    if is_repeating(note) and note.get("remind_at"):
        nxt = first_occurrence(from_iso(note["remind_at"]), note["repeat"], now)
        note["next_at"] = to_iso(nxt)
        refresh_dynamic(note)
    else:
        note["next_at"] = None


def skip_occurrence(note, now=None):
    """Tekrarlanan notta bu seferkini erkenden tamamlar; bir sonraki tekrara geçer."""
    now = now or datetime.now()
    cur = from_iso(note.get("next_at"))
    if not (is_repeating(note) and note.get("remind_at") and cur):
        return None
    rep = note["repeat"]
    if rep.get("type") == "mali":  # bu son günün işi bitti: sonraki son günün hatırlatmalarına geç
        dl = from_iso(note.get("deadline") + "T23:59") if note.get("deadline") else cur
        nxt = first_occurrence(from_iso(note["remind_at"]), rep, max(now, dl))
    else:
        nxt = first_occurrence(from_iso(note["remind_at"]), rep, max(now, cur))
    note["next_at"] = to_iso(nxt)
    refresh_dynamic(note)
    note["updated"] = to_iso(now)
    return nxt


def complete(note, now=None):
    note["done"] = True
    note["next_at"] = None
    note["updated"] = to_iso(now or datetime.now())


def sort_notes(notes):
    """Yaklaşan hatırlatmalar önce, sonra önem, sonra en son düzenlenen."""
    out = sorted(notes, key=lambda n: n.get("updated") or "", reverse=True)
    out.sort(key=lambda n: (
        0 if n.get("next_at") else 1,
        n.get("next_at") or "",
        -PRIORITY_RANK.get(n.get("priority"), 1),
    ))
    return out


# ------------------------------------------------------------- saklama

def app_dir():
    if getattr(sys, "frozen", False):
        return os.path.dirname(sys.executable)
    return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _writable(d):
    try:
        os.makedirs(d, exist_ok=True)
        test = os.path.join(d, ".yazma_testi")
        with open(test, "w") as f:
            f.write("ok")
        os.remove(test)
        return True
    except OSError:
        return False


def data_dir():
    """Veriler programın yanındaki 'veriler' klasöründe durur (taşınabilir).
    Orası yazılamazsa kullanıcının AppData klasörü kullanılır."""
    local = os.path.join(app_dir(), "veriler")
    if _writable(local):
        return local
    base = os.environ.get("APPDATA") or os.path.expanduser("~")
    fallback = os.path.join(base, "HatirlaticiNotDefteri")
    os.makedirs(fallback, exist_ok=True)
    return fallback


class Store:
    def __init__(self, directory=None):
        self.dir = directory or data_dir()
        self.path = os.path.join(self.dir, "notlar.json")
        self.notes = []
        self.trash = []      # 🗑️ Silinenler: {"note": {...}, "deleted_at": iso}; TRASH_HOURS saat sonra kendiliğinden silinir
        self.settings = {"hide_info_shown": False}
        self.load()

    def load(self):
        for p in (self.path, self.path + ".yedek"):
            if os.path.exists(p):
                try:
                    with open(p, "r", encoding="utf-8") as f:
                        data = json.load(f)
                    self.notes = data.get("notes", [])
                    self.trash = [t for t in data.get("trash", []) if isinstance(t, dict) and t.get("note")]
                    self.settings.update(data.get("settings", {}))
                    for n in self.notes:
                        n.setdefault("repeat", default_repeat())
                    return
                except (OSError, ValueError):
                    self._keep_broken(p)
                    continue

    def _keep_broken(self, path):
        """Okunamayan dosyanın bir kopyasını saklar; sonraki kayıt onu ezmesin, elle kurtarılabilsin."""
        import shutil
        try:
            stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
            shutil.copyfile(path, os.path.join(self.dir, "%s.bozuk-%s" % (os.path.basename(path), stamp)))
        except OSError:
            pass

    def save(self):
        data = {"version": 1, "notes": self.notes, "trash": self.trash, "settings": self.settings}
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        if os.path.exists(self.path):
            try:
                os.replace(self.path, self.path + ".yedek")
            except OSError:
                pass
        os.replace(tmp, self.path)

    def get(self, note_id):
        for n in self.notes:
            if n["id"] == note_id:
                return n
        return None

    def upsert(self, note):
        old = self.get(note["id"])
        if old is None:
            self.notes.append(note)
        else:
            old.clear()
            old.update(note)
        self.save()

    def delete(self, note_id):
        """Tamamen siler (geri alınamaz)."""
        self.notes = [n for n in self.notes if n["id"] != note_id]
        self.save()

    # ---- 🗑️ Silinenler
    def move_to_trash(self, note_id, now=None):
        note = self.get(note_id)
        if note is None:
            return None
        self.notes = [n for n in self.notes if n["id"] != note_id]
        self.trash.append({"note": note, "deleted_at": to_iso(now or datetime.now())})
        self.save()
        return note

    def trash_get(self, note_id):
        for t in self.trash:
            if t["note"].get("id") == note_id:
                return t
        return None

    def restore(self, note_id):
        t = self.trash_get(note_id)
        if t is None:
            return None
        self.trash.remove(t)
        self.notes.append(t["note"])
        self.save()
        return t["note"]

    def delete_forever(self, note_id):
        t = self.trash_get(note_id)
        if t is None:
            return None
        self.trash.remove(t)
        self.save()
        return t["note"]

    def purge_trash(self, now=None):
        """72 saati dolan silinmiş notlar kalıcı olarak silinir. Silinen sayısını döner."""
        now = now or datetime.now()
        keep = [t for t in self.trash if not trash_expired(t, now)]
        gone = len(self.trash) - len(keep)
        if gone:
            self.trash = keep
            self.save()
        return gone


TRASH_HOURS = 72


def trash_expires_at(t):
    d = from_iso(t.get("deleted_at"))
    return d + timedelta(hours=TRASH_HOURS) if d else None


def trash_expired(t, now=None):
    e = trash_expires_at(t)
    return e is None or e <= (now or datetime.now())


def trash_left_text(t, now=None):
    """'41 sa sonra silinecek' / '25 dk sonra silinecek'."""
    import math
    e = trash_expires_at(t)
    if not e:
        return ""
    mins = max(1, math.ceil(((e - (now or datetime.now())).total_seconds()) / 60))
    return fmt_duration(mins) + " sonra kalıcı silinecek"


# ------------------------------------------------------ tarih/saat girişi

def parse_date(s):
    s = (s or "").strip().replace("/", ".").replace("-", ".")
    for f in ("%d.%m.%Y", "%d.%m.%y"):
        try:
            return datetime.strptime(s, f).date()
        except ValueError:
            pass
    return None


def parse_time(s):
    s = (s or "").strip().replace(".", ":")
    if s.isdigit() and len(s) in (3, 4):  # 930 -> 9:30, 1430 -> 14:30
        s = s[:-2] + ":" + s[-2:]
    elif s.isdigit():
        s += ":00"
    try:
        return datetime.strptime(s, "%H:%M").time()
    except ValueError:
        return None


def parse_dt(date_s, time_s):
    d, t = parse_date(date_s), parse_time(time_s)
    if d is None or t is None:
        return None
    return datetime.combine(d, t)


# ---------------------------------------- yazarken otomatik noktalama

def _digits_with_padding(raw, full_pattern):
    """Sadece rakamları döndürür. Tek haneli gün/ay/saat ayraçla yazıldıysa
    (9.11.2026, 9:30 veya yazarken '9.') başına 0 ekler."""
    import re
    raw = raw or ""
    if re.fullmatch(full_pattern, raw):
        parts = re.split(r"[^0-9]+", raw)
        return "".join(p.zfill(2) if i < len(parts) - 1 else p for i, p in enumerate(parts))
    m = re.fullmatch(r"(.*?)(\d)[^0-9]$", raw)
    if m and not any(ch.isdigit() for ch in m.group(1)[-1:]):
        raw = m.group(1) + "0" + m.group(2)
    return re.sub(r"[^0-9]", "", raw)


def format_date_input(raw):
    """'15112026' -> '15.11.2026'. Silerken takılmasın diye sona ayraç eklenmez."""
    d = _digits_with_padding(raw, r"\d{1,2}[./-]\d{1,2}[./-]\d{2,4}")
    if d[:1] > "3":              # gün 4-9 ile başlayamaz: 5 -> 05
        d = "0" + d
    if len(d) > 2 and d[2] > "1":  # ay 2-9 ile başlayamaz: 053 -> 0503
        d = d[:2] + "0" + d[2:]
    d = d[:8]
    out = d[:2]
    if len(d) > 2:
        out += "." + d[2:4]
    if len(d) > 4:
        out += "." + d[4:]
    return out


def format_time_input(raw):
    """'1430' -> '14:30'"""
    d = _digits_with_padding(raw, r"\d{1,2}[:.]\d{1,2}")
    if d[:1] > "2":              # saat 3-9 ile başlarsa: 930 -> 09:30
        d = "0" + d
    d = d[:4]
    return d[:2] + (":" + d[2:] if len(d) > 2 else "")


# ------------------------------------------------------ kalan süre

# Kalan süreye göre renk: yeşil > 1 gün, mavi > 2 saat, turuncu > 15 dk, kırmızı son 15 dk ve gecikenler
REMAIN_COLORS = {"far": "#2f9e44", "mid": "#1c7ed6", "near": "#f08c00", "urgent": "#e03131", "late": "#e03131"}


def fmt_duration(minutes):
    """95 -> '1 sa 35 dk', 1500 -> '1 gün 1 sa', 40 -> '40 dk'"""
    days, rest = divmod(int(minutes), 1440)
    hours, mins = divmod(rest, 60)
    if days:
        return "%d gün %d sa" % (days, hours) if hours else "%d gün" % days
    if hours:
        return "%d sa %d dk" % (hours, mins) if mins else "%d sa" % hours
    return "%d dk" % mins


def remaining(dt, now=None):
    """(yazı, seviye) döner: ('3 sa 20 dk kaldı', 'mid') veya ('25 dk geçti', 'late')."""
    import math
    now = now or datetime.now()
    secs = (dt - now).total_seconds()
    if secs <= 0:
        late = int(-secs // 60)
        return ("%s geçti" % fmt_duration(late) if late >= 1 else "Şimdi", "late")
    mins = math.ceil(secs / 60)
    level = "far" if mins > 1440 else "mid" if mins > 120 else "near" if mins > 15 else "urgent"
    return fmt_duration(mins) + " kaldı", level


# ------------------------------------------------------------ takvim

MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim",
          "Kasım", "Aralık"]
DAY_NAMES = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]


def occurrences_in_range(note, start, end, limit=200):
    """Notun [start, end) aralığındaki hatırlatma zamanları (tekrarlar dahil)."""
    out = []
    base = from_iso(note.get("remind_at"))
    nxt = from_iso(note.get("next_at"))
    typ = (note.get("repeat") or {}).get("type")
    if typ == "tatil":
        return []  # tatiller takvimde zaten işaretli
    if typ == "mali":  # takvimde hatırlatma günleri değil, son günler görünür
        if note.get("done"):
            return []
        from . import mali
        return [datetime.combine(d, datetime.min.time()).replace(hour=23, minute=59)
                for d in mali.deadlines(note["repeat"].get("rule"), start.date(), 40) if start.date() <= d < end.date()]
    if is_repeating(note) and base and not note.get("done"):
        t = first_occurrence(base, note["repeat"], start - timedelta(seconds=1))
        while t and t < end and len(out) < limit:
            out.append(t)
            t = first_occurrence(base, note["repeat"], t)
        if nxt and start <= nxt < end and nxt not in out:  # ertelenmiş tekrar
            out.append(nxt)
    else:
        t = nxt or (base if note.get("remind") or note.get("done") else None)
        if t and start <= t < end:
            out.append(t)
    return sorted(out)


def month_grid(year, month):
    """Takvimde gösterilecek 6 hafta: ayın ilk gününü içeren haftanın pazartesisinden başlar."""
    first = datetime(year, month, 1)
    start = first - timedelta(days=first.weekday())
    return [start + timedelta(days=i) for i in range(42)]


# ------------------------------------------------- tarih/saat denetimi

def date_problem(text):
    """Tarih kutusundaki yazı neden geçersiz? Boşsa ya da geçerliyse None."""
    import calendar
    text = (text or "").strip()
    if not text:
        return None
    digits = text.replace(".", "")
    if len(text) < 10 or not digits.isdigit():
        return "Tarih eksik: gün, ay ve yıl yazın (ör. 15112026)."
    d, m, y = int(text[:2]), int(text[3:5]), int(text[6:10])
    if not 1 <= m <= 12:
        return "Ay 01 ile 12 arasında olmalı."
    if y < 2000 or y > 2099:
        return "Yıl 2000 ile 2099 arasında olmalı."
    last = calendar.monthrange(y, m)[1]
    if not 1 <= d <= last:
        return "%s %d %d gün çeker." % (MONTHS[m - 1], y, last)
    return None


def time_problem(text):
    """Saat kutusundaki yazı neden geçersiz? Boşsa ya da geçerliyse None."""
    text = (text or "").strip()
    if not text:
        return None
    if len(text) < 5 or not text.replace(":", "").isdigit():
        return "Saat eksik: saat ve dakika yazın (ör. 1430)."
    if int(text[:2]) > 23:
        return "Saat 00 ile 23 arasında olmalı."
    if int(text[3:5]) > 59:
        return "Dakika 00 ile 59 arasında olmalı."
    return None
