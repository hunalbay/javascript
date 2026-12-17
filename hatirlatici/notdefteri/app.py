"""Hatırlatıcı Not Defteri - ana pencere, pop-up uyarılar ve arka plan zamanlayıcısı.

Sadece Python standart kütüphanesi (tkinter) kullanılır; ek kurulum gerekmez.
"""

import os
import queue
import socket
import subprocess
import sys
import threading
import traceback
from datetime import datetime, timedelta

import tkinter as tk
from tkinter import messagebox, ttk

from . import core
from .calendar_view import CalendarView
from .detail_view import DetailView
from .summary import SummaryWindow
from .sticky import StickyNote
from .tray import TrayIcon
from .widgets import ask
from . import ekran_dpi, kisayol_tusu, resim, tema, yazi
from .widgets import (ACCENT, ACCENT_SOFT, BG, BORDER, CARD, DANGER, DARK, FIELD, FONT, HEAD, IS_WIN, LINE, MUTED,
                      SUBTLE, TEXT, NoteList, RoundButton, Switch, mix, round_rect, setup_style, tone)

APP_NAME = "Hatırlatıcı Not Defteri"
APP_VERSION = "3.5"
DEVELOPER = "Onur Gülçiçek"
CREDIT = "Bu program %s tarafından geliştirilmiştir." % DEVELOPER
CONTACT_EMAIL = "onurgulcicek@hotmail.com"   # Ayarlar > Hakkında: geliştirici ile iletişim
COPYRIGHT = "Copyright © 2026 %s — Tüm hakları saklıdır." % DEVELOPER
LICENSE_FREE = ("Ücretsiz kullanabilir, paylaşabilir ve dağıtabilirsiniz",
                "Bu program herkesin ücretsiz kullanması için hazırlanmıştır. Kurulum dosyası hiçbir değişiklik "
                "yapılmadan, olduğu gibi kullanılabilir, arkadaşlarınızla paylaşılabilir ve dağıtılabilir.")
LICENSE_DENY = ("Değiştirmek kesinlikle yasaktır",
                "Programın kodlarında, tasarımında, adında veya içeriğinde en ufak bir değişiklik yapılması, "
                "parçalarının başka programlarda kullanılması ve programın ücret karşılığı satılması yasaktır. "
                "Bu program 5846 sayılı Fikir ve Sanat Eserleri Kanunu kapsamında korunmaktadır; izinsiz değişiklik "
                "hukuki ve cezai sorumluluk doğurur.")


def mailto_url():
    """Geliştiriciye e-posta: konu ve sürüm bilgisi hazır."""
    from urllib.parse import quote
    subject = "%s – Öneri / İstek (Sürüm %s)" % (APP_NAME, APP_VERSION)
    body = "Merhaba,\n\n\n\n---\n%s · Sürüm %s" % (APP_NAME, APP_VERSION)
    return "mailto:%s?subject=%s&body=%s" % (CONTACT_EMAIL, quote(subject), quote(body))


def open_mail():
    url = mailto_url()
    try:
        if sys.platform.startswith("win"):
            os.startfile(url)   # varsayılan e-posta programı (Outlook)
        else:
            import webbrowser
            webbrowser.open(url)
        return True
    except OSError:
        return False
SINGLE_PORT = 47613           # aynı anda tek kopya çalışsın diye
TICK_MS = 10 * 1000           # hatırlatmalar 10 saniyede bir kontrol edilir
MAX_POPUPS = 6
FILTERS = ["Aktif", "Hatırlatmalı", "Hatırlatmasız", "Tamamlanan", "Tümü", "Silinenler"]


# --------------------------------------------------------------- tek kopya

def try_become_main_instance(on_show, on_quit=None):
    """Program zaten açıksa ona 'göster' der ve False döner.
    'QUIT' mesajı (kurulum sihirbazı gönderir) programı kaydedip kapatır."""
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        srv.bind(("127.0.0.1", SINGLE_PORT))
    except OSError:
        srv.close()
        try:
            with socket.create_connection(("127.0.0.1", SINGLE_PORT), timeout=2) as c:
                c.sendall(b"SHOW")
        except OSError:
            pass
        return False
    srv.listen(5)

    def loop():
        while True:
            try:
                conn, _ = srv.accept()
                with conn:
                    msg = conn.recv(16)
                    if msg.startswith(b"SHOW"):
                        on_show()
                    elif msg.startswith(b"QUIT") and on_quit:
                        on_quit()
            except OSError:
                return

    threading.Thread(target=loop, daemon=True).start()
    return True


# ------------------------------------- kısayollar ve Windows ile başlatma

SHORTCUT_NAME = "Hatırlatıcı Not Defteri.lnk"


def startup_dir():
    appdata = os.environ.get("APPDATA")
    if not appdata:
        return None
    return os.path.join(appdata, "Microsoft", "Windows", "Start Menu", "Programs", "Startup")


def startup_files():
    """(yeni kısayol, eski .cmd) yolları"""
    d = startup_dir()
    if not d:
        return None, None
    return os.path.join(d, "HatirlaticiNotDefteri.lnk"), os.path.join(d, "HatirlaticiNotDefteri.cmd")


def pythonw_path():
    exe = sys.executable
    d, name = os.path.split(exe)
    if name.lower() == "python.exe" and os.path.exists(os.path.join(d, "pythonw.exe")):
        return os.path.join(d, "pythonw.exe")
    return exe


def _ps(text):
    return "'" + text.replace("'", "''") + "'"


def desktop_dir():
    """Kullanıcının masaüstü klasörü (OneDrive'a taşınmış olsa bile doğru yer)."""
    if IS_WIN:
        try:
            import ctypes
            buf = ctypes.create_unicode_buffer(260)
            if ctypes.windll.shell32.SHGetFolderPathW(None, 0x10, None, 0, buf) == 0:  # CSIDL_DESKTOPDIRECTORY
                return buf.value
        except Exception:
            pass
    return os.path.join(os.path.expanduser("~"), "Desktop")


def _shortcut_ps(folder, name, args="", portable=False):
    """Bir .lnk kısayolu oluşturan PowerShell satırı.
    portable=True: kısayol program klasöründe durur ve klasör taşınsa da çalışır
    ('Başlangıç yeri' boş bırakılınca Windows kısayolun bulunduğu klasörü kullanır)."""
    script = os.path.join(core.app_dir(), "NotDefteri.pyw")
    icon = os.path.join(core.app_dir(), "assets", "icon.ico")
    arguments = ('"NotDefteri.pyw" %s' % args) if portable else ('"%s" %s' % (script, args))
    workdir = "" if portable else core.app_dir()
    return ("$s = $sh.CreateShortcut((Join-Path %s %s)); $s.TargetPath = %s; $s.Arguments = %s; "
            "$s.WorkingDirectory = %s; $s.IconLocation = %s; $s.Description = %s; $s.Save()") % (
        _ps(folder), _ps(name), _ps(pythonw_path()), _ps(arguments.strip()), _ps(workdir),
        _ps(icon + ",0"), _ps(APP_NAME))


def run_powershell(lines):
    if not IS_WIN or not lines:
        return False
    import base64
    cmd = "$ErrorActionPreference = 'Stop'; $sh = New-Object -ComObject WScript.Shell; " + "; ".join(lines)
    try:
        r = subprocess.run(["powershell", "-NoProfile", "-NonInteractive", "-EncodedCommand",
                            base64.b64encode(cmd.encode("utf-16-le")).decode("ascii")],
                           capture_output=True, timeout=30, creationflags=0x08000000)  # pencere açmadan
        return r.returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def _make_lnk(folder, name, args="", portable=False):
    """Kısayolu önce doğrudan Windows ile, olmazsa PowerShell ile oluşturur. Hata metni döner (yoksa None)."""
    from .shortcut import create_lnk
    script = os.path.join(core.app_dir(), "NotDefteri.pyw")
    icon = os.path.join(core.app_dir(), "assets", "icon.ico")
    arguments = ('"NotDefteri.pyw" %s' % args) if portable else ('"%s" %s' % (script, args))
    try:
        create_lnk(os.path.join(folder, name), pythonw_path(), arguments.strip(),
                   "" if portable else core.app_dir(), icon, APP_NAME)
        return None
    except Exception as e:  # noqa: BLE001 - nedenini kayda yazacağız
        first = "%s: %s" % (type(e).__name__, e)
    if run_powershell([_shortcut_ps(folder, name, args, portable)]):
        return None
    return first + " (PowerShell ile de oluşturulamadı)"


def refresh_shortcuts(desktop=True):
    """Kısayolları programın şu anki yerine göre yeniden yazar (taşındıysa onarır, silindiyse geri getirir).
    Hata listesini döner; boşsa her şey yolunda."""
    jobs = [(core.app_dir(), SHORTCUT_NAME, "", True)]
    if desktop:
        jobs.append((desktop_dir(), SHORTCUT_NAME, "", False))
    lnk, old_cmd = startup_files()
    if lnk and autostart_enabled():
        jobs.append((startup_dir(), os.path.basename(lnk), "--otomatik", False))
    errors = []
    for folder, name, args, portable in jobs:
        err = _make_lnk(folder, name, args, portable)
        if err:
            errors.append("%s -> %s" % (os.path.join(folder, name), err))
    if not errors and old_cmd and os.path.exists(old_cmd):
        os.remove(old_cmd)  # eski .cmd yerine artık kısayol var
    return errors


def remove_desktop_shortcut():
    p = os.path.join(desktop_dir(), SHORTCUT_NAME)
    if os.path.exists(p):
        os.remove(p)


def set_autostart(enabled):
    lnk, old_cmd = startup_files()
    if not lnk:
        raise OSError("Başlangıç klasörü bulunamadı (sadece Windows'ta çalışır).")
    for p in (lnk, old_cmd):
        if os.path.exists(p):
            os.remove(p)
    if not enabled:
        return
    if _make_lnk(startup_dir(), os.path.basename(lnk), "--otomatik") is None:
        return
    # PowerShell kullanılamıyorsa eski yöntem (.cmd dosyası)
    script = os.path.join(core.app_dir(), "NotDefteri.pyw")
    with open(old_cmd, "w", encoding="utf-8", newline="") as f:  # \r\n'ler olduğu gibi yazılsın
        f.write('@echo off\r\nchcp 65001 >nul\r\nstart "" "%s" "%s" --otomatik\r\n' % (pythonw_path(), script))


def autostart_enabled():
    return any(p and os.path.exists(p) for p in startup_files())


# ------------------------------------------------- tarih ve saat kutuları

def MaskedField_close_all():
    """Açık takvim / saat seçicilerini kapatır."""
    from .datefield import MaskedField
    for f in list(MaskedField.open_fields):
        f.close_picker()


def date_entry(parent, var, **kw):
    """Sadece rakam; ayraçlar sabit; tıklayınca Türkçe takvim açılır."""
    from .datefield import MaskedField
    return MaskedField(parent, var, "date", **kw)


def time_entry(parent, var, **kw):
    from .datefield import MaskedField
    return MaskedField(parent, var, "time", **kw)


def from_picker_open():
    """Takvim / saat seçicisi açıksa Esc önce onu kapatır (not alanına dokunmaz)."""
    from .datefield import MaskedField
    if MaskedField.open_fields:
        MaskedField_close_all()
        return True
    return False


# ------------------------------------------------------------------ yardımcı

def section_label(parent, text):
    return tk.Label(parent, text=text, bg=parent.cget("bg"), fg=MUTED, font=(FONT, 9, "bold"))


def card(parent):
    return tk.Frame(parent, bg=CARD, highlightthickness=1, highlightbackground=BORDER, highlightcolor=BORDER)


# ------------------------------------------------------------------ pop-up

