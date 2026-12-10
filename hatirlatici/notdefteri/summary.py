"""Günün özeti: her gün ilk açılışta gecikmiş, bugünkü ve yarınki hatırlatmaları gösterir."""

import tkinter as tk
from datetime import datetime, timedelta

from . import core
from .widgets import ACCENT, BORDER, CARD, DANGER, FONT, HOVER, MUTED, SUBTLE, TEXT, RoundButton

MAX_ROWS = 6  # her bölümde en fazla; fazlası "+N not daha"


def sections(notes, now=None):
    """(gecikmiş, bugün, yarın) listeleri: her biri [(zaman, not), ...]"""
    now = now or datetime.now()
    today, tomorrow = now.date(), now.date() + timedelta(days=1)
    late, today_l, tomorrow_l = [], [], []
    for n in notes:
        if n.get("done") or not n.get("next_at"):
            continue
        t = core.from_iso(n["next_at"])
        if t <= now:
            late.append((t, n))
        elif t.date() == today:
            today_l.append((t, n))
        elif t.date() == tomorrow:
            tomorrow_l.append((t, n))
    return [sorted(x, key=lambda p: p[0]) for x in (late, today_l, tomorrow_l)]


def greeting(now):
    return "Günaydın" if now.hour < 12 else ("İyi günler" if now.hour < 18 else "İyi akşamlar")


class SummaryWindow(tk.Toplevel):
    W = 460

    def __init__(self, app):
        super().__init__(app.root)
        self.app = app
        try:
            self.W = int(SummaryWindow.W * max(1.0, self.winfo_fpixels("1i") / 96.0))
        except tk.TclError:
            pass
        self.title("Günün özeti")
        self.configure(bg=BORDER)
        self.resizable(False, False)
        self.attributes("-topmost", True)
        now = datetime.now()
        box = tk.Frame(self, bg=CARD)
        box.pack(fill="both", expand=True, padx=1, pady=1)
        tk.Frame(box, bg=ACCENT, height=5).pack(fill="x")
        body = tk.Frame(box, bg=CARD)
        body.pack(fill="both", expand=True, padx=22, pady=16)

        tk.Label(body, text="%s!" % greeting(now), bg=CARD, fg=TEXT, font=(FONT, 16, "bold"),
                 anchor="w").pack(fill="x")
        tk.Label(body, text="%d %s %d, %s" % (now.day, core.MONTHS[now.month - 1], now.year,
                                              core.DAY_NAMES[now.weekday()]),
                 bg=CARD, fg=MUTED, font=(FONT, 10), anchor="w").pack(fill="x", pady=(0, 10))

        late, today, tomorrow = sections(app.store.notes, now)
        if not (late or today or tomorrow):
            tk.Label(body, text="Bugün ve yarın için hatırlatma yok.\nİyi çalışmalar!", bg=CARD, fg=MUTED,
                     font=(FONT, 11), justify="left", anchor="w").pack(fill="x", pady=10)
        for title, items, color, fmt in (("GECİKMİŞ", late, DANGER, lambda t: core.fmt_friendly(t, now)),
                                         ("BUGÜN", today, ACCENT, lambda t: t.strftime("%H:%M")),
                                         ("YARIN", tomorrow, MUTED, lambda t: t.strftime("%H:%M"))):
            if not items:
                continue
            tk.Label(body, text="%s  (%d)" % (title, len(items)), bg=CARD, fg=color, font=(FONT, 9, "bold"),
                     anchor="w").pack(fill="x", pady=(8, 2))
            for t, n in items[:MAX_ROWS]:
                self._row(body, fmt(t), n)
            if len(items) > MAX_ROWS:
                tk.Label(body, text="+%d not daha" % (len(items) - MAX_ROWS), bg=CARD, fg=SUBTLE,
                         font=(FONT, 9), anchor="w").pack(fill="x", padx=4)

        foot = tk.Frame(body, bg=CARD)
        foot.pack(fill="x", pady=(16, 0))
        self.daily = tk.BooleanVar(value=app.store.settings.get("summary_daily", True))
        chk = tk.Checkbutton(foot, text="Her gün göster", variable=self.daily, bg=CARD, fg=MUTED,
                             activebackground=CARD, font=(FONT, 9), command=self._toggle_daily,
                             highlightthickness=0, bd=0, selectcolor=CARD)
        chk.pack(side="left")
        RoundButton(foot, "Tamam", kind="primary", bold=True, padx=20, pady=6, command=self.destroy).pack(side="right")
        RoundButton(foot, "Programı aç", kind="secondary", pady=6, command=self._open_app).pack(side="right", padx=8)
        self.bind("<Escape>", lambda e: self.destroy())
        self.bind("<Return>", lambda e: self.destroy())

        self.update_idletasks()
        w, h = max(self.W, self.winfo_reqwidth()), self.winfo_reqheight()
        x = (self.winfo_screenwidth() - w) // 2
        y = max(20, (self.winfo_screenheight() - h) // 3)
        self.geometry("%dx%d+%d+%d" % (w, h, x, y))
        self.lift()
        self.focus_force()

    def _row(self, parent, when, n):
        color = core.PRIORITY_COLOR.get(n.get("priority"), ACCENT)
        row = tk.Frame(parent, bg=CARD, cursor="hand2")
        row.pack(fill="x")
        dot = tk.Canvas(row, width=10, height=10, bg=CARD, highlightthickness=0)
        dot.create_oval(1, 1, 9, 9, fill=color, outline=color)
        dot.pack(side="left", padx=(4, 8))
        tm = tk.Label(row, text=when, bg=CARD, fg=MUTED, font=(FONT, 9, "bold"), width=12, anchor="w")
        tm.pack(side="left")
        tl = tk.Label(row, text=n.get("title") or "(Başlıksız)", bg=CARD, fg=TEXT, font=(FONT, 10),
                      anchor="w", width=1)
        tl.pack(side="left", fill="x", expand=True, pady=3)
        widgets = (row, dot, tm, tl)
        for w in widgets:
            w.bind("<Button-1>", lambda e, i=n["id"]: self._open_note(i))
            w.bind("<Enter>", lambda e: [x.configure(bg=HOVER) for x in widgets])
            w.bind("<Leave>", lambda e: [x.configure(bg=CARD) for x in widgets])

    def _toggle_daily(self):
        self.app.store.settings["summary_daily"] = bool(self.daily.get())
        self.app.store.save()

    def _open_app(self):
        self.destroy()
        self.app.show()

    def _open_note(self, note_id):
        self.destroy()
        self.app.open_note_by_id(note_id)

