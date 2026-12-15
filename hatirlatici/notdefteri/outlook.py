"""Klasik Outlook ile bağlantı: seçili iletiyi nota ekler, nottan asıl iletiyi açar.

Python'un kendi araçlarıyla Outlook'a bağlanılamadığı için Windows'un yerleşik betik
çalıştırıcısı (cscript) ile küçük bir köprü betiği çalıştırılır. Notta iletinin kopyası
değil, kimliği (EntryID) saklanır; çift tıklayınca posta kutusundaki asıl ileti açılır.
"""
import os
import subprocess
import sys
import tempfile
import threading

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "outlook_koprusu.vbs")
IS_WIN = sys.platform.startswith("win")

MESSAGES = {
    "BAGLANTI": "Outlook'a bağlanılamadı. Klasik Outlook açık mı?",
    "SECIM": "Outlook'taki seçim okunamadı.",
    "BOS": "Outlook'ta seçili ileti yok. Önce ileti listesinde bir iletiye tıklayın.",
}


class OutlookError(Exception):
    pass


def available():
    return IS_WIN and os.path.exists(SCRIPT)


def clipboard_has_outlook():
    """Panoda Outlook'tan kopyalanmış ileti var mı (Windows'a özel pano biçimleri)."""
    if not IS_WIN:
        return False
    try:
        import ctypes
        user32 = ctypes.windll.user32
        user32.RegisterClipboardFormatW.restype = ctypes.c_uint
        for name in ("RenPrivateMessages", "RenPrivateItem", "RenPrivateSourceFolder"):
            fmt = user32.RegisterClipboardFormatW(name)
            if fmt and user32.IsClipboardFormatAvailable(fmt):
                return True
    except Exception:
        pass
    return False


def _cscript():
    root = os.environ.get("SystemRoot", r"C:\Windows")
    path = os.path.join(root, "System32", "cscript.exe")
    return path if os.path.exists(path) else "cscript.exe"


def _run(args, timeout):
    out = tempfile.mktemp(prefix="hnd_ol_", suffix=".txt")
    flags = 0x08000000 if IS_WIN else 0  # CREATE_NO_WINDOW: siyah pencere açılmasın
    try:
        subprocess.run([_cscript(), "//nologo", "//B", SCRIPT] + args + [out], timeout=timeout,
                       creationflags=flags, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not os.path.exists(out):
            raise OutlookError("Outlook köprüsü çalıştırılamadı (betik çalıştırma engelli olabilir).")
        with open(out, encoding="utf-16") as f:
            return [line.rstrip("\r\n").split("\t") for line in f if line.strip()]
    except subprocess.TimeoutExpired:
        raise OutlookError("Outlook zamanında cevap vermedi.")
    except OSError as e:
        raise OutlookError("Outlook köprüsü çalıştırılamadı: %s" % e)
    finally:
        try:
            os.remove(out)
        except OSError:
            pass


def _check(rows):
    if rows and rows[0][0] == "HATA":
        code = rows[0][1] if len(rows[0]) > 1 else ""
        detail = rows[0][2] if len(rows[0]) > 2 else ""
        raise OutlookError(MESSAGES.get(code, "Outlook hatası.") + (("\n" + detail) if detail else ""))


def selected_messages():
    """Outlook'ta seçili iletiler: [{id, store, subject, sender, time, cls}]."""
    if not available():
        raise OutlookError("Bu özellik yalnızca Windows'ta klasik Outlook ile çalışır.")
    rows = _run(["sec"], timeout=20)
    _check(rows)
    out = []
    for r in rows:
        if r[0] == "ILETI" and len(r) >= 7:
            out.append({"id": r[1], "store": r[2], "subject": r[3], "sender": r[4], "time": r[5], "cls": r[6]})
    if not out:
        raise OutlookError(MESSAGES["BOS"])
    return out


def open_message(info):
    """Asıl iletiyi açar. Kimlik değiştiyse (ileti taşındı) konu ve tarihle arar.
    Dönen değer: güncel (id, store) veya bulunamazsa None."""
    if not available():
        raise OutlookError("Bu özellik yalnızca Windows'ta klasik Outlook ile çalışır.")
    inp = tempfile.mktemp(prefix="hnd_ol_in_", suffix=".txt")
    try:
        with open(inp, "w", encoding="utf-16") as f:
            f.write("\t".join([info.get("id", ""), info.get("store", ""),
                               info.get("subject", ""), info.get("time", "")]) + "\r\n")
        rows = _run(["ac", inp], timeout=90)
    finally:
        try:
            os.remove(inp)
        except OSError:
            pass
    _check(rows)
    if rows and rows[0][0] == "OK" and len(rows[0]) >= 3:
        return rows[0][1], rows[0][2]
    return None


def in_background(widget, func, done):
    """func'u arka planda çalıştırır (pencere donmasın), sonucu done(sonuç, hata) ile bildirir."""
    box = {}

    def work():
        try:
            box["r"] = func()
        except Exception as e:  # noqa: BLE001 - hata kullanıcıya gösterilecek
            box["e"] = e

    th = threading.Thread(target=work, daemon=True)
    th.start()

    def poll():
        if th.is_alive():
            widget.after(100, poll)
        else:
            done(box.get("r"), box.get("e"))
    widget.after(100, poll)


def describe(info):
    """Düz metin karşılığı (liste önizlemesi, Excel)."""
    parts = [info.get("subject") or "(Konusuz ileti)"]
    if info.get("sender"):
        parts.append(info["sender"])
    return "✉ " + " — ".join(parts) + ((" (%s)" % fmt_time(info["time"])) if info.get("time") else "")


def fmt_time(t):
    """'2026-12-12 14:05' -> '12.12.2026 14:05'"""
    try:
        d, h = t.split(" ")
        y, m, g = d.split("-")
        return "%s.%s.%s %s" % (g, m, y, h)
    except ValueError:
        return t