class Popup(tk.Toplevel):
    W = 420

    def __init__(self, app, note):
        super().__init__(app.root)
        self.app = app
        self.note_id = note["id"]
        try:  # Windows ekran ölçeği (%125, %150...) için genişliği büyüt
            self.W = int(Popup.W * max(1.0, self.winfo_fpixels("1i") / 96.0))
        except tk.TclError:
            pass
        color = core.PRIORITY_COLOR.get(note.get("priority"), ACCENT)

        self.title("Hatırlatma - " + (note.get("title") or "Not"))
        self.configure(bg=BORDER)
        self.resizable(False, False)
        self.attributes("-topmost", True)
        if IS_WIN:
            self.attributes("-toolwindow", True)
        self.protocol("WM_DELETE_WINDOW", self.dismiss)  # ✕ yalnızca pencereyi kapatır; erteleme yapmaz

        box = tk.Frame(self, bg=CARD)
        box.pack(fill="both", expand=True, padx=1, pady=1)
        tk.Frame(box, bg=color, height=5).pack(fill="x")
        body = tk.Frame(box, bg=CARD)
        body.pack(fill="both", expand=True, padx=20, pady=16)

        h = tk.Frame(body, bg=CARD)
        h.pack(fill="x")
        tk.Label(h, text=core.PRIORITY_NAME.get(note.get("priority"), "Normal").upper(),
                 bg=mix(color, CARD, 0.86), fg=tone(color), font=(FONT, 8, "bold"), padx=8, pady=1).pack(side="left")
        tk.Label(h, text=core.fmt_friendly(core.from_iso(note.get("next_at"))), bg=CARD, fg=MUTED,
                 font=(FONT, 9)).pack(side="right")

        tk.Label(body, text=note.get("title") or "(Başlıksız not)", bg=CARD, fg=TEXT, font=(FONT, 15, "bold"),
                 wraplength=self.W - 44, justify="left", anchor="w").pack(fill="x", pady=(10, 2))
        text = (note.get("body") or "").strip()
        if len(text) > 400:
            text = text[:400] + " ..."
        if text:
            tk.Label(body, text=text, bg=CARD, fg=MUTED, font=(FONT, 10), wraplength=self.W - 44,
                     justify="left", anchor="w").pack(fill="x")
        rep = core.describe_repeat(note.get("repeat"))
        if rep:
            nxt = core.first_occurrence(core.from_iso(note["remind_at"]), note["repeat"], datetime.now()) \
                if note.get("remind_at") else None
            if nxt:
                rep += "  ·  sonraki: " + core.fmt_friendly(nxt)
            tk.Label(body, text="↻ " + rep, bg=CARD, fg=SUBTLE, font=(FONT, 9), anchor="w").pack(fill="x", pady=(6, 0))

        tk.Frame(body, bg=LINE, height=1).pack(fill="x", pady=14)
        section_label(body, "ERTELE").pack(anchor="w", pady=(0, 6))
        s1 = tk.Frame(body, bg=CARD)
        s1.pack(anchor="w")
        for label, mins in (("15 dk", 15), ("1 saat", 60), ("4 saat", 240)):
            RoundButton(s1, label, kind="secondary", pady=6, padx=12, minwidth=80,
                        command=lambda m=mins: self.snooze_minutes(m)).pack(side="left", padx=(0, 8))

        target = (datetime.now() + timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
        self.date_var = tk.StringVar(value=target.strftime("%d.%m.%Y"))
        self.time_var = tk.StringVar(value=target.strftime("%H:%M"))
        s2 = tk.Frame(body, bg=CARD)
        s2.pack(anchor="w", pady=(10, 0))
        date_entry(s2, self.date_var).pack(side="left")
        time_entry(s2, self.time_var).pack(side="left", padx=8)
        RoundButton(s2, "Bu zamana ertele", kind="soft", pady=6, command=self.snooze_custom).pack(side="left")
        s3 = tk.Frame(body, bg=CARD)
        s3.pack(anchor="w", pady=(4, 0))
        for label, days in (("Bugün", 0), ("Yarın", 1), ("Pazartesi", None)):
            RoundButton(s3, label, kind="ghost", size=9, pady=2, padx=6,
                        command=lambda d=days: self.set_day(d)).pack(side="left")

        f = tk.Frame(body, bg=CARD)
        f.pack(fill="x", pady=(16, 0))
        RoundButton(f, "Notu aç", kind="ghost", pady=7, command=self.open_note).pack(side="left")
        RoundButton(f, "Kapat", kind="primary", bold=True, pady=7, padx=20, command=self.dismiss).pack(side="right")
        if core.is_repeating(note):
            RoundButton(f, "Tekrarı bitir", kind="ghost", pady=7, command=self.complete).pack(side="right", padx=(8, 0))
            RoundButton(f, "✓  Bu seferki tamam", kind="secondary", pady=7,
                        command=self.skip).pack(side="right", padx=8)
        else:
            RoundButton(f, "✓  Tamamlandı", kind="secondary", pady=7, command=self.complete).pack(side="right", padx=8)
        tk.Label(body, text="Kapat ya da Notu aç notu değiştirmez: tamamlamak ya da ertelemek için yukarıdaki "
                 "düğmeleri kullanın.", bg=CARD, fg=SUBTLE, font=(FONT, 8), wraplength=self.W - 44,
                 justify="left", anchor="w").pack(fill="x", pady=(8, 0))

        self.centered = note.get("priority") == "kritik"
        self.place_on_screen(app.popups.values())

    def place_on_screen(self, others):
        """Kritik olanlar ekranın ortasına, diğerleri sağ alttan yukarı doğru dizilir."""
        self.update_idletasks()
        w, h = max(self.W, self.winfo_reqwidth()), self.winfo_reqheight()
        sw, sh = self.winfo_screenwidth(), self.winfo_screenheight()
        if self.centered:
            n = sum(1 for p in others if p.centered)
            x = (sw - w) // 2 + n * 28
            y = (sh - h) // 3 + n * 28
        else:
            x, y = sw - w - 16, sh - 70 - h
            stacked = [p for p in others if not p.centered]
            if stacked:
                last = stacked[-1]
                x, y = last.pos[0], last.pos[1] - h - 40
                if y < 10:  # sütun doldu, sola yeni sütun
                    x, y = last.pos[0] - w - 16, sh - 70 - h
        self.pos = (x, y)
        self.geometry("%dx%d+%d+%d" % (w, h, max(0, x), max(0, y)))
        self.deiconify()
        self.lift()

    def set_day(self, days):
        today = datetime.now()
        if days is None:  # bir sonraki pazartesi
            days = (7 - today.weekday()) % 7 or 7
        self.date_var.set((today + timedelta(days=days)).strftime("%d.%m.%Y"))

    def snooze_minutes(self, mins):
        self.app.popup_action(self, "snooze", datetime.now().replace(second=0, microsecond=0) + timedelta(minutes=mins))

    def snooze_custom(self):
        dt = core.parse_dt(self.date_var.get(), self.time_var.get())
        if dt is None:
            messagebox.showerror("Hatalı tarih", "Gün ve saati rakamla yazın.\nÖrnek: 15112026  1430", parent=self)
            return
        if dt <= datetime.now():
            messagebox.showerror("Geçmiş zaman", "Lütfen ileri bir gün ve saat seçin.", parent=self)
            return
        self.app.popup_action(self, "snooze", dt)

    def dismiss(self):
        self.app.popup_action(self, "dismiss")

    def complete(self):
        self.app.popup_action(self, "complete")

    def skip(self):
        self.app.popup_action(self, "skip")

    def open_note(self):
        self.app.popup_action(self, "open")


class SnoozeDialog(tk.Toplevel):
    """Listedeki "⏰ Ertele" kutucuğu: şu anki saat ile notun hatırlatma zamanını gösterir, yeni zaman seçilir."""

    def __init__(self, app, note, anchor=None):
        super().__init__(app.root)
        self.app = app
        self.note_id = note["id"]
        self.title("Ertele - " + (note.get("title") or "Not"))
        self.configure(bg=BORDER)
        self.resizable(False, False)
        self.transient(app.root)
        if IS_WIN:
            self.attributes("-toolwindow", True)
        self.protocol("WM_DELETE_WINDOW", self.cancel)
        self.bind("<Escape>", lambda e: self.cancel())

        box = tk.Frame(self, bg=CARD)
        box.pack(fill="both", expand=True, padx=1, pady=1)
        tk.Frame(box, bg=ACCENT, height=4).pack(fill="x")
        body = tk.Frame(box, bg=CARD)
        body.pack(fill="both", expand=True, padx=20, pady=14)
        section_label(body, "ERTELE").pack(anchor="w")
        tk.Label(body, text=note.get("title") or "(Başlıksız not)", bg=CARD, fg=TEXT, font=(FONT, 12, "bold"),
                 wraplength=380, justify="left", anchor="w").pack(fill="x", pady=(4, 8))

        info_bg = mix(ACCENT, CARD, 0.93)
        info = tk.Frame(body, bg=info_bg)
        info.pack(fill="x")
        self.now_lbl = self._info_row(info, info_bg, "Şu an", TEXT)
        self.due_lbl = self._info_row(info, info_bg, "Hatırlatma", TEXT)
        self.due = core.from_iso(note.get("next_at"))
        self._tick()

        tk.Frame(body, bg=CARD, height=10).pack()
        s1 = tk.Frame(body, bg=CARD)
        s1.pack(anchor="w")
        for label, mins in (("15 dk", 15), ("1 saat", 60), ("4 saat", 240), ("Yarın 09:00", None)):
            RoundButton(s1, label, kind="secondary", pady=6, padx=12, minwidth=70,
                        command=lambda m=mins: self.quick(m)).pack(side="left", padx=(0, 8))

        target = (datetime.now() + timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
        self.date_var = tk.StringVar(value=target.strftime("%d.%m.%Y"))
        self.time_var = tk.StringVar(value=target.strftime("%H:%M"))
        s2 = tk.Frame(body, bg=CARD)
        s2.pack(anchor="w", pady=(10, 0))
        tk.Label(s2, text="Gün", bg=CARD, fg=MUTED, font=(FONT, 9)).pack(side="left", padx=(0, 6))
        date_entry(s2, self.date_var).pack(side="left")
        tk.Label(s2, text="Saat", bg=CARD, fg=MUTED, font=(FONT, 9)).pack(side="left", padx=(12, 6))
        time_entry(s2, self.time_var).pack(side="left")
        s3 = tk.Frame(body, bg=CARD)
        s3.pack(anchor="w", pady=(4, 0))
        for label, days in (("Bugün", 0), ("Yarın", 1), ("Pazartesi", None)):
            RoundButton(s3, label, kind="ghost", size=9, pady=2, padx=6,
                        command=lambda d=days: Popup.set_day(self, d)).pack(side="left")

        f = tk.Frame(body, bg=CARD)
        f.pack(fill="x", pady=(14, 0))
        RoundButton(f, "Vazgeç", kind="ghost", pady=7, command=self.cancel).pack(side="left")
        RoundButton(f, "⏰  Ertele", kind="primary", bold=True, pady=7, padx=22,
                    command=self.confirm).pack(side="right")
        self.bind("<Return>", lambda e: self.confirm())
        self.place_near(anchor)

    def _info_row(self, parent, bg, label, fg):
        r = tk.Frame(parent, bg=bg)
        r.pack(fill="x", padx=10, pady=3)
        tk.Label(r, text=label, bg=bg, fg=MUTED, font=(FONT, 9), width=10, anchor="w").pack(side="left")
        lbl = tk.Label(r, text="", bg=bg, fg=fg, font=(FONT, 10, "bold"))
        lbl.pack(side="left")
        return lbl

    def _tick(self):
        """Şu an ve kalan süre dakika dakika güncellenir."""
        if not self.winfo_exists():
            return
        now = datetime.now()
        self.now_lbl.configure(text=core.fmt_dt(now))
        if self.due:
            text, level = core.remaining(self.due, now)
            self.due_lbl.configure(text="%s   (%s)" % (core.fmt_friendly(self.due, now), text),
                                   fg=tone(core.REMAIN_COLORS[level]))
        else:
            self.due_lbl.configure(text="—", fg=MUTED)
        self._job = self.after(max(1000, (60 - now.second) * 1000), self._tick)

    def place_near(self, anchor):
        self.update_idletasks()
        w, h = self.winfo_reqwidth(), self.winfo_reqheight()
        sw, sh = self.winfo_screenwidth(), self.winfo_screenheight()
        try:
            x, y = anchor.winfo_rootx(), anchor.winfo_rooty() + anchor.winfo_height() + 4
        except (AttributeError, tk.TclError):
            r = self.app.root
            x, y = r.winfo_rootx() + (r.winfo_width() - w) // 2, r.winfo_rooty() + (r.winfo_height() - h) // 3
        x = max(0, min(x, sw - w - 8))
        if y + h > sh - 48:
            y = max(0, sh - 48 - h)
        self.geometry("+%d+%d" % (x, y))
        self.deiconify()
        self.lift()
        self.focus_force()

    def quick(self, mins):
        now = datetime.now().replace(second=0, microsecond=0)
        if mins is None:  # Yarın 09:00
            dt = (now + timedelta(days=1)).replace(hour=9, minute=0)
        else:
            dt = now + timedelta(minutes=mins)
        self.app.snooze_note(self, dt)

    def confirm(self):
        dt = core.parse_dt(self.date_var.get(), self.time_var.get())
        if dt is None:
            messagebox.showerror("Hatalı tarih", "Gün ve saati rakamla yazın.\nÖrnek: 15112026  1430", parent=self)
            return
        if dt <= datetime.now():
            messagebox.showerror("Geçmiş zaman", "Lütfen ileri bir gün ve saat seçin.", parent=self)
            return
        self.app.snooze_note(self, dt)

    def cancel(self):
        MaskedField_close_all()
        if self.app.snooze_dlg is self:
            self.app.snooze_dlg = None
        self.destroy()


# ----------------------------------------------------------- ana pencere

class App:
    def __init__(self, root, store, start_hidden=False, use_tray=True, requests=None):
        self.root = root
        self.store = store
        resim.set_folder(store.dir)   # nota yapıştırılan ekran görüntüleri: veriler\resimler
        self.popups = {}
        # Kapat / ✕ / Notu aç ile kapatılan uyarılar: (not, zaman) — program açık kaldıkça aynı uyarı yeniden
        # açılmaz; not "geçti" olarak listede kalır. Program yeniden açılınca bekleyen not yine hatırlatılır.
        self.popup_seen = set()
        self.snooze_dlg = None      # listedeki "⏰ Ertele" penceresi
        self.current_id = None
        self.loaded_state = None
        self.requests = requests or queue.Queue()   # simge ve ikinci açılıştan gelen istekler
        self._flash_job = None

        # Yazı tipi ve boyutu (Ayarlar › Görünüm › Yazı). Taban: Windows'un pencerenin bulunduğu ekran için
        # seçtiği ölçek (bilinmiyorsa ana ekran ölçeği) × kullanıcının seçtiği boyut.
        self._base_dpi = ekran_dpi.current(root)
        self._was_zoomed = False
        yazi.apply_family(yazi.family_of(store.settings))
        self._text_dpi = self._text_target()
        ekran_dpi.set_scaling(root, self._text_dpi)
        self._text_pending = None

        root.title(APP_NAME)
        try:  # Windows ekran ölçeği (%125, %150...) için pencereyi de büyüt
            scale = max(1.0, root.winfo_fpixels("1i") / 96.0)
        except tk.TclError:
            scale = 1.0
        # Görev çubuğu hariç alana sığsın (başlık çubuğu dahil); alt kısım görev çubuğunun altına kaymasın
        l, t, r, b = ekran_dpi.work_area(root)
        aw, ah = r - l, b - t
        bar = int(40 * scale)  # başlık çubuğu + kenarlar
        w, h = min(int(1100 * scale), aw - 40), min(int(900 * scale), ah - bar - 20)
        root.geometry("%dx%d+%d+%d" % (w, h, l + (aw - w) // 2, t + max(0, (ah - h - bar) // 2)))
        root.minsize(min(int(900 * scale), w), min(int(640 * scale), h))
        root.protocol("WM_DELETE_WINDOW", self.hide)
        try:
            self.icon = tk.PhotoImage(file=os.path.join(core.app_dir(), "assets", "icon.png"))
            root.iconphoto(True, self.icon)
        except tk.TclError:
            pass
        if IS_WIN:
            try:
                root.iconbitmap(default=os.path.join(core.app_dir(), "assets", "icon.ico"))
            except tk.TclError:
                pass

        setup_style(root)
        self.build_ui()
        self.refresh_list()
        self.reset_editor()  # not alanı başta kapalı; "+ Yeni not" ile açılır

        self.sticky = None
        self._last_minute = None
        # "Açılışta yapışkan notu da aç" işaretliyse ya da en son açık bırakıldıysa
        if self.store.settings.get("sticky_on_startup") or self.store.settings.get("sticky_enabled"):
            self.set_sticky(True)

        self.tray = None
        if use_tray and TrayIcon.supported():
            self.tray = TrayIcon(os.path.join(core.app_dir(), "assets", "icon.ico"), APP_NAME, self.requests.put)
            if not self.tray.start():
                self.tray = None
        # Hızlı not kısayolu (varsayılan Win+Shift+N): arka plandayken de çalışır
        self.hotkey = kisayol_tusu.GlobalHotkey(lambda: self.requests.put("hotkey"))
        self.hotkey_status = self.apply_hotkey()
        if start_hidden:
            self.hide(quiet=True)
            if self.tray:
                self.tray.balloon("Hatırlatıcı başladı", "Arka planda çalışıyor. Açmak için saatin yanındaki "
                                  "mavi not simgesine çift tıklayın.")
        if IS_WIN:
            threading.Thread(target=self._refresh_shortcuts, daemon=True).start()
        root.after(1500, self.tick)
        root.after(2500, self.maybe_show_summary)
        root.after(4000, self.maybe_warn_holidays)
        root.after(200, self.poll_requests)
        # Monitörler arası geçiş: pencere ölçeği farklı bir monitöre geçince yazılar o monitöre göre ayarlanır
        self._dpi_job = None
        root.bind("<Configure>", self._dpi_configure, add="+")
        self._area = None
        root.after(300, self.check_dpi)

    # ---------------------------------------------------------- boyutlandırma tutamağı
    def _build_grip(self):
        """Sağ alt köşede boyutlandırma tutamağı: Windows'un dar kenarından daha kolay tutulur."""
        k = ekran_dpi.current(self.root) / 96.0
        size = max(16, int(18 * k))
        cursor = "size_nw_se" if IS_WIN else "bottom_right_corner"
        g = tk.Canvas(self.root, width=size, height=size, bg=BG, highlightthickness=0, bd=0, cursor=cursor)
        step, r = size / 3.6, max(1.2, 1.5 * k)
        for i in range(3):          # Windows'taki gibi üçgen dizilmiş noktalar
            for j in range(3 - i):
                x, y = size - 3 - j * step, size - 3 - i * step
                g.create_oval(x - r, y - r, x + r, y + r, fill=MUTED, outline="")
        g.bind("<ButtonPress-1>", self._grip_press)
        g.bind("<B1-Motion>", self._grip_drag)
        g.bind("<ButtonRelease-1>", lambda e: setattr(self, "_grip_start", None))
        self.grip = g
        self._grip_start = None
        self._sync_grip()

    def _sync_grip(self):
        """Pencere ekranı kaplayınca (büyütülmüş) tutamak gizlenir."""
        g = getattr(self, "grip", None)
        if g is None or not g.winfo_exists():
            return
        try:
            zoomed = self.root.state() == "zoomed"
        except tk.TclError:
            zoomed = False
        if zoomed:
            g.place_forget()
        elif not g.winfo_manager():
            g.place(relx=1.0, rely=1.0, anchor="se", x=-3, y=-3)
            g.tk.call("raise", g._w)  # Canvas.lift öğe kaldırır; pencereyi öne almak için raise

    def _grip_press(self, e):
        l, t, r, b = ekran_dpi.work_area(self.root)
        fw, fh = ekran_dpi.frame_size(self.root)
        # sürükleme boyunca en fazla: monitörün görev çubuğu hariç alanı
        self._grip_start = (e.x_root, e.y_root, self.root.winfo_width(), self.root.winfo_height(),
                            r - self.root.winfo_x() - fw, b - self.root.winfo_y() - fh)

    def _grip_drag(self, e):
        if not self._grip_start:
            return
        x0, y0, w0, h0, maxw, maxh = self._grip_start
        mw, mh = self.root.minsize()
        w = max(mw, min(w0 + e.x_root - x0, maxw))
        h = max(mh, min(h0 + e.y_root - y0, maxh))
        self.root.geometry("%dx%d" % (w, h))

    # ---------------------------------------------------------- ekran ölçeği (DPI)
    def _dpi_configure(self, e):
        if e.widget is not self.root:
            return
        self._sync_grip()
        if self._dpi_job:
            self.root.after_cancel(self._dpi_job)
        self._dpi_job = self.root.after(400, self.check_dpi)  # sürükleme bitince bir kez bak

    def check_dpi(self):
        """Pencere taşınınca / boyutlanınca (sürükleme bitince): ekran dışına ya da görev çubuğunun altına
        taşmışsa içeri alınır; başka monitöre geçtiyse pencere o ekranda da aynı oranı kaplar.
        Yazılar her monitörde Windows'un o ekran için seçtiği ölçeğe göre ayarlanır."""
        self._dpi_job = None
        if ekran_dpi.mouse_down():   # hâlâ sürükleniyor: bırakınca bakılır
            self._dpi_job = self.root.after(300, self.check_dpi)
            return
        r = self.root
        try:
            st = r.state()
            if st == "zoomed":            # ekranı kaplıyor: yer ayarı yok, yalnız yazı boyutu
                target = self._text_target()
                if abs(target - self._text_dpi) >= 1:
                    self._apply_text(target)
                return
            if st != "normal":   # simge durumunda ya da gizli
                return
            area = ekran_dpi.work_area(r)
            if self._area is not None and area != self._area:
                self._monitor_changed(self._area, area)
            elif not ekran_dpi.is_inside(r):
                ekran_dpi.fit(r)
            self._area = ekran_dpi.work_area(r)
            target = self._text_target()
            if abs(target - self._text_dpi) >= 1:
                self._apply_text(target)
            else:
                self._text_pending = None
        except tk.TclError:
            pass

    def _text_target(self):
        """Bu monitörde yazının boyutu: Windows'un bu ekran için seçtiği ölçek × kullanıcının seçtiği boyut.
        Boyut düğmeleri, açılış ve ekran değişimi hep bu tek hesabı kullanır (değerler birbirini bozmaz)."""
        return round(ekran_dpi.monitor_dpi(self.root, self._base_dpi) * yazi.scale_of(self.store.settings), 2)

    def _apply_text(self, target):
        """Yazı boyutu değişir, pencere içi yeniden kurulur. Not alanında kaydedilmemiş yazı varsa beklenir
        (yazı kaybolmasın); not kaydedilince ya da kapatılınca uygulanır."""
        if self.editor_shown and self._has_changes():
            self._text_pending = target
            self.root.after(2000, self.check_dpi)
            return
        self._text_dpi, self._text_pending = target, None
        ekran_dpi.set_scaling(self.root, target)
        settings_open = self.settings_page is not None and self.settings_page.winfo_ismapped()
        shown = self.detail.note_id if self.detail_shown else None
        self._rebuild_ui()
        if shown and self.store.get(shown):
            self.open_detail(shown)
        if settings_open:
            self.open_settings()

    def set_font(self, family=None, scale=None):
        """Ayarlar › Görünüm › Yazı: yazı tipi / boyutu hemen uygulanır."""
        st = self.store.settings
        new_family = family or yazi.family_of(st)
        new_scale = scale if scale is not None else yazi.scale_of(st)
        if new_family == yazi.family_of(st) and abs(new_scale - yazi.scale_of(st)) < 0.001:
            return
        if not self.confirm_discard():
            return
        if new_family == yazi.DEFAULT_FAMILY:
            st.pop("font_family", None)
        else:
            st["font_family"] = new_family
        st["font_scale"] = new_scale
        self.store.save()
        yazi.apply_family(new_family)
        self._text_dpi = self._text_target()
        ekran_dpi.set_scaling(self.root, self._text_dpi)
        self._rebuild_ui()
        self.open_settings()
        self.settings_page.show("gorunum")

    def _monitor_changed(self, old_area, new_area):
        """Pencere başka monitöre geçti: o ekranın da aynı oranını kaplar, dışarı taşmaz.
        (Yazı boyutu ardından _text_target ile o ekrana göre ayarlanır.)"""
        r = self.root
        ow, oh = max(1, old_area[2] - old_area[0]), max(1, old_area[3] - old_area[1])
        nw, nh = new_area[2] - new_area[0], new_area[3] - new_area[1]
        w, h = r.winfo_width() * nw / float(ow), r.winfo_height() * nh / float(oh)
        k = ekran_dpi.current(r) / 96.0
        r.minsize(min(int(900 * k), int(nw * 0.6)), min(int(640 * k), int(nh * 0.6)))
        ekran_dpi.fit(r, w, h)

    # ---------------------------------------------------------- arayüz
    def build_ui(self):
        root = self.root
        root.bind_all("<Control-n>", lambda e: self.open_new_note())
        root.bind("<Escape>", lambda e: self.close_settings() if self.settings_page is not None and
                  self.settings_page.winfo_ismapped() else
                  (self.close_detail() if self.detail_shown else self.esc_editor()))
        for seq in ("<Control-s>", "<Control-S>"):
            root.bind_all(seq, lambda e: (self.ctrl_s(), "break")[1])
        self.side_mode = self.store.settings.get("note_side") == "sag"   # not sağda mı açılır

        # Üst başlık çubuğu
        head = tk.Frame(root, bg=HEAD)
        head.pack(fill="x")
        tk.Frame(root, bg=LINE if DARK else BORDER, height=1).pack(fill="x")
        hl = tk.Frame(head, bg=HEAD)
        hl.pack(side="left", padx=20, pady=12)
        logo = tk.Canvas(hl, width=34, height=34, bg=HEAD, highlightthickness=0)
        logo.pack(side="left", padx=(0, 10))
        round_rect(logo, 1, 1, 33, 33, 9, fill=ACCENT, outline="")
        for y in (11, 17, 23):
            logo.create_line(10, y, 24 if y < 23 else 18, y, fill="white", width=2.5, capstyle="round")
        tt = tk.Frame(hl, bg=HEAD)
        tt.pack(side="left")
        tk.Label(tt, text="Notlarım", bg=HEAD, fg=TEXT, font=(FONT, 15, "bold")).pack(anchor="w")
        self.summary = tk.Label(tt, text="", bg=HEAD, fg=MUTED, font=(FONT, 9))
        self.summary.pack(anchor="w")

        hr = tk.Frame(head, bg=HEAD)
        hr.pack(side="right", padx=20)
        RoundButton(hr, "+  Yeni not", kind="primary", bold=True, padx=16, pady=8,
                    command=self.open_new_note).pack(side="right")
        self.settings_btn = RoundButton(hr, "Ayarlar", kind="ghost", pady=8, command=self.open_settings)
        self.settings_btn.pack(side="right", padx=(8, 8))
        RoundButton(hr, "⇩  Excel'e aktar", kind="ghost", pady=8, command=self.export_excel).pack(side="right")
        RoundButton(hr, "⏻  Tamamen kapat", kind="danger", pady=8, command=self.quit).pack(side="right")

        self.autostart_var = tk.BooleanVar(value=autostart_enabled())
        self.minimized_var = tk.BooleanVar(value=bool(self.store.settings.get("start_minimized", False)))
        self.sticky_var = tk.BooleanVar(value=bool(self.store.settings.get("sticky_enabled")))
        self.sticky_startup_var = tk.BooleanVar(value=bool(self.store.settings.get("sticky_on_startup")))
        self.desktop_var = tk.BooleanVar(value=self.store.settings.get("desktop_shortcut", True))
        self.summary_var = tk.BooleanVar(value=self.store.settings.get("summary_daily", True))
        self.mali_list_var = tk.BooleanVar(value=bool(self.store.settings.get("mali_in_list", False)))
        self.holidays_var = tk.BooleanVar(value=bool(self.store.settings.get("show_holidays", True)))

        body = tk.Frame(root, bg=BG)
        body.pack(fill="both", expand=True, padx=20, pady=(14, 6))
        self.main_body = body
        self.settings_page = None

        # Arama ve filtreler
        tb = tk.Frame(body, bg=BG)
        tb.pack(fill="x", pady=(0, 12))
        self.search_var = tk.StringVar()
        self.search_var.trace_add("write", lambda *a: self.refresh_list())
        se = ttk.Entry(tb, textvariable=self.search_var, width=15)
        se.pack(side="left")
        self._placeholder(se, self.search_var, "Notlarda ara...")
        # Liste / Takvim görünümü
        self.view = self.store.settings.get("view", "liste")
        # seçili Liste/Takvim ve süzgeç düğmesi
        seg_colors = (ACCENT_SOFT, tone(ACCENT), mix(ACCENT, BG, 0.55)) if DARK else (CARD, ACCENT, BORDER)
        vw = tk.Frame(tb, bg=BG)
        vw.pack(side="left", padx=(10, 0))
        self.view_btns = {}
        for key, label in (("liste", "☰  Liste"), ("takvim", "▦  Takvim")):
            b = RoundButton(vw, label, kind="ghost", pady=6, padx=10, active_colors=seg_colors,
                            command=lambda k=key: self.set_view(k))
            b.pack(side="left", padx=2)
            self.view_btns[key] = b
        # Not nerede açılsın: altta (eski) ya da sağda (posta programı gibi)
        sd = tk.Frame(tb, bg=BG)
        sd.pack(side="left", padx=(6, 0))
        tk.Label(sd, text="Not:", bg=BG, fg=MUTED, font=(FONT, 9)).pack(side="left", padx=(0, 2))
        self.side_btns = {}
        for key, label in (("alt", "⬓ Altta"), ("sag", "◨ Sağda")):
            b = RoundButton(sd, label, kind="ghost", size=9, pady=5, padx=6, active_colors=seg_colors,
                            command=lambda k=key: self.set_note_side(k))
            b.pack(side="left", padx=1)
            b.set_active((key == "sag") == self.side_mode)
            self.side_btns[key] = b
        self.filter_var = tk.StringVar(value=FILTERS[0])
        seg = tk.Frame(tb, bg=BG)
        seg.pack(side="right")
        self.filter_btns = {}
        for f in FILTERS:
            b = RoundButton(seg, f, kind="ghost", pady=6, padx=7, active_colors=seg_colors,
                            command=lambda f=f: self.filter_var.set(f))
            b.pack(side="left", padx=2)
            self.filter_btns[f] = b
        self.filter_var.trace_add("write", lambda *a: self._sync_filters())
        self._sync_filters()

        paned = ttk.PanedWindow(body, orient="horizontal" if self.side_mode else "vertical")
        paned.pack(fill="both", expand=True)
        self.paned = paned
        if self.side_mode:  # bölme çizgisi sürüklenince genişlik oranı hatırlansın
            paned.bind("<ButtonRelease-1>", lambda e: self._remember_split(), add="+")

        # Liste kartı
        lc = card(paned)
        self.list = NoteList(lc, self.select_note, self.toggle_from_list, on_edit=self.edit_note,
                             on_delete=self.delete_note_by_id, on_open=self.open_detail)
        self.list.on_restore = self.restore_from_trash
        self.list.on_delete_forever = self.delete_forever_from_trash
        self.list.on_header = self.toggle_group
        self.list.on_snooze = self.open_snooze
        self.list.pack(fill="both", expand=True)
        self.list_card = lc
        cc = card(paned)
        self.calendar = CalendarView(cc, on_edit=self.open_detail, on_new_at=self.new_note_at, on_move=self.move_note_to,
                                     on_mali=self.open_mali)
        self.calendar.show_holidays = bool(self.store.settings.get("show_holidays", True))
        self.calendar.pack(fill="both", expand=True)
        self.calendar_card = cc
        top_card = cc if self.view == "takvim" else lc
        paned.add(top_card, weight=1)
        for k, b in self.view_btns.items():
            b.set_active(k == self.view)

        # Düzenleyici kartı
        # Görüntüleme kartı: listede bir nota tıklayınca notun tamamı (salt okunur)
        dc = card(paned)
        self.detail = DetailView(dc, on_edit=self._edit_from_detail, on_done=self._done_from_detail,
                                 on_skip=self._skip_from_detail, on_close=self.close_detail,
                                 on_delete=self.delete_note_by_id)
        self.detail.pack(fill="both", expand=True)
        self.detail.text.on_mail_moved = self._mail_moved
        self.detail_card = dc
        self.detail_shown = False

        ec = card(paned)  # "+ Yeni not" / "Düzenle" ile açılır, kaydedince kapanır
        self.editor_card = ec
        self.editor_shown = False
        inner = tk.Frame(ec, bg=CARD)
        inner.pack(fill="both", expand=True, padx=20, pady=14)

        tw = tk.Frame(inner, bg=CARD)
        tw.pack(fill="x")
        self.title_var = tk.StringVar()
        self.title_entry = tk.Entry(tw, textvariable=self.title_var, bg=CARD, fg=TEXT, relief="flat",
                                    font=(FONT, 15, "bold"), insertbackground=ACCENT, insertwidth=2,
                                    highlightthickness=0)
        self.edit_badge = tk.Label(tw, text="YENİ NOT   ✕", bg=ACCENT_SOFT, fg=ACCENT, font=(FONT, 8, "bold"),
                                   padx=8, pady=2, cursor="hand2")
        self.edit_badge.bind("<Button-1>", lambda e: self.close_editor())  # not alanını kapat
        self.edit_badge.pack(side="right", padx=(8, 0))
        self.title_entry.pack(side="left", fill="x", expand=True)
        # Soluk "Başlık yazın..." yazısı imlecin sağında durur; imleç her zaman görünür.
        hint = tk.Label(tw, text="Başlık yazın...", bg=CARD, fg=SUBTLE, font=(FONT, 15, "bold"),
                        cursor="xterm", padx=0, bd=0)
        hint.bind("<Button-1>", lambda e: self.title_entry.focus_set())

        def sync_hint(*_):
            if self.title_var.get():
                hint.place_forget()
            else:
                hint.place(x=6, rely=0.5, anchor="w")
        self.title_var.trace_add("write", sync_hint)
        sync_hint()
        title_line = tk.Frame(inner, bg=BORDER, height=1)
        title_line.pack(fill="x", pady=(6, 12))
        self.title_entry.bind("<FocusIn>", lambda e: title_line.configure(bg=ACCENT, height=2), add="+")
        self.title_entry.bind("<FocusOut>", lambda e: title_line.configure(bg=BORDER, height=1), add="+")

        ft = tk.Frame(inner, bg=CARD)  # düğmeler: yer daralırsa önce not alanı küçülsün
        ft.pack(side="bottom", fill="x", pady=(14, 0))
        work = tk.Frame(inner, bg=CARD)
        work.pack(fill="both", expand=True)
        side = tk.Frame(work, bg=CARD)
        tf = tk.Frame(work, bg=CARD)
        self._ed_side, self._ed_tf = side, tf
        self.editor_full = False
        self._editor_layout(wide=not self.side_mode)  # sağdaki dar alanda önem / hatırlatıcı / tekrar notun altında
        section_label(tf, "NOT").pack(anchor="w", pady=(0, 4))
        from .richtext import RichEditor
        self.rich_editor = RichEditor(tf, flash=lambda m: self.flash_status(m),
                                      height=6, width=30, wrap="word", relief="flat", bg=FIELD, fg=TEXT,
                                      font=(FONT, 10), undo=True, highlightthickness=1,
                                      highlightbackground=BORDER, highlightcolor=ACCENT, padx=10, pady=8,
                                      insertbackground=TEXT)
        self.rich_editor.pack(fill="both", expand=True)
        self.body_text = self.rich_editor.text

        section_label(side, "ÖNEM DERECESİ").pack(anchor="w", pady=(0, 4))
        pr = tk.Frame(side, bg=CARD)
        pr.pack(anchor="w")
        self.priority_var = tk.StringVar(value="normal")
        self.priority_btns = {}
        for k, name, color in core.PRIORITIES:
            b = RoundButton(pr, name, kind="secondary", pady=5, padx=12, minwidth=76,
                            active_colors=(color, "#ffffff", color), command=lambda k=k: self.priority_var.set(k))
            b.pack(side="left", padx=(0, 6))
            self.priority_btns[k] = b
        self.priority_var.trace_add("write", lambda *a: [b.set_active(k == self.priority_var.get())
                                                          for k, b in self.priority_btns.items()])

        rh = tk.Frame(side, bg=CARD)
        rh.pack(fill="x", pady=(14, 6))
        section_label(rh, "HATIRLATICI").pack(side="left")
        self.remind_var = tk.BooleanVar()
        Switch(rh, self.remind_var).pack(side="right")
        r1 = tk.Frame(side, bg=CARD)
        r1.pack(anchor="w")
        tk.Label(r1, text="Gün", bg=CARD, fg=MUTED).pack(side="left")
        self.date_var = tk.StringVar()
        self.time_var = tk.StringVar()
        self.date_entry = date_entry(r1, self.date_var, on_complete=lambda: self.time_entry.focus_set())
        self.date_entry.pack(side="left", padx=(6, 14))
        tk.Label(r1, text="Saat", bg=CARD, fg=MUTED).pack(side="left")
        self.time_entry = time_entry(r1, self.time_var)
        self.time_entry.pack(side="left", padx=6)
        self._loading = False

        def auto_remind(*_):
            """Gün veya saat yazılınca 'Hatırlat' anahtarı kendiliğinden açılır."""
            if not self._loading and (self.date_var.get().strip() or self.time_var.get().strip()):
                if not self.remind_var.get():
                    self.remind_var.set(True)
        self.date_var.trace_add("write", auto_remind)
        self.time_var.trace_add("write", auto_remind)
        self.dt_hint = tk.Label(side, text="", bg=CARD, fg=SUBTLE, font=(FONT, 8), anchor="w", justify="left")
        self.dt_hint.pack(anchor="w", fill="x", pady=(3, 6))

        def show_dt_problem():
            """Gün/saat hatalıysa nedenini kırmızı yazar, değilse kısa ipucu gösterir."""
            msg = None
            for f in (self.date_entry, self.time_entry):
                if f.is_complete() and f.problem():
                    msg = f.problem()
            if msg:
                self.dt_hint.configure(text="⚠ " + msg, fg=DANGER)
            elif self._snooze_hint and self._loaded_sched and self._sched_key()[:2] == self._loaded_sched[:2]:
                self.dt_hint.configure(text=self._snooze_hint, fg=ACCENT)
            else:
                self.dt_hint.configure(text="Sadece rakam yazın, noktalar kendiliğinden gelir (ör. 15112026  1430)",
                                       fg=SUBTLE)
        self._snooze_hint = None
        self._loaded_sched = None
        self._show_dt_hint = show_dt_problem
        self.date_entry.on_change.append(show_dt_problem)
        self.time_entry.on_change.append(show_dt_problem)
        show_dt_problem()
        q = tk.Frame(side, bg=CARD)
        q.pack(anchor="w")
        for label, fn in (("+15 dk", lambda: self.quick(15)), ("+1 saat", lambda: self.quick(60)),
                          ("+4 saat", lambda: self.quick(240)), ("Yarın 09:00", self.quick_tomorrow)):
            RoundButton(q, label, kind="soft", size=9, pady=4, padx=10, radius=12, command=fn).pack(side="left", padx=(0, 6))

        section_label(side, "TEKRAR").pack(anchor="w", pady=(14, 4))
        self.repeat_var = tk.StringVar(value=core.REPEAT_NAME["none"])
        rc = ttk.Combobox(side, textvariable=self.repeat_var, state="readonly", width=26,
                          values=[n for _, n in core.REPEAT_TYPES])
        rc.pack(anchor="w")
        rc.bind("<<ComboboxSelected>>", lambda e: self.update_repeat_ui())
        self.repeat_holder = tk.Frame(side, bg=CARD)
        self.repeat_holder.pack(anchor="w", fill="x")

        self.days_frame = tk.Frame(self.repeat_holder, bg=CARD)
        self.day_vars = []
        for i, d in enumerate(core.DAY_SHORT):
            v = tk.BooleanVar()
            b = RoundButton(self.days_frame, d, kind="secondary", size=9, pady=4, padx=8, radius=12, minwidth=44,
                            active_colors=(ACCENT, "#ffffff", ACCENT), command=lambda v=v: v.set(not v.get()))
            b.pack(side="left", padx=(0, 4))
            v.trace_add("write", lambda *a, v=v, b=b: b.set_active(v.get()))
            self.day_vars.append(v)

        self.interval_frame = tk.Frame(self.repeat_holder, bg=CARD)
        tk.Label(self.interval_frame, text="Her", bg=CARD, fg=MUTED).pack(side="left")
        self.every_var = tk.StringVar(value="1")
        ttk.Spinbox(self.interval_frame, from_=1, to=999, textvariable=self.every_var, width=5).pack(side="left", padx=6)
        self.unit_var = tk.StringVar(value=core.UNIT_NAME["hour"])
        ttk.Combobox(self.interval_frame, textvariable=self.unit_var, state="readonly", width=8,
                     values=[n for _, n in core.UNITS]).pack(side="left")
        tk.Label(self.interval_frame, text="de bir", bg=CARD, fg=MUTED).pack(side="left", padx=6)


        self.save_btn = RoundButton(ft, "Kaydet", kind="primary", bold=True, padx=22, pady=7, command=self.save)
        self.save_btn.pack(side="left")
        self._setup_tab_order()
        self.clear_btn = RoundButton(ft, "Vazgeç", kind="ghost", pady=7, command=self.close_editor)
        self.clear_btn.pack(side="left", padx=(6, 0))
        self.skip_btn = RoundButton(ft, "✓  Bu seferki yapıldı", kind="secondary", pady=7, command=self.skip_current)
        self.done_btn = RoundButton(ft, "✓  Tamamlandı", kind="secondary", pady=7, command=self.toggle_done)
        self.done_btn.pack(side="left", padx=8)
        self.delete_btn = RoundButton(ft, "Sil", kind="danger", pady=7, command=self.delete)
        self.delete_btn.pack(side="right")
        self.next_label = tk.Label(inner if self.side_mode else ft, text="", bg=CARD, fg=ACCENT,
                                   font=(FONT, 9, "bold"), anchor="w")
        if self.side_mode:
            self.next_label.pack(side="bottom", fill="x", pady=(8, 0), before=ft)
        else:
            self.next_label.pack(side="right", padx=12)
        keys = tk.Label(ft, text="Ctrl+S kaydet · Esc vazgeç", bg=CARD, fg=SUBTLE, font=(FONT, 8))
        keys.pack(side="right", padx=(0, 10))
        self._right_anchor = keys if self.side_mode else self.next_label  # "Sil" bunun sağına gelir

        sb = tk.Frame(root, bg=BG)
        sb.pack(side="bottom", fill="x", padx=(22, 30), pady=(0, 6), before=body)  # pencere küçülse de hep görünsün
        # Cümle soluk, geliştirici adı bir tık vurgulu (kalın ve koyu)
        before, after = CREDIT.split(DEVELOPER)
        credit = tk.Frame(sb, bg=BG, cursor="hand2")
        credit.pack(side="right")
        for text, color, weight in ((before, SUBTLE, "normal"), (DEVELOPER, MUTED, "bold"),
                                    (after + "  ·  Sürüm " + APP_VERSION, SUBTLE, "normal")):
            part = tk.Label(credit, text=text, bg=BG, fg=color, font=(FONT, 8, weight), padx=0, bd=0,
                            cursor="hand2")
            part.pack(side="left")
            part.bind("<Button-1>", lambda e: self.about())
        self.status = tk.Label(sb, text="", bg=BG, fg=SUBTLE, font=(FONT, 8), anchor="w")
        self.status.pack(side="left", fill="x", expand=True)
        self._build_grip()

        root.after(80, self._place_sash)

    # ------------------------------------------------------------ tema
    def set_theme(self, name):
        """Temayı değiştirir: renkler hemen uygulanır, program yeniden başlatılmaz."""
        if name == tema.current or name not in tema.THEMES:
            return
        if not self.confirm_discard():  # açık notta kaydedilmemiş değişiklik varsa sor
            return
        self.store.settings["theme"] = name
        self.store.save()
        tema.apply(name)
        self._rebuild_ui()
        self.open_settings()
        self.settings_page.show("gorunum")

    def _rebuild_ui(self):
        """Pencerenin içini baştan kurar (tema ya da not yerleşimi değişince)."""
        filt = self.filter_var.get()
        MaskedField_close_all()
        for w in self.root.winfo_children():
            if not isinstance(w, tk.Toplevel):  # yapışkan not ve hatırlatma pencereleri kalsın
                w.destroy()
        setup_style(self.root)
        if hasattr(self, "list"):
            del self.list  # eski liste silindi; build_ui yenisini kurana kadar listeyi tazeleme
        self.loaded_state = None
        self.current_id = None
        self.build_ui()
        self.filter_var.set(filt)
        self.refresh_list()
        self.load_note(core.new_note())
        self.loaded_state = self.editor_state()
        self.list.highlight(None)
        tema.paint_all_titlebars(self.root)
        if getattr(self, "sticky", None):
            self.sticky.refresh()

    def set_note_side(self, side):
        """Araç çubuğundaki "Not: ⬓ Altta | ◨ Sağda" seçimi."""
        if (side == "sag") == self.side_mode:
            return
        if not self.confirm_discard():
            return
        shown = self.detail.note_id if self.detail_shown else None
        self.store.settings["note_side"] = side
        self.store.save()
        if side == "sag":  # dar pencerede liste ile not yan yana sığsın diye pencere biraz genişler
            r = self.root
            want = min(int(1400 * max(1.0, r.winfo_fpixels("1i") / 96.0)), r.winfo_screenwidth() - 60)
            if r.state() == "normal" and r.winfo_width() < want:
                x = max(0, min(r.winfo_x(), r.winfo_screenwidth() - want - 20))
                r.geometry("%dx%d+%d+%d" % (want, r.winfo_height(), x, r.winfo_y()))
        self._rebuild_ui()
        if shown and self.store.get(shown):
            self.open_detail(shown)
        self.flash_status("Notlar artık %s açılır." % ("sağda" if side == "sag" else "altta"))

    def _remember_split(self):
        try:
            total = self.paned.winfo_width()
            if self.side_mode and len(self.paned.panes()) > 1 and total > 1:
                self.store.settings["side_split"] = round(self.paned.sashpos(0) / total, 3)
                self.store.save()
        except tk.TclError:
            pass

    def _place_side_sash(self):
        """Sağ yerleşim: liste solda, not sağda; oran hatırlanır (varsayılan liste %55)."""
        self.root.update_idletasks()
        total = self.paned.winfo_width()
        if total <= 1 or len(self.paned.panes()) < 2:
            return
        ratio = self.store.settings.get("side_split", 0.55)
        try:
            ratio = min(0.75, max(0.3, float(ratio)))
        except (TypeError, ValueError):
            ratio = 0.55
        pos = int(total * ratio)
        pos = max(min(380, total // 2), min(pos, total - 470))
        self.paned.sashpos(0, pos)

    def _place_sash(self):
        if not self.editor_shown or self.editor_full:
            return
        if self.side_mode:
            return self._place_side_sash()
        # En kalabalık durum (haftanın günleri açık) için yer ayır; hiçbir satır kesilmesin.
        shown = bool(self.days_frame.winfo_manager())
        if not shown:
            self.days_frame.pack(anchor="w", pady=(8, 0))
        self.root.update_idletasks()
        need = self.editor_card.winfo_reqheight()
        if not shown:
            self.days_frame.pack_forget()
        total = self.paned.winfo_height()
        if total > 1:
            self.paned.sashpos(0, max(140, total - need - 14))  # 10 px bölme çizgisinin kendisi

    def _sync_trash_label(self):
        b = getattr(self, "filter_btns", {}).get("Silinenler")
        if b is not None:
            n = len(self.store.trash)
            try:
                b.set_text("🗑 Silinenler" + (" (%d)" % n if n else ""))
            except (AttributeError, tk.TclError):
                pass

    def _refresh_trash(self, q, now):
        items = []
        for t in sorted(self.store.trash, key=lambda t: t.get("deleted_at") or "", reverse=True):
            n = t["note"]
            if q and q not in core.fold(n.get("title", "") + " " + n.get("body", "")):
                continue
            d = core.from_iso(t.get("deleted_at"))
            body = " · ".join(line.strip() for line in (n.get("body") or "").splitlines() if line.strip())
            if len(body) > 140:
                body = body[:140].rstrip() + "…"
            items.append(dict(id=n["id"], trash=True, title=n.get("title") or "(Başlıksız)",
                              subtitle="Silindi: %s" % (core.fmt_friendly(d, now) if d else "?"),
                              trash_left=core.trash_left_text(t, now), preview=body, due=None,
                              color=core.PRIORITY_COLOR.get(n.get("priority"), ACCENT),
                              pill=core.PRIORITY_NAME.get(n.get("priority"), "Normal"), done=False))
        self.list.selected = None
        self.list.set_items(items, "Aramaya uyan not yok" if q else
                            "Silinen not yok. Silinen notlar burada %d saat durur, sonra kendiliğinden silinir."
                            % core.TRASH_HOURS)
        if self.view == "takvim":
            self.calendar.set_notes([])
        self._shown_notes = []
        self.update_summary()

    def _sync_filters(self):
        for f, b in self.filter_btns.items():
            b.set_active(f == self.filter_var.get())
        self.refresh_list()

    def _placeholder(self, entry, var, text):
        def on_focus_in(_):
            if getattr(entry, "_ph", False):
                entry._ph = False
                var.set("")
                entry.configure(foreground=TEXT)

        def on_focus_out(_):
            if not var.get():
                entry._ph = True
                var.set(text)
                entry.configure(foreground=SUBTLE)

        entry.bind("<FocusIn>", on_focus_in)
        entry.bind("<FocusOut>", on_focus_out)
        on_focus_out(None)
        self._search_entry = entry

    def search_text(self):
        if getattr(self._search_entry, "_ph", False):
            return ""
        return core.fold(self.search_var.get().strip())

    def open_settings(self):
        """Ayarlar sayfasını açar; açıksa notlara döner."""
        if self.settings_page is not None and self.settings_page.winfo_ismapped():
            self.close_settings()
            return
        from .settings_view import SettingsView
        self.autostart_var.set(autostart_enabled())
        if self.settings_page is None:
            self.settings_page = SettingsView(self.root, self, on_back=self.close_settings)
        else:
            self.settings_page.refresh()
        MaskedField_close_all()
        self.settings_page.pack(fill="both", expand=True, padx=20, pady=(14, 6), before=self.main_body)
        self.main_body.pack_forget()
        if getattr(self, "grip", None) is not None and self.grip.winfo_exists():
            self.grip.tk.call("raise", self.grip._w)   # ayarlar sayfası tutamağı örtmesin
        self.settings_btn.set_text("✕  Ayarları kapat")

    def close_settings(self):
        if self.settings_page is None or not self.settings_page.winfo_ismapped():
            return
        self.main_body.pack(fill="both", expand=True, padx=20, pady=(14, 6), before=self.settings_page)
        self.settings_page.pack_forget()
        self.settings_btn.set_text("Ayarlar")

    # -------------------------------------------------------- liste
    def refresh_list(self):
        if not hasattr(self, "list"):
            return
        f = self.filter_var.get()
        q = self.search_text()
        now = datetime.now()
        self.store.purge_trash(now)       # 72 saati dolanlar kalıcı silinir
        self._sync_trash_label()
        if f == "Silinenler":
            self._refresh_trash(q, now)
            return
        items = []
        shown = []  # filtre ve aramaya uyan notlar (takvim de bunları gösterir)
        for n in core.sort_notes(self.store.notes):
            if f == "Aktif" and n.get("done"):
                continue
            if f == "Hatırlatmalı" and not n.get("next_at"):
                continue
            if f == "Hatırlatmasız" and (n.get("next_at") or n.get("done")):
                continue
            if f == "Tamamlanan" and not n.get("done"):
                continue
            if q and q not in core.fold(n.get("title", "") + " " + n.get("body", "")):
                continue
            shown.append(n)
            if core.hidden_in_list(n, self.store.settings):
                continue  # takvimde görünür, listede değil
            parts, sub_color = [], None
            nxt = core.from_iso(n.get("next_at"))
            if n.get("done"):
                parts.append("Tamamlandı")
            elif nxt:
                parts.append(core.fmt_friendly(nxt, now))
            else:
                parts.append("Hatırlatıldı" if n.get("remind") else "Hatırlatma yok")
            rep = core.describe_repeat(n.get("repeat"))
            if rep and not n.get("done"):
                parts.append("↻ " + rep)
            body = " · ".join(line.strip() for line in (n.get("body") or "").splitlines() if line.strip())
            if len(body) > 140:
                body = body[:140].rstrip() + "…"
            items.append(dict(id=n["id"], group=("done" if n.get("done") else "timed" if nxt else "plain"), title=n.get("title") or "(Başlıksız)", subtitle="  ·  ".join(parts),
                              preview=body, due=nxt if not n.get("done") else None,
                              subtitle_color=sub_color, color=core.PRIORITY_COLOR.get(n.get("priority"), ACCENT),
                              pill=core.PRIORITY_NAME.get(n.get("priority"), "Normal"), done=bool(n.get("done"))))
        empty = "Aramaya uyan not yok" if q else ("Henüz not yok. Sağ üstteki “+ Yeni not” ile başlayın." if not self.store.notes
                                                 else "Bu filtrede not yok")
        if f in ("Aktif", "Tümü") and self.store.settings.get("group_list", True) and items:
            items = self._grouped(items)
        self.list.selected = self.detail.note_id if self.detail_shown else self.current_id
        self.list.set_items(items, empty)
        self._refresh_detail()
        if self.view == "takvim":
            self.calendar.set_notes(shown)
        self._shown_notes = shown
        self.update_summary()
        if getattr(self, "sticky", None):
            self.sticky.refresh()

    GROUPS = [("timed", "⏰", "HATIRLATMALI", "#3b5bdb", "en yakın hatırlatma üstte"),
              ("plain", "✎", "HATIRLATMASIZ", "#6b7280", "zamanı olmayan veya hatırlatması geçmiş notlar"),
              ("done", "✓", "TAMAMLANAN", "#2f9e44", "")]

    def _grouped(self, items):
        """Listeyi Hatırlatmalı / Hatırlatmasız (/ Tamamlanan) başlıkları altında toplar."""
        closed = set(self.store.settings.get("collapsed_groups", []))
        out = []
        for key, icon, name, color, hint in self.GROUPS:
            color = {"timed": ACCENT, "plain": MUTED}.get(key, color)  # temaya uysun
            rows = [it for it in items if it["group"] == key]
            if not rows:
                continue
            out.append(dict(header=name, key=key, icon=icon, color=color, count=len(rows),
                            hint=hint, collapsed=key in closed))
            if key not in closed:
                out.extend(rows)
        return out

    def toggle_group(self, key):
        closed = set(self.store.settings.get("collapsed_groups", []))
        closed.symmetric_difference_update({key})
        self.store.settings["collapsed_groups"] = sorted(closed)
        self.store.save()
        self.refresh_list()

    def update_summary(self):
        now = datetime.now()
        visible = [n for n in self.store.notes if not core.hidden_in_list(n, self.store.settings)]
        pending = [n for n in visible if n.get("next_at") and not n.get("done")]
        late = sum(1 for n in pending if core.from_iso(n["next_at"]) <= now)
        text = "%d not  ·  %d bekleyen hatırlatma" % (len(visible), len(pending))
        hidden_mali = sum(1 for n in self.store.notes if n.get("mali") and n["mali"] != "tatil"
                          and core.hidden_in_list(n, self.store.settings))
        if hidden_mali:  # listede gizli ama takvimde ve hatırlatmalarda var
            text += "  ·  %d mali takvim (takvimde)" % hidden_mali
        if late:
            text += "  ·  %d gecikmiş" % late
        self.summary.configure(text=text)
        parts = os.path.normpath(self.store.path).split(os.sep)
        short = os.sep.join(parts[-3:]) if len(parts) > 3 else self.store.path
        if not self._flash_job:  # bildirim gösterilirken üzerine yazma
            self.status.configure(text="Veriler: …" + os.sep + short if len(parts) > 3 else "Veriler: " + short)
        if getattr(self, "tray", None):
            self.tray.set_tooltip("%s\n%d bekleyen hatırlatma" % (APP_NAME, len(pending)))

    def edit_note(self, note_id):
        """Listedeki ✎ Düzenle: notu tam ekran not alanına getirip başlığa odaklanır."""
        if note_id == self.current_id:  # "Düzenleniyor"a tekrar basınca not alanını kapat
            self.close_editor()
            return
        self.select_note(note_id)
        if self.current_id == note_id:
            self.show_editor(full=True)   # Düzenle de bütün pencereyi kaplar
            self.title_entry.focus_set()
            self.title_entry.icursor("end")

    def select_note(self, note_id):
        if note_id == self.current_id:
            return
        if not self.confirm_discard():
            return
        note = self.store.get(note_id)
        if note:
            self.load_note(note)

    # ---------------------------------------------------- düzenleyici
    def _setup_tab_order(self):
        """Tab sırası: Başlık -> Not -> Gün -> Saat -> Kaydet (Shift+Tab geri)."""
        order = [self.title_entry, self.body_text, self.date_entry, self.time_entry, self.save_btn]

        def go(w):
            w.focus_set()
            if w is self.body_text:
                self.body_text.see("insert")
            return "break"

        for i, w in enumerate(order):
            nxt, prev = order[(i + 1) % len(order)], order[i - 1]
            w.bind("<Tab>", lambda e, n=nxt: go(n))
            w.bind("<Shift-Tab>", lambda e, p=prev: go(p))
            from .richtext import safe_bind
            safe_bind(w, "<ISO_Left_Tab>", lambda e, p=prev: go(p))
        b = self.save_btn
        b.configure(takefocus=1)

        def ring(on):
            b.delete("odak")
            if on:  # klavyeyle gelindiğini göster
                b.create_rectangle(1, 1, b.winfo_width() - 2, b.winfo_height() - 2, outline="#ffffff", dash=(2, 2),
                                   tags="odak")
        b.bind("<FocusIn>", lambda e: ring(True), add="+")
        b.bind("<FocusOut>", lambda e: ring(False), add="+")
        for seq in ("<Return>", "<KP_Enter>", "<space>"):
            b.bind(seq, lambda e: self.save())

    def editor_state(self):
        return (self.title_var.get(), self.rich_editor.state(), self.priority_var.get(),
                self.remind_var.get(), self.date_var.get(), self.time_var.get(), self.repeat_var.get(),
                tuple(v.get() for v in self.day_vars), self.every_var.get(), self.unit_var.get())

    def confirm_discard(self):
        if self.loaded_state is None or self.editor_state() == self.loaded_state:
            return True
        # Yeni notta başlık da not da boşsa kaydedilecek bir şey yok; sormadan kapat
        if self.current_id is None and not self.title_var.get().strip() \
                and not self.rich_editor.plain().strip():
            return True
        ans = ask(self.root, APP_NAME, "Bu notta kaydedilmemiş değişiklikler var.\nKaydedilsin mi?",
                  [("save", "Kaydet"), ("discard", "Kaydetme"), (None, "İptal")], default="save")
        if ans is None:
            return False
        if ans == "save":
            return self.save()
        return True

    def load_note(self, note):
        self._loading = True  # notu doldururken 'Hatırlat' kendiliğinden açılmasın
        try:
            self._load_note(note)
        finally:
            self._loading = False

    def _sched_key(self):
        """Hatırlatma zamanını belirleyen alanlar; değişmediyse kayıtta ertelenen saat korunur."""
        return (self.date_var.get().strip(), self.time_var.get().strip(), bool(self.remind_var.get()),
                self.repeat_var.get(), tuple(v.get() for v in self.day_vars), self.every_var.get(),
                self.unit_var.get())

    def _load_note(self, note):
        self.current_id = note["id"]
        self.title_var.set(note.get("title", ""))
        self.rich_editor.load(note)
        self.priority_var.set(note.get("priority", "normal"))
        self.remind_var.set(bool(note.get("remind")))
        base = core.from_iso(note.get("remind_at"))
        nxt = core.from_iso(note.get("next_at")) if not note.get("done") else None
        self._snooze_hint = None
        if nxt and base and nxt != base and not core.is_repeating(note):
            # Ertelenmiş not: ilk saat değil, ertelendiği saat gösterilsin
            self._snooze_hint = "⏰ Ertelendi · ilk hatırlatma %s" % base.strftime("%d.%m.%Y %H:%M")
            base = nxt
        self.date_var.set(base.strftime("%d.%m.%Y") if base else "")
        self.time_var.set(base.strftime("%H:%M") if base else "")
        rep = note.get("repeat") or core.default_repeat()
        self.repeat_var.set(core.REPEAT_NAME.get(rep.get("type", "none")))
        for i, v in enumerate(self.day_vars):
            v.set(i in (rep.get("days") or []))
        self.every_var.set(str(rep.get("every") or 1))
        self.unit_var.set(core.UNIT_NAME.get(rep.get("unit") or "hour"))
        repeating = core.is_repeating(note) and note.get("next_at") and not note.get("done")
        self.done_btn.set_text("Geri al (aktif yap)" if note.get("done") else
                               ("Tekrarı bitir" if repeating else "✓  Tamamlandı"))
        # Sil ve Tamamlandı sadece kayıtlı bir not düzenlenirken anlamlı
        if self.store.get(note["id"]):
            if not self.done_btn.winfo_manager():
                self.done_btn.pack(side="left", padx=8, after=self.clear_btn)
                self.delete_btn.pack(side="right", before=self._right_anchor)
        else:
            self.done_btn.pack_forget()
            self.delete_btn.pack_forget()
        if repeating:
            self.skip_btn.pack(side="left", before=self.done_btn, padx=(8, 0))
        else:
            self.skip_btn.pack_forget()
        self.update_repeat_ui()
        self._loaded_sched = self._sched_key()
        if core.is_repeating(note) and nxt and base and nxt != base and self.store.get(note["id"]):
            self._snooze_hint = "⏰ Sonraki hatırlatma %s (değiştirmezseniz korunur)" % nxt.strftime("%d.%m.%Y %H:%M")
        self._show_dt_hint()
        self.loaded_state = self.editor_state()
        self.edit_badge.configure(text="DÜZENLENİYOR   ✕" if self.store.get(note["id"]) else "YENİ NOT   ✕")
        self.list.highlight(note["id"] if self.store.get(note["id"]) else None)
        self.list.see(note["id"])

    def maybe_warn_holidays(self):
        """Diyanet listesi bitmeye yaklaşınca yılda bir kez haber verir."""
        from . import mali
        st = self.store.settings
        year = datetime.now().year
        uses = st.get("show_holidays", True) or any(n.get("mali") for n in self.store.notes)
        if not uses or year < mali.LAST_OFFICIAL_YEAR - 1 or st.get("holiday_warned") == year:
            return
        st["holiday_warned"] = year
        self.store.save()
        messagebox.showinfo(APP_NAME, "Programda Diyanet'in dini bayram listesi %d yılına kadar kayıtlı.\n"
                            "Sonraki yılların bayram tarihleri hesaplanıyor ve takvimde “tahmini” yazıyor "
                            "(1 gün sapabilir).\n\nKesin tarihler için programın yeni sürümünü kurun ya da "
                            "Diyanet'in Dini Günler listesine bakın." % mali.LAST_OFFICIAL_YEAR, parent=self.root)

    # ------------------------------------------------ günün özeti
    def maybe_show_summary(self):
        """Her gün bir kez (07:00'den sonra) günün özetini gösterir."""
        settings = self.store.settings
        now = datetime.now()
        today = now.strftime("%Y-%m-%d")
        if not settings.get("summary_daily", True) or settings.get("summary_last") == today or now.hour < 7:
            return
        settings["summary_last"] = today
        self.store.save()
        self.show_summary()

    def show_summary(self):
        w = getattr(self, "_summary_win", None)
        if w is not None and w.winfo_exists():
            w.destroy()
        self._summary_win = SummaryWindow(self)

    # ------------------------------------------------- mali takvim
    def open_mali(self):
        from .mali_window import MaliTakvimWindow
        w = getattr(self, "_mali_win", None)
        if w is not None and w.winfo_exists():
            w.lift()
            return
        self._mali_win = MaliTakvimWindow(self, on_add=self.apply_mali)

    def set_mali_in_list(self, on):
        self.store.settings["mali_in_list"] = bool(on)
        self.mali_list_var.set(bool(on))
        self.store.save()
        self.refresh_list()

    def set_show_holidays(self, on):
        self.store.settings["show_holidays"] = bool(on)
        self.holidays_var.set(bool(on))
        self.calendar.show_holidays = bool(on)
        self.store.save()
        if self.view == "takvim":
            self.calendar.render()

    def apply_mali(self, opt):
        """Mali takvim penceresindeki seçimleri notlara uygular: eklenir, güncellenir ya da kaldırılır."""
        from . import mali
        now = core.to_iso(datetime.now().replace(second=0, microsecond=0))
        keys = [k for k in opt["keys"] if k in mali.ITEM]
        existing = {n["mali"]: n for n in self.store.notes if n.get("mali")}
        for key, n in existing.items():
            if key != "tatil" and key not in keys:
                self.store.delete(n["id"])
                if self.current_id == n["id"]:
                    self.current_id = None
        for key in keys:
            n = dict(existing[key]) if key in existing else core.new_note()
            n.update(title=n.get("title") or mali.ITEM[key][1], mali=key, priority=opt["priority"], remind=True,
                     remind_at=n.get("remind_at") or now)
            n["repeat"] = {"type": "mali", "rule": key, "lead": int(opt["lead"]), "sameday": bool(opt["sameday"]),
                           "time": opt["time"]}
            core.schedule_on_save(n)
            self.store.upsert(n)
        tnote = existing.get("tatil")
        if opt["holiday_remind"]:
            n = dict(tnote) if tnote else core.new_note()
            n.update(title="Yaklaşan resmi tatil", mali="tatil", priority="normal", remind=True,
                     remind_at=n.get("remind_at") or now)
            n["repeat"] = {"type": "tatil", "time": opt["holiday_time"].strip() or "16:00"}
            core.schedule_on_save(n)
            self.store.upsert(n)
        elif tnote:
            self.store.delete(tnote["id"])
        st = self.store.settings
        st["holiday_remind"] = bool(opt["holiday_remind"])
        st["holiday_time"] = opt["holiday_time"].strip() or "16:00"
        st["mali_in_list"] = bool(opt["in_list"])
        self.mali_list_var.set(st["mali_in_list"])
        self.set_show_holidays(opt["show_holidays"])  # kaydeder
        self.refresh_list()

    def toggle_summary_daily(self):
        self.store.settings["summary_daily"] = bool(self.summary_var.get())
        self.store.save()

    # ------------------------------------------------ Excel'e aktarma
    def export_excel(self):
        from tkinter import filedialog
        from . import export
        # Yalnızca aktif notlar (tamamlananlar, silinenler ve listede gizli mali takvim notları hariç),
        # listedeki gibi Hatırlatmalı / Hatırlatmasız ayrılır
        aktif = [n for n in core.sort_notes(self.store.notes)
                 if not n.get("done") and not core.hidden_in_list(n, self.store.settings)]
        hat = [n for n in aktif if n.get("next_at")]
        hatsiz = [n for n in aktif if not n.get("next_at")]
        if not aktif:
            messagebox.showinfo(APP_NAME, "Aktarılacak aktif not yok.", parent=self.root)
            return
        secenek = [(k, y) for k, y, l in (("hat", "Hatırlatmalı (%d)" % len(hat), hat),
                                          ("hatsiz", "Hatırlatmasız (%d)" % len(hatsiz), hatsiz),
                                          ("ikisi", "İkisi de (%d)" % len(aktif), aktif)) if l]
        which = ask(self.root, APP_NAME, "Hangi aktif notlar Excel'e aktarılsın?\n\nTamamlanan ve silinen notlar "
                    "aktarılmaz.", secenek + [(None, "Vazgeç")], default="ikisi" if hat and hatsiz else secenek[0][0])
        if which is None:
            return
        notes = {"hat": hat, "hatsiz": hatsiz}.get(which, aktif)
        start_dir = os.path.join(os.path.expanduser("~"), "Documents")
        if not os.path.isdir(start_dir):
            start_dir = os.path.expanduser("~")
        path = filedialog.asksaveasfilename(
            parent=self.root, title="Excel'e aktar", defaultextension=".xlsx", initialdir=start_dir,
            initialfile="%s Notlarım.xlsx" % datetime.now().strftime("%d.%m.%Y"),   # ör. 16.12.2026 Notlarım.xlsx
            filetypes=[("Excel dosyası", "*.xlsx")])
        if not path:
            return
        try:
            count = export.write_xlsx(path, notes)
        except OSError as e:
            messagebox.showerror(APP_NAME, "Dosya kaydedilemedi. Dosya Excel'de açık olabilir; kapatıp tekrar "
                                 "deneyin.\n\n%s" % e, parent=self.root)
            return
        self.flash_status("%d not Excel'e aktarıldı: %s" % (count, os.path.basename(path)))
        if IS_WIN and ask(self.root, APP_NAME, "%d not Excel dosyasına aktarıldı.\nDosya açılsın mı?" % count,
                          [("open", "Aç"), (None, "Kapat")], default="open") == "open":
            try:
                os.startfile(path)
            except OSError:
                pass

    # ------------------------------------------- takvimde sürükle-bırak
    def move_note_to(self, note_id, old_dt, new_day):
        note = self.store.get(note_id)
        if not note:
            return
        if core.is_repeating(note):
            messagebox.showinfo(APP_NAME, "Tekrarlanan notlar takvimde sürüklenerek taşınamaz.\n"
                                "Değiştirmek için notu açıp günü ve tekrarı düzenleyin.", parent=self.root)
            return
        if note_id == self.current_id and self.loaded_state is not None and self.editor_state() != self.loaded_state:
            messagebox.showinfo(APP_NAME, "Bu not şu an düzenleniyor. Önce kaydedin ya da vazgeçin.", parent=self.root)
            return
        new_dt = datetime.combine(new_day, old_dt.time())
        if new_dt < datetime.now() - timedelta(minutes=1) and not note.get("done"):
            if ask(self.root, APP_NAME, "“%s” geçmiş bir güne taşınıyor; hemen hatırlatılır.\nTaşınsın mı?"
                   % note.get("title"), [("yes", "Taşı"), (None, "Vazgeç")], default="yes") != "yes":
                return
        note["remind"] = True
        note["remind_at"] = core.to_iso(new_dt)
        if not note.get("done"):
            core.schedule_on_save(note)
        self.store.save()
        self.close_popup(note_id)
        self.refresh_list()
        if note_id == self.current_id:
            self.load_note(note)
        self.flash_status("“%s” taşındı: %d %s %s" % (note.get("title"), new_day.day,
                                                    core.MONTHS[new_day.month - 1], new_dt.strftime("%H:%M")))

    def set_view(self, view):
        """Üstteki ☰ Liste / ▦ Takvim seçimi."""
        if view == self.view:
            return
        if self.editor_shown and self.editor_full:   # tam ekran yeni not açıkken: önce kapanır (sorar)
            self.close_editor()
            if self.editor_shown:
                return
        old, new = (self.list_card, self.calendar_card) if view == "takvim" else (self.calendar_card, self.list_card)
        self.paned.forget(old)
        if self.paned.panes():  # not alanı açıksa onun üstüne
            self.paned.insert(0, new, weight=1)
        else:
            self.paned.add(new, weight=1)
        self.view = view
        for k, b in self.view_btns.items():
            b.set_active(k == view)
        self.store.settings["view"] = view
        self.store.save()
        self.refresh_list()
        self.root.after_idle(self._place_sash)

    def new_note_at(self, day):
        """Takvimde bir günün ⊕ işareti: o güne yeni not."""
        if not self.reset_editor():
            return
        self.show_editor()
        self.date_var.set(day.strftime("%d.%m.%Y"))  # 'Hatırlat' kendiliğinden açılır
        self.title_entry.focus_set()

    def reset_editor(self):
        """Not alanını boşaltır (kaydedilmemiş değişiklik varsa sorar). Başarılıysa True."""
        if not self.confirm_discard():
            return False
        self.load_note(core.new_note())
        self.current_id = None
        self.list.highlight(None)
        self.loaded_state = self.editor_state()
        return True

    # ---------------------------------------------- notu görüntüleme
    def open_detail(self, note_id):
        """Listede bir nota tıklama: notun tamamı altta (salt okunur) gösterilir.
        Gösterilen nota tekrar tıklanırsa alan kapanır."""
        note = self.store.get(note_id)
        if not note:
            return
        if self.detail_shown and self.detail.note_id == note_id:
            self.close_detail()
            return
        if self.editor_shown:
            if not self.reset_editor():
                return  # kaydedilmemiş değişiklikte 'İptal' dendi
            self.hide_editor()
        self.detail.show(note)
        if not self.detail_shown:
            self.paned.add(self.detail_card, weight=0)
            self.detail_shown = True
        self.list.sel_mode = "view"
        self.list.highlight(note_id)
        self.list.see(note_id)
        self.root.after_idle(self._place_detail_sash)

    def _place_detail_sash(self):
        if not self.detail_shown:
            return
        if self.side_mode:
            return self._place_side_sash()
        self.root.update_idletasks()
        total = self.paned.winfo_height()
        need = self.detail_card.winfo_reqheight()
        if total > 1:
            self.paned.sashpos(0, max(140, total - min(need, int(total * 0.7)) - 14))

    def close_detail(self):
        if self.detail_shown:
            self.paned.forget(self.detail_card)
            self.detail_shown = False
            self.detail.note_id = None
            self.list.sel_mode = "edit"
            self.list.highlight(self.current_id if self.editor_shown else None)

    def _refresh_detail(self):
        if self.detail_shown:
            note = self.store.get(self.detail.note_id)
            if note:
                self.detail.show(note)
                self.list.highlight(note["id"])
            else:
                self.close_detail()

    def _edit_from_detail(self, note_id):
        self.close_detail()
        self.edit_note(note_id)

    def _done_from_detail(self, note_id):
        note = self.store.get(note_id)
        if not note:
            return
        if note.get("done"):
            note["done"] = False
            core.schedule_on_save(note)
        else:
            core.complete(note)
        self.store.save()
        self.close_popup(note_id)
        self.refresh_list()
        self.flash_status("“%s” %s." % (note["title"], "tamamlandı" if note.get("done") else "tekrar aktif"))

    def _skip_from_detail(self, note_id):
        note = self.store.get(note_id)
        if not note:
            return
        nxt = core.skip_occurrence(note)
        self.store.save()
        self.close_popup(note_id)
        self.refresh_list()
        self.flash_status("Bu seferki tamamlandı. Sonraki hatırlatma: %s" % core.fmt_friendly(nxt))

    def _editor_layout(self, wide):
        """Not alanı yerleşimi: geniş (önem / hatırlatıcı / tekrar sağda) ya da dar (notun altında)."""
        side, tf = self._ed_side, self._ed_tf
        side.pack_forget()
        tf.pack_forget()
        if wide:
            side.pack(side="right", fill="y", padx=(20, 0))
        else:
            side.pack(side="bottom", fill="x", pady=(14, 0))
        tf.pack(side="left", fill="both", expand=True)

    def _top_card(self):
        return self.calendar_card if self.view == "takvim" else self.list_card

    def show_editor(self, full=False):
        """Not alanını açar. full=True ("+ Yeni not"): liste gizlenir, not alanı bütün pencereyi kaplar."""
        self.close_detail()  # aynı anda tek alan: görüntüleme ya da düzenleme
        self.list.sel_mode = "edit"
        if self.editor_shown and self.editor_full != full:
            self._detach_editor()
        if not self.editor_shown:
            if full:
                for c in (self.list_card, self.calendar_card):
                    if str(c) in self.paned.panes():
                        self.paned.forget(c)
                self.paned.add(self.editor_card, weight=1)
            else:
                self.paned.add(self.editor_card, weight=0)
            self.editor_shown, self.editor_full = True, full
            self._editor_layout(wide=full or not self.side_mode)
            self.root.after_idle(self._place_sash)
        if full:
            kind = "DÜZENLENİYOR" if self.store.get(self.current_id) else "YENİ NOT"
            self.edit_badge.configure(text=kind + " · TAM EKRAN   ✕")
        self.list.highlight(self.current_id)  # düzenlenen not listede seçili kalsın

    def _detach_editor(self):
        """Not alanını kaldırır; tam ekrandaysa liste (ya da takvim) yerine geri gelir."""
        self.paned.forget(self.editor_card)
        if self.editor_full:
            top = self._top_card()
            if str(top) not in self.paned.panes():
                if self.paned.panes():
                    self.paned.insert(0, top, weight=1)
                else:
                    self.paned.add(top, weight=1)
            self._editor_layout(wide=not self.side_mode)
        self.editor_shown, self.editor_full = False, False

    def hide_editor(self):
        from .datefield import MaskedField
        for f in list(MaskedField.open_fields):
            f.close_picker()
        if self.editor_shown:
            self._detach_editor()
            self.root.focus_set()

    def open_new_note(self):
        """Üstteki "+ Yeni not": boş not alanı bütün pencereyi kaplar (liste kapanınca geri gelir)."""
        if not self.reset_editor():
            return
        self.show_editor(full=True)
        self.title_entry.focus_set()

    def close_editor(self):
        """Vazgeç / ✕ / Esc: not alanını kapatır, yine sadece liste görünür."""
        if self.editor_shown and self.reset_editor():
            self.hide_editor()

    def _has_changes(self):
        """Not alanında kaybolacak bir şey var mı (yeni notta boş alan sayılmaz)."""
        if self.loaded_state is None or self.editor_state() == self.loaded_state:
            return False
        return not (self.current_id is None and not self.title_var.get().strip()
                    and not self.rich_editor.plain().strip())

    def ctrl_s(self):
        """Ctrl+S: onay sorulur (Enter = Kaydet, Esc = vazgeç), sonra kaydedilir."""
        if not self.editor_shown or getattr(self, "_asking", False):
            return
        self._asking = True
        try:
            yeni = self.current_id is None
            ans = ask(self.root, APP_NAME, "Not kaydedilsin mi?" if yeni else "Değişiklikler kaydedilsin mi?",
                      [("save", "Kaydet"), (None, "Vazgeç")], default="save")
        finally:
            self._asking = False
        if ans == "save":
            self.save()

    def esc_editor(self):
        """Esc: yazılanlar kaydedilmeden silinir, not alanı kapanır. Önce onay sorulur
        (Enter = Evet, Esc = vazgeç). Kaydedilmiş not silinmez; sadece son değişiklikler atılır."""
        if not self.editor_shown or getattr(self, "_asking", False):
            return
        if from_picker_open():
            return
        changed = self._has_changes()
        if changed:
            self._asking = True
            try:
                msg = ("Yazdıklarınız kaydedilmeden silinsin mi?" if self.current_id is None else
                       "Yaptığınız değişiklikler kaydedilmeden silinsin mi?\n(Notun kayıtlı hâli olduğu gibi kalır.)")
                ans = ask(self.root, APP_NAME, msg, [("yes", "Evet, sil"), (None, "Vazgeç")], default="yes")
            finally:
                self._asking = False
            if ans != "yes":
                return
            self.loaded_state = None    # değişiklikler atılır; ikinci kez sorulmaz
        if self.reset_editor():
            self.hide_editor()
            if changed:
                self.flash_status("Not kaydedilmeden kapatıldı.")

    def new_note(self):  # eski ad (geriye uyumluluk)
        self.open_new_note()

    def update_repeat_ui(self):
        typ = self.repeat_type()
        self.days_frame.pack_forget()
        self.interval_frame.pack_forget()
        if typ == "weekly":
            self.days_frame.pack(anchor="w", pady=(8, 0))
        elif typ == "interval":
            self.interval_frame.pack(anchor="w", pady=(8, 0))
        note = self.store.get(self.current_id) if self.current_id else None
        if note and note.get("next_at") and not note.get("done"):
            self.next_label.configure(text="Sonraki hatırlatma: " + core.fmt_dt(core.from_iso(note["next_at"])))
        elif note and note.get("done"):
            self.next_label.configure(text="Bu not tamamlandı.")
        else:
            self.next_label.configure(text="")
        self.root.after_idle(self._fit_editor)

    def _fit_editor(self):
        """Gün düğmeleri vb. açılınca not alanı sığmazsa bölme çizgisini yukarı kaydırır."""
        if self.editor_shown and not self.side_mode and not self.editor_full and \
                self.editor_card.winfo_reqheight() > self.editor_card.winfo_height() > 1:
            self._place_sash()

    def repeat_type(self):
        name = self.repeat_var.get()
        for k, n in list(core.REPEAT_TYPES) + [("mali", core.REPEAT_NAME["mali"]), ("tatil", core.REPEAT_NAME["tatil"])]:
            if n == name:
                return k
        return "none"

    def quick(self, minutes):
        t = datetime.now().replace(second=0, microsecond=0) + timedelta(minutes=minutes)
        self.date_var.set(t.strftime("%d.%m.%Y"))
        self.time_var.set(t.strftime("%H:%M"))
        self.remind_var.set(True)

    def quick_tomorrow(self):
        t = datetime.now() + timedelta(days=1)
        self.date_var.set(t.strftime("%d.%m.%Y"))
        self.time_var.set("09:00")
        self.remind_var.set(True)

    def _fill_missing_date_time(self):
        """Sadece saat yazıldıysa gün bugün (geçtiyse yarın); sadece gün yazıldıysa saat 09:00."""
        d_txt, t_txt = self.date_var.get().strip(), self.time_var.get().strip()
        t, d = core.parse_time(t_txt), core.parse_date(d_txt)
        if t and not d_txt:
            day = datetime.now().date()
            if datetime.combine(day, t) <= datetime.now():
                day += timedelta(days=1)
            self.date_var.set(day.strftime("%d.%m.%Y"))
        elif d and not t_txt:
            self.time_var.set("09:00")

    def save(self):
        title = self.title_var.get().strip()
        body = self.rich_editor.plain().rstrip()
        rich = self.rich_editor.rich()
        if not title and not body:
            messagebox.showwarning(APP_NAME, "Kaydetmek için bir başlık veya not yazın.", parent=self.root)
            return False
        if not title:
            title = body.strip().splitlines()[0][:60]

        existing = self.store.get(self.current_id) if self.current_id else None
        note = dict(existing) if existing else core.new_note()
        note.update(title=title, body=body, priority=self.priority_var.get(), remind=self.remind_var.get())
        if rich:
            note["rich"] = rich
        else:
            note.pop("rich", None)  # biçimsiz not eski düz biçimde kalsın

        typ = self.repeat_type()
        try:
            every = max(1, int(self.every_var.get()))
        except ValueError:
            every = 1
        unit = next((k for k, n in core.UNITS if n == self.unit_var.get()), "hour")
        days = [i for i, v in enumerate(self.day_vars) if v.get()]
        if existing and existing.get("mali"):
            # Mali takvim notunun zamanlarını program hesaplar; ayarları Mali takvim penceresindedir
            note["repeat"] = dict(existing["repeat"])
            note["remind"] = True
        else:
            note["repeat"] = {"type": typ, "days": days, "every": every, "unit": unit}

        same_time = bool(existing) and self._loaded_sched == self._sched_key()
        if note.get("mali"):
            pass
        elif note["remind"]:
            self._fill_missing_date_time()
            dt = core.parse_dt(self.date_var.get(), self.time_var.get())
            if dt is None:
                why = core.date_problem(self.date_var.get()) or core.time_problem(self.time_var.get()) or ""
                messagebox.showerror(APP_NAME, "Hatırlatma günü veya saati hatalı.\n%s\n"
                                     "Rakamla yazın, örnek: 15112026  1430" % why, parent=self.root)
                return False
            if typ == "none" and not same_time and dt < datetime.now() - timedelta(minutes=1):
                if ask(self.root, APP_NAME, "Seçilen zaman geçmişte kaldı. Kaydedilirse hemen hatırlatılır.\n"
                       "Yine de kaydedilsin mi?", [("yes", "Evet, kaydet"), (None, "Vazgeç")],
                       default="yes") != "yes":
                    return False
            note["remind_at"] = core.to_iso(dt)
        elif not note.get("remind_at"):
            note["remind_at"] = None

        core.schedule_on_save(note)
        if same_time and not note.get("done") and note.get("remind"):
            # Saat değiştirilmediyse ertelenmiş / sıradaki hatırlatma olduğu gibi kalsın
            note["next_at"] = existing.get("next_at")
        self.store.upsert(note)
        self.close_popup(note["id"])
        self.last_saved_id = note["id"]
        # Kaydettikten sonra giriş alanı temizlenir; yeni not hemen yazılabilir.
        self.loaded_state = None
        self.current_id = None
        self.refresh_list()
        self.reset_editor()
        self.hide_editor()  # kaydedince not alanı kapanır, liste görünür
        self.flash_status("“%s” kaydedildi." % note["title"])
        return True

    def toggle_from_list(self, note_id):
        """Listede yuvarlak işarete tıklayınca notu zamanından önce tamamlar (veya geri alır)."""
        note = self.store.get(note_id)
        if not note:
            return
        clean = self.loaded_state is None or self.editor_state() == self.loaded_state
        if not note.get("done"):          # yanlışlıkla tıklanmasın: önce son bir onay
            ad = note.get("title") or "Not"
            tekrar = core.is_repeating(note) and note.get("next_at")
            soru = ("“%s” notunun bu seferki hatırlatması tamamlansın mı?\n\nSonraki tekrarı yine hatırlatılır." % ad
                    if tekrar else "“%s” tamamlansın mı?\n\nNot “Tamamlanan” notlara taşınır." % ad)
            if ask(self.root, APP_NAME, soru, [("yes", "✓  Tamamla"), (None, "Vazgeç")], default=None) != "yes":
                return
        if note.get("done"):
            note["done"] = False
            core.schedule_on_save(note)
            msg = "“%s” tekrar aktif." % note.get("title")
        elif core.is_repeating(note) and note.get("next_at"):
            nxt = core.skip_occurrence(note)
            msg = "“%s” bu seferlik tamamlandı. Sonraki: %s" % (note.get("title"), core.fmt_friendly(nxt))
        else:
            core.complete(note)
            msg = "“%s” tamamlandı. Görmek için: Tamamlanan." % note.get("title")
        self.store.save()
        self.close_popup(note["id"])
        self.refresh_list()
        if note["id"] == self.current_id and clean:
            self.load_note(note)
        self.flash_status(msg)

    def skip_current(self):
        note = self.store.get(self.current_id) if self.current_id else None
        if not note or not self.confirm_discard():
            return
        nxt = core.skip_occurrence(note)
        self.store.save()
        self.close_popup(note["id"])
        self.refresh_list()
        self.load_note(note)
        self.flash_status("Bu seferki tamamlandı. Sonraki hatırlatma: %s" % core.fmt_friendly(nxt))

    def toggle_done(self):
        note = self.store.get(self.current_id) if self.current_id else None
        if not note:
            if not self.save():
                return
            note = self.store.get(self.last_saved_id)
        if note.get("done"):
            note["done"] = False
            core.schedule_on_save(note)
        else:
            core.complete(note)
        self.store.save()
        self.close_popup(note["id"])
        self.loaded_state = None
        self.refresh_list()
        self.reset_editor()
        self.hide_editor()
        self.flash_status("“%s” %s." % (note["title"], "tamamlandı" if note.get("done") else "tekrar aktif"))

    def delete(self):
        if not self.current_id:
            self.loaded_state = None
            self.close_editor()
            return
        self.delete_note_by_id(self.current_id)

    def delete_note_by_id(self, note_id):
        """Listedeki 'Sil' ve not alanındaki 'Sil': önce onay sorar."""
        note = self.store.get(note_id)
        if not note:
            return
        ad = note.get("title") or "Not"
        secim = ask(self.root, APP_NAME,
                    "“%s” silinsin mi?\n\nSilinen not 🗑️ Silinenler kutusunda %d gün (%d saat) durur; bu sürede geri "
                    "alabilirsiniz. %d saat sonra kendiliğinden tamamen silinir.\n\n“Tamamen sil” notu çöp kutusuna "
                    "göndermeden hemen siler; geri alınamaz."
                    % (ad, core.TRASH_HOURS // 24, core.TRASH_HOURS, core.TRASH_HOURS),
                    [("trash", "Silinenlere taşı"), ("forever", "Tamamen sil"), (None, "Vazgeç")], default=None,
                    danger="forever")
        if secim == "forever" and ask(self.root, APP_NAME, "“%s” geri alınamaz şekilde silinecek.\n\nEmin misiniz?" % ad,
                                      [("yes", "Tamamen sil"), (None, "Vazgeç")], default=None, danger="yes") != "yes":
            return
        if secim not in ("trash", "forever"):
            return
        self.close_popup(note_id)
        if secim == "trash":
            self.store.move_to_trash(note_id)
        else:
            self.store.delete(note_id)
        if note_id == self.current_id:  # düzenlenmekte olan not silindiyse not alanını kapat
            self.loaded_state = None
            self.current_id = None
            self.reset_editor()
            self.hide_editor()
        self.refresh_list()
        self.flash_status("“%s” Silinenler'e taşındı (%d saat içinde geri alınabilir)." % (ad, core.TRASH_HOURS)
                          if secim == "trash" else "“%s” tamamen silindi." % ad)

    # ---- 🗑️ Silinenler
    def restore_from_trash(self, note_id):
        note = self.store.restore(note_id)
        if note is None:
            return
        self.refresh_list()
        self.flash_status("“%s” geri alındı." % (note.get("title") or "Not"))

    def delete_forever_from_trash(self, note_id):
        t = self.store.trash_get(note_id)
        if t is None:
            return
        ad = t["note"].get("title") or "Not"
        if ask(self.root, APP_NAME, "“%s” geri alınamaz şekilde silinecek.\n\nEmin misiniz?" % ad,
               [("yes", "Tamamen sil"), (None, "Vazgeç")], default=None, danger="yes") != "yes":
            return
        self.store.delete_forever(note_id)
        self.refresh_list()
        self.flash_status("“%s” tamamen silindi." % ad)

    def flash_status(self, text):
        self.status.configure(text=text, fg=ACCENT, font=(FONT, 9, "bold"))
        if self._flash_job:
            self.root.after_cancel(self._flash_job)

        def reset():
            self._flash_job = None
            self.status.configure(fg=SUBTLE, font=(FONT, 8))
            self.update_summary()
        self._flash_job = self.root.after(4000, reset)

    # --------------------------------------------- zamanlayıcı ve pop-up
    def tick(self):
        try:
            for note in core.due_notes(self.store.notes):
                if note["id"] in self.popups or (note["id"], note.get("next_at")) in self.popup_seen:
                    continue
                if len(self.popups) >= MAX_POPUPS:
                    break
                self.popups[note["id"]] = Popup(self, note)
            self.update_summary()
            minute = datetime.now().strftime("%H:%M")
            if minute != self._last_minute:
                self.maybe_show_summary()  # kalan süreler ve "Bugün/Yarın" yazıları güncel kalsın
                self._last_minute = minute
                if self.store.purge_trash():
                    self.refresh_list()
                self.list.update_remaining()
                self._refresh_detail()
                if self.sticky:
                    self.sticky.refresh()
        finally:
            self.root.after(TICK_MS, self.tick)

    def close_popup(self, note_id):
        p = self.popups.pop(note_id, None)
        if p is not None:
            p.destroy()

    def popup_action(self, popup, action, when=None):
        note = self.store.get(popup.note_id)
        self.close_popup(popup.note_id)
        if note is None:
            return
        if action in ("dismiss", "open"):
            # Yalnızca pencere kapanır: not ertelenmez, tamamlanmaz (kullanıcı kendisi seçmeli)
            self.popup_seen.add((note["id"], note.get("next_at")))
            if action == "open":
                self.open_note_by_id(note["id"])  # pencereyi açar ve notu düzenleme alanında gösterir
            return
        if action == "snooze":
            core.snooze(note, when)
        elif action == "complete":
            core.complete(note)
        elif action == "skip":
            core.skip_occurrence(note)
        self.store.save()
        self.refresh_list()
        if self.current_id == note["id"] and self.loaded_state == self.editor_state():
            self.load_note(note)

    def open_snooze(self, note_id, anchor=None):
        """Listedeki "⏰ Ertele" kutucuğu: Ertele penceresini açar (aynı anda tek pencere)."""
        note = self.store.get(note_id)
        if note is None:
            return
        if self.snooze_dlg is not None:
            try:
                self.snooze_dlg.cancel()
            except tk.TclError:
                pass
        self.snooze_dlg = SnoozeDialog(self, note, anchor)

    def snooze_note(self, dlg, when):
        note = self.store.get(dlg.note_id)
        dlg.cancel()
        if note is None:
            return
        core.snooze(note, when)
        self.close_popup(note["id"])   # açık hatırlatma penceresi varsa artık gereksiz
        self.store.save()
        self.refresh_list()
        if self.current_id == note["id"] and self.loaded_state == self.editor_state():
            self.load_note(note)

    # -------------------------------------------- gizle / göster / çık
    def hide(self, quiet=False):
        """X'e basınca program kapanmaz, arka plana geçer. Tam ekransa, açılınca yine tam ekran gelir."""
        try:
            self._was_zoomed = self.root.state() == "zoomed"
        except tk.TclError:
            pass
        if self.tray:
            self.root.withdraw()
            shown = self.store.settings.get("tray_info_count", 0)
            if not quiet and shown < 3:  # ilk 3 seferde nasıl açılacağını hatırlat
                self.store.settings["tray_info_count"] = shown + 1
                self.store.save()
                self.tray.balloon("Hatırlatıcı arka planda çalışıyor",
                                  "Tekrar açmak için saatin yanındaki bu mavi not simgesine çift tıklayın. "
                                  "Simgeyi göremiyorsanız saatin yanındaki ^ okuna tıklayın.")
        else:
            self.root.iconify()  # simge yoksa görev çubuğuna küçült

    # ------------------------------------------------- hızlı not kısayolu
    def hotkey_setting(self):
        return kisayol_tusu.normalize(self.store.settings.get("hotkey") or kisayol_tusu.DEFAULT)

    def apply_hotkey(self):
        """Ayara göre kısayolu kaydeder. Dönen: "ok", "kapali", "dolu" (başka program kullanıyor), "desteklenmiyor"."""
        self.hotkey.stop()
        if not kisayol_tusu.supported():
            self.hotkey_status = "desteklenmiyor"
        elif not self.store.settings.get("hotkey_enabled", True):
            self.hotkey_status = "kapali"
        else:
            self.hotkey_status = "ok" if self.hotkey.start(self.hotkey_setting()) else "dolu"
        return self.hotkey_status

    def _is_front(self):
        """Pencere görünüyor ve şu an en önde mi?"""
        try:
            if self.root.state() not in ("normal", "zoomed") or not self.root.winfo_viewable():
                return False
            if IS_WIN:
                import ctypes
                user32 = ctypes.windll.user32
                return user32.GetForegroundWindow() in (user32.GetParent(self.root.winfo_id()), self.root.winfo_id())
            return self.root.focus_get() is not None
        except (tk.TclError, Exception):
            return False

    def hotkey_toggle(self):
        """Kısayola basıldı: pencere öndeyse arka plana atar, değilse öne getirip not listesini gösterir.
        Yazılıp kaydedilmemiş not varsa kapatılmaz; kaldığı yerden devam edilir."""
        if self._is_front():
            MaskedField_close_all()
            self.hide(quiet=True)
            return
        self.show()
        self.close_settings()
        if self.detail_shown:
            self.close_detail()
        if self.editor_shown and (self.loaded_state is None or self.editor_state() == self.loaded_state):
            self.hide_editor()  # boş / değişmemiş not alanı kapanır, sadece notlar görünür

    def show(self):
        """Pencereyi öne getirir; arka plana alınırken nasılsa (tam ekran / pencere) öyle açılır."""
        try:
            zoomed = self._was_zoomed or self.root.state() == "zoomed"
        except tk.TclError:
            zoomed = self._was_zoomed
        self._was_zoomed = False   # bir kez kullanılır (sonra kullanıcı pencereyi küçültmüş olabilir)
        self.root.deiconify()
        if zoomed:
            self.root.state("zoomed")
        else:
            self.root.state("normal")
            try:
                ekran_dpi.fit(self.root)   # görev çubuğunun altına ya da ekran dışına taşmasın
            except tk.TclError:
                pass
        self.root.lift()
        self.root.attributes("-topmost", True)
        self.root.after(200, lambda: self.root.attributes("-topmost", False))
        self.root.focus_force()

    def poll_requests(self):
        try:
            while True:
                req = self.requests.get_nowait()
                if req == "show":
                    self.show()
                elif req == "new":
                    self.show()
                    self.open_new_note()
                elif req == "quit":
                    self.quit()
                elif req == "save":
                    self.store.save()
                elif req == "force_quit":  # güncelleme için kurulum sihirbazı istedi
                    self.store.save()
                    self.hotkey.stop()
                    if self.tray:
                        self.tray.stop()
                    self.root.destroy()
                    return
                elif req == "sticky":
                    self.set_sticky(not self.sticky)
                elif req == "hotkey":
                    self.hotkey_toggle()
        except queue.Empty:
            pass
        self.root.after(200, self.poll_requests)

    def quit(self):
        if self.loaded_state is not None and self.editor_state() != self.loaded_state:
            self.show()
            if not self.confirm_discard():
                return
        if ask(self.root, APP_NAME, "Program tamamen kapatılsın mı?\n\nKapatılırsa hatırlatmalar gösterilmez.",
               [("yes", "Tamamen kapat"), (None, "Vazgeç")], danger="yes") != "yes":
            return
        self.hotkey.stop()
        if self.tray:
            self.tray.stop()
        self.root.destroy()

    def _refresh_shortcuts(self):
        """Her açılışta: kısayolları programın şu anki yerine göre onar.
        İlk açılışta 'Windows açılınca otomatik başlat' kendiliğinden açılır."""
        if not self.store.settings.get("autostart_default_done"):
            try:
                set_autostart(True)
                self.store.settings["autostart_default_done"] = True
                self.requests.put("save")
            except OSError as e:
                self.log("Otomatik başlatma açılamadı: %s" % e)
        errors = refresh_shortcuts(desktop=self.store.settings.get("desktop_shortcut", True))
        if errors:
            self.log("Kısayol oluşturulamadı:\n  " + "\n  ".join(errors))

    def log(self, text):
        try:
            with open(os.path.join(self.store.dir, "hata_kaydi.txt"), "a", encoding="utf-8") as f:
                f.write("\n[%s] %s\n" % (datetime.now().isoformat(" ", "seconds"), text))
        except OSError:
            pass

    def toggle_desktop_shortcut(self):
        on = self.desktop_var.get()
        self.store.settings["desktop_shortcut"] = on
        self.store.save()
        if on:
            errors = refresh_shortcuts(desktop=True)
            if not errors:
                self.flash_status("Masaüstüne “Hatırlatıcı Not Defteri” kısayolu oluşturuldu.")
            else:
                self.log("Kısayol oluşturulamadı:\n  " + "\n  ".join(errors))
                messagebox.showwarning(APP_NAME, "Kısayol oluşturulamadı.\n\n" + "\n".join(errors),
                                       parent=self.root)
        else:
            try:
                remove_desktop_shortcut()
            except OSError:
                pass
            self.flash_status("Masaüstü kısayolu kaldırıldı.")

    def set_sticky(self, on):
        on = bool(on)
        if on and self.sticky:
            self.sticky.bring_to_front()  # zaten açıksa öne getir
        elif on:
            try:
                self.sticky = StickyNote(self)
            except Exception as e:  # noqa: BLE001
                self.log("Yapışkan not açılamadı: %s\n%s" % (e, traceback.format_exc()))
                messagebox.showerror(APP_NAME, "Yapışkan not açılamadı:\n%s" % e, parent=self.root)
                self.sticky = None
                on = False
        elif self.sticky:
            self.sticky.destroy()
            self.sticky = None
        self.sticky_var.set(on)
        alpha = self.store.settings.get("sticky_alpha", 92)
        if on and isinstance(alpha, (int, float)) and alpha <= 20:
            self.flash_status("Yapışkan notun saydamlığı %%%d, çok silik görünebilir. Notun ⋯ menüsünden artırın." % alpha)
        if bool(self.store.settings.get("sticky_enabled")) != on:
            self.store.settings["sticky_enabled"] = on
            self.store.save()

    def after_idle_recreate_sticky(self):
        def again():
            if self.sticky:
                self.sticky.destroy()
                self.sticky = None
            self.set_sticky(True)
        self.root.after_idle(again)

    def set_sticky_on_startup(self, on):
        self.store.settings["sticky_on_startup"] = bool(on)
        self.store.save()
        self.sticky_startup_var.set(bool(on))
        if on and not self.sticky:
            self.set_sticky(True)
        self.flash_status("Program açılınca yapışkan not %s." % ("da açılacak" if on else "açılmayacak"))

    def reset_sticky(self):
        """Konumu ve saydamlığı varsayılana döndürüp yapışkan notu yeniden açar."""
        for key in ("sticky_pos", "sticky_framed"):
            self.store.settings.pop(key, None)
        self.store.settings["sticky_alpha"] = 92
        self.store.save()
        self.set_sticky(False)
        self.set_sticky(True)
        self.flash_status("Yapışkan not ekranın sağ üst köşesine getirildi.")

    def _mail_moved(self, info):
        """Outlook'ta taşınan iletinin yeni kimliğini kayıtlı notlarda günceller (bir dahakine hızlı açılsın)."""
        changed = False
        for n in self.store.notes:
            for it in (n.get("rich") or {}).get("items", []):
                m = it.get("mail")
                if m and m.get("subject") == info.get("subject") and m.get("time") == info.get("time"):
                    m["id"], m["store"] = info["id"], info["store"]
                    changed = True
        if changed:
            self.store.save()

    def view_note_by_id(self, note_id):
        """Yapışkan nottan tıklama: pencereyi açar, notu düzenlemeden (salt okunur) gösterir."""
        self.show()
        if self.detail_shown and self.detail.note_id == note_id:
            self.list.see(note_id)  # zaten açık: kapatma, sadece öne getir
            return
        self.open_detail(note_id)

    def open_note_by_id(self, note_id):
        self.show()
        note = self.store.get(note_id)
        if note and note_id != self.current_id and self.confirm_discard():
            self.load_note(note)
        if note and self.current_id == note_id:
            self.show_editor()

    def about(self):
        messagebox.showinfo("Hakkında", "%s\nSürüm %s\n\n%s\n\n"
                            "İletişim: %s\n\nNotlarınız sadece bu bilgisayarda saklanır:\n%s\n\n%s\n✓ %s.\n✕ %s."
                            % (APP_NAME, APP_VERSION, CREDIT, CONTACT_EMAIL, self.store.path, COPYRIGHT,
                               LICENSE_FREE[0], LICENSE_DENY[0]),
                            parent=self.root)

    def toggle_start_minimized(self):
        self.store.settings["start_minimized"] = self.minimized_var.get()
        self.store.save()
        self.flash_status("Açılışta %s." % ("sadece simge olarak başlayacak" if self.minimized_var.get()
                                            else "pencere de açılacak"))

    def toggle_autostart(self):
        try:
            set_autostart(self.autostart_var.get())
        except OSError as e:
            self.autostart_var.set(autostart_enabled())
            messagebox.showerror(APP_NAME, "Ayar değiştirilemedi:\n%s" % e, parent=self.root)
            return
        self.flash_status("Windows açılışında otomatik başlatma %s." % ("açıldı" if self.autostart_var.get() else "kapatıldı"))

    def open_data_dir(self):
        try:
            if IS_WIN:
                os.startfile(self.store.dir)
            else:
                subprocess.Popen(["xdg-open", self.store.dir])
        except OSError:
            messagebox.showinfo(APP_NAME, self.store.dir, parent=self.root)


# --------------------------------------------------------------- giriş

def main():
    if IS_WIN:
        ekran_dpi.enable()  # her monitörde net görünsün (ölçeği farklı ikinci monitörde bulanıklaşmasın)
        try:  # görev çubuğunda Python yerine kendi simgesi görünsün
            import ctypes
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("HatirlaticiNotDefteri")
        except Exception:
            pass

    early = queue.Queue()
    if not try_become_main_instance(lambda: early.put("show"), lambda: early.put("force_quit")):
        return  # zaten açık olan pencere öne getirildi

    from . import trklavye
    trklavye.install()  # Ş, İ, Ğ, ı, ş, ğ Windows'ta doğru yazılsın
    store = core.Store()
    tema.apply(tema.name_of(store.settings))   # varsayılan: Koyu
    tema.install_titlebar_hook()
    root = tk.Tk()
    sys_dpi = ekran_dpi.system_dpi()
    if sys_dpi:  # yazılar her monitörde aynı boyutta: Windows'un ana ekran ölçeği (net çizilir, bulanıklaşmaz)
        ekran_dpi.set_scaling(root, sys_dpi)

    log_path = os.path.join(store.dir, "hata_kaydi.txt")

    def report(exc, val, tb):
        text = "".join(traceback.format_exception(exc, val, tb))
        try:
            with open(log_path, "a", encoding="utf-8") as f:
                f.write("\n[%s]\n%s" % (datetime.now().isoformat(" ", "seconds"), text))
        except OSError:
            pass
        messagebox.showerror(APP_NAME, "Beklenmeyen bir hata oluştu:\n%s\n\nAyrıntı: %s" % (val, log_path))

    root.report_callback_exception = report
    hidden = "--gizli" in sys.argv or ("--otomatik" in sys.argv and store.settings.get("start_minimized", False))
    try:
        App(root, store, start_hidden=hidden, requests=early)
        if IS_WIN:
            tema.watch(root)
            root.after(60, lambda: tema.paint_titlebar(root))
    except Exception:
        # Açılışta hata olursa sessizce kapanmasın: kaydet ve göster.
        exc, val, tb = sys.exc_info()
        report(exc, val, tb)
        try:
            root.destroy()
        except tk.TclError:
            pass
        return
    root.mainloop()
