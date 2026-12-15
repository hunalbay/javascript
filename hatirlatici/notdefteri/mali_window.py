"""Mali takvim penceresi: vergi / SGK son günlerini seçip hatırlatıcı olarak ekleme."""

import tkinter as tk
from datetime import datetime
from tkinter import ttk

from . import core, mali
from .widgets import (ACCENT, ACCENT_SOFT, BORDER, CARD, FONT, HOLIDAY_FG, HOVER, LINE, MUTED, OK_FG, SUBTLE,
                      TEXT, WARN_BG, WARN_BORDER, WARN_FG, RoundButton, mix)

def open_url(url):
    import webbrowser
    webbrowser.open(url)


LEADS = [("1 gün önce", 1), ("2 gün önce", 2), ("3 gün önce", 3), ("5 gün önce", 5), ("7 gün önce", 7)]


class MaliTakvimWindow(tk.Toplevel):
    def __init__(self, app, on_add=None):
        super().__init__(app.root)
        self.app = app
        self.on_add = on_add
        self.title("Mali takvim")
        self.configure(bg=CARD)
        self.resizable(False, False)
        self.transient(app.root)
        today = datetime.now().date()
        # Daha önce eklenenler: pencere mevcut durumu gösterir, işaret kaldırılırsa not silinir
        self.existing = {n["mali"]: n for n in app.store.notes if n.get("mali") and n["mali"] != "tatil"}
        first = next(iter(self.existing.values()), None)
        rep0 = (first or {}).get("repeat", {})

        body = tk.Frame(self, bg=CARD)
        body.pack(fill="both", expand=True, padx=24, pady=(18, 16))
        tk.Label(body, text="Mali takvim", bg=CARD, fg=TEXT, font=(FONT, 16, "bold")).pack(anchor="w")
        tabs = tk.Frame(body, bg=CARD)
        tabs.pack(anchor="w", pady=(8, 10))
        self.tab_btns = {}
        for key, label in (("vergi", "Vergi ve SGK"), ("tatil", "Resmi tatiller")):
            b = RoundButton(tabs, label, kind="ghost", pady=6, padx=14, active_colors=(ACCENT_SOFT, ACCENT, ACCENT_SOFT),
                            command=lambda k=key: self.show_tab(k))
            b.pack(side="left", padx=(0, 6))
            self.tab_btns[key] = b
        tax = tk.Frame(body, bg=CARD)
        self.tab_frames = {"vergi": tax}
        tk.Label(tax, text="İşaretlediklerinizi kendiliğinden tekrarlanan hatırlatıcı olarak ekler. Son gün hafta "
                 "sonuna veya resmi tatile denk gelirse ilk iş gününe kayar.", bg=CARD, fg=MUTED, font=(FONT, 9),
                 wraplength=640, justify="left").pack(anchor="w", pady=(2, 10))

        self.vars = {}
        # Kaydırılabilir liste: küçük ekranlarda da pencere sığsın
        try:
            scale = max(1.0, self.winfo_fpixels("1i") / 96.0)
        except tk.TclError:
            scale = 1.0
        box = tk.Frame(tax, bg=CARD, highlightthickness=1, highlightbackground=BORDER)
        box.pack(fill="x")
        canvas = tk.Canvas(box, bg=CARD, highlightthickness=0, height=int(250 * scale), width=int(660 * scale))
        sb = ttk.Scrollbar(box, orient="vertical", command=canvas.yview)
        canvas.configure(yscrollcommand=sb.set)
        canvas.pack(side="left", fill="both", expand=True)
        sb.pack(side="right", fill="y")
        listf = tk.Frame(canvas, bg=CARD)
        win = canvas.create_window(0, 0, window=listf, anchor="nw")
        listf.bind("<Configure>", lambda e: canvas.configure(scrollregion=canvas.bbox("all")))
        canvas.bind("<Configure>", lambda e: canvas.itemconfigure(win, width=e.width))
        self.bind("<MouseWheel>", lambda e: canvas.yview_scroll(-1 if e.delta > 0 else 1, "units"))
        self.bind("<Button-4>", lambda e: canvas.yview_scroll(-1, "units"))
        self.bind("<Button-5>", lambda e: canvas.yview_scroll(1, "units"))
        group = None
        for key, name, desc, grp, _ in mali.ITEMS:
            if grp != group:
                group = grp
                tk.Label(listf, text=grp, bg=HOVER, fg=MUTED, font=(FONT, 8, "bold"), anchor="w",
                         padx=12, pady=3).pack(fill="x")
            row = tk.Frame(listf, bg=CARD)
            row.pack(fill="x")
            v = tk.BooleanVar(value=key in self.existing if self.existing else key in mali.DEFAULT_SELECTED)
            self.vars[key] = v
            tk.Checkbutton(row, variable=v, bg=CARD, activebackground=CARD, highlightthickness=0, bd=0,
                           command=self._update_count).pack(side="left", padx=(10, 6), pady=5)
            tf = tk.Frame(row, bg=CARD)
            tf.pack(side="left", fill="x", expand=True)
            nf = tk.Frame(tf, bg=CARD)
            nf.pack(fill="x")
            tk.Label(nf, text=name, bg=CARD, fg=TEXT, font=(FONT, 10, "bold"), anchor="w").pack(side="left")
            if key in self.existing:
                tk.Label(nf, text="✓ Eklendi", bg=CARD, fg=OK_FG, font=(FONT, 8, "bold")).pack(side="left", padx=8)
            tk.Label(tf, text=desc, bg=CARD, fg=MUTED, font=(FONT, 8), anchor="w").pack(fill="x")
            tk.Label(tf, text="Kaynak: " + mali.SOURCES.get(key, ""), bg=CARD, fg=SUBTLE, font=(FONT, 7),
                     anchor="w").pack(fill="x")
            d = mali.next_deadline(key, today)
            if d:
                days = (d - today).days  # son günler için sadece gün yeterli
                text = "Bugün son gün" if days == 0 else "%d gün kaldı" % days
                level = "urgent" if days <= 1 else "near" if days <= 3 else "mid" if days <= 10 else "far"
                color = core.REMAIN_COLORS[level]
                tk.Label(row, text=text, bg=mix(color, CARD, 0.87), fg=color, font=(FONT, 8, "bold"),
                         padx=6).pack(side="right", padx=(6, 12))
                tk.Label(row, text="Sıradaki: " + core.fmt_short(datetime.combine(d, datetime.min.time()))[:-6],
                         bg=CARD, fg=MUTED, font=(FONT, 9)).pack(side="right")
            tk.Frame(listf, bg=LINE, height=1).pack(fill="x")

        opt = tk.Frame(tax, bg=CARD)
        opt.pack(fill="x", pady=(14, 0))
        tk.Label(opt, text="HATIRLATMA", bg=CARD, fg=MUTED, font=(FONT, 9, "bold")).pack(anchor="w")
        r1 = tk.Frame(opt, bg=CARD)
        r1.pack(anchor="w", pady=(4, 0))
        lead0 = int(rep0.get("lead", 3))
        self.lead = tk.StringVar(value=next((x for x, d in LEADS if d == lead0), "3 gün önce"))
        ttk.Combobox(r1, textvariable=self.lead, values=[x for x, _ in LEADS], state="readonly",
                     width=12).pack(side="left")
        tk.Label(r1, text="saat", bg=CARD, fg=MUTED).pack(side="left", padx=(10, 4))
        self.time = tk.StringVar(value=rep0.get("time", "09:00"))
        ttk.Entry(r1, textvariable=self.time, width=6).pack(side="left")
        self.sameday = tk.BooleanVar(value=bool(rep0.get("sameday", True)))
        tk.Checkbutton(r1, text="Son gün sabahı da hatırlat", variable=self.sameday, bg=CARD,
                       activebackground=CARD, highlightthickness=0, font=(FONT, 9)).pack(side="left", padx=(16, 0))
        r2 = tk.Frame(opt, bg=CARD)
        r2.pack(anchor="w", pady=(8, 0))
        tk.Label(r2, text="Önem derecesi:", bg=CARD, fg=MUTED).pack(side="left")
        self.priority = tk.StringVar(value=(first or {}).get("priority", "yuksek"))
        for k, n, c in core.PRIORITIES:
            tk.Radiobutton(r2, text=n, value=k, variable=self.priority, bg=CARD, fg=c, activebackground=CARD,
                           highlightthickness=0, font=(FONT, 9, "bold")).pack(side="left", padx=4)

        tk.Label(opt, text="GÖRÜNÜM", bg=CARD, fg=MUTED, font=(FONT, 9, "bold")).pack(anchor="w", pady=(12, 2))
        r3 = tk.Frame(opt, bg=CARD)
        r3.pack(anchor="w")
        cal = tk.Checkbutton(r3, text="Takvimde göster", bg=CARD, activebackground=CARD, highlightthickness=0,
                             font=(FONT, 9), state="disabled")
        cal.select()
        cal.pack(side="left")
        tk.Label(r3, text="(her zaman)", bg=CARD, fg=SUBTLE, font=(FONT, 8)).pack(side="left", padx=(0, 16))
        self.in_list = tk.BooleanVar(value=bool(self.app.store.settings.get("mali_in_list", False)))
        tk.Checkbutton(r3, text="Liste görünümünde de göster", variable=self.in_list, bg=CARD,
                       activebackground=CARD, highlightthickness=0, font=(FONT, 9)).pack(side="left")
        tk.Label(opt, text="Listede görünmeseler de pop-up hatırlatmaları ve günün özeti her zaman çalışır. "
                 "Bu seçim sonradan Ayarlar menüsünden de değiştirilebilir.", bg=CARD, fg=SUBTLE, font=(FONT, 8),
                 wraplength=640, justify="left").pack(anchor="w", pady=(2, 0))

        src = tk.Frame(tax, bg=WARN_BG, highlightthickness=1, highlightbackground=WARN_BORDER)
        src.pack(fill="x", pady=(14, 0))
        RoundButton(src, "GİB Vergi Takvimi'ni aç ↗", kind="soft", size=9, pady=4,
                    command=lambda: open_url(mali.GIB_TAKVIM_URL)).pack(side="right", padx=10, pady=8)
        tk.Label(src, text="Kurallar resmi kaynaklardan alınmıştır (son kontrol: %s). GİB/SGK bazen süreleri uzatır; "
                 "uzatma duyurulursa ilgili notu düzenleyin." % mali.CHECKED_ON, bg=WARN_BG, fg=WARN_FG,
                 font=(FONT, 8), wraplength=470, justify="left").pack(side="left", padx=10, pady=8)

        self._build_holidays(body, today)
        foot = tk.Frame(body, bg=CARD)
        foot.pack(side="bottom", fill="x", pady=(14, 0))
        self.add_btn = RoundButton(foot, "", kind="primary", bold=True, padx=18, pady=7, command=self._add)
        self.add_btn.pack(side="right")
        RoundButton(foot, "Vazgeç", kind="ghost", pady=7, command=self.destroy).pack(side="right", padx=8)
        self._update_count()
        self.show_tab("vergi")
        self.bind("<Escape>", lambda e: self.destroy())

        self.update_idletasks()
        x = app.root.winfo_rootx() + (app.root.winfo_width() - self.winfo_reqwidth()) // 2
        y = app.root.winfo_rooty() + 30
        self.geometry("+%d+%d" % (max(0, x), max(0, y)))

    def _build_holidays(self, body, today):
        hol = tk.Frame(body, bg=CARD)
        self.tab_frames["tatil"] = hol
        tk.Label(hol, text="Resmi tatiller takvimde görünür; isterseniz tatilden önceki iş günü hatırlatılır. "
                 "Arife günleri yarım gündür.", bg=CARD, fg=MUTED, font=(FONT, 9), wraplength=640,
                 justify="left").pack(anchor="w", pady=(0, 10))
        st = self.app.store.settings
        tnote = next((n for n in self.app.store.notes if n.get("mali") == "tatil"), None)
        self.hol_show = tk.BooleanVar(value=bool(st.get("show_holidays", True)))
        self.hol_remind = tk.BooleanVar(value=bool(tnote) if "holiday_remind" in st else True)
        for var, text in ((self.hol_show, "Resmi tatilleri takvimde göster"),
                          (self.hol_remind, "Tatilden önceki iş günü hatırlat")):
            tk.Checkbutton(hol, text=text, variable=var, bg=CARD, activebackground=CARD, highlightthickness=0,
                           font=(FONT, 10)).pack(anchor="w", pady=1)
        r = tk.Frame(hol, bg=CARD)
        r.pack(anchor="w", padx=(24, 0), pady=(2, 10))
        tk.Label(r, text="Hatırlatma saati", bg=CARD, fg=MUTED).pack(side="left")
        self.hol_time = tk.StringVar(value=(tnote or {}).get("repeat", {}).get("time", st.get("holiday_time", "16:00")))
        ttk.Entry(r, textvariable=self.hol_time, width=6).pack(side="left", padx=6)
        tk.Label(r, text="ör. “Yarın resmi tatil: Yılbaşı”", bg=CARD, fg=SUBTLE, font=(FONT, 9)).pack(side="left", padx=6)

        tk.Label(hol, text="YAKLAŞAN TATİLLER", bg=CARD, fg=MUTED, font=(FONT, 9, "bold")).pack(anchor="w", pady=(4, 4))
        lst = tk.Frame(hol, bg=CARD, highlightthickness=1, highlightbackground=BORDER)
        lst.pack(fill="x")
        red = HOLIDAY_FG
        for first, last, name, half in mali.upcoming_holidays(today, 9):
            row = tk.Frame(lst, bg=CARD)
            row.pack(fill="x")
            when = core.fmt_short(datetime.combine(first, datetime.min.time()))[:-6]
            if last != first:
                when += " – " + core.fmt_short(datetime.combine(last, datetime.min.time()))[:-6]
            tk.Label(row, text=when, bg=CARD, fg=MUTED if half else red, font=(FONT, 9, "bold"), width=26,
                     anchor="w").pack(side="left", padx=(12, 6), pady=5)
            tk.Label(row, text=name, bg=CARD, fg=MUTED if half else TEXT, font=(FONT, 10), anchor="w").pack(side="left")
            days = (first - today).days
            tk.Label(row, text="%d gün sonra" % days if days else "Bugün", bg=CARD, fg=SUBTLE,
                     font=(FONT, 9)).pack(side="right", padx=12)
            tk.Frame(lst, bg=LINE, height=1).pack(fill="x")
        src = tk.Frame(hol, bg=WARN_BG, highlightthickness=1, highlightbackground=WARN_BORDER)
        src.pack(fill="x", pady=(12, 0))
        tk.Label(src, text="Kaynak: %s. Sabit tatiller her yıl kendiliğinden gelir. Dini bayramlar %d–%d için "
                 "Diyanet listesinden kayıtlı; sonraki yıllar hesaplanır, “tahmini” yazar ve 1 gün sapabilir."
                 % (mali.TATIL_KAYNAK, mali.FIRST_OFFICIAL_YEAR, mali.LAST_OFFICIAL_YEAR), bg=WARN_BG, fg=WARN_FG, font=(FONT, 8),
                 wraplength=630, justify="left").pack(anchor="w", padx=10, pady=(8, 4))
        RoundButton(src, "Diyanet Dini Günler'i aç ↗", kind="soft", size=9, pady=4,
                    command=lambda: open_url(mali.DIYANET_URL)).pack(anchor="w", padx=10, pady=(0, 8))

    def show_tab(self, key):
        for k, f in self.tab_frames.items():
            f.pack_forget()
        self.tab_frames[key].pack(fill="both", expand=True)
        for k, b in self.tab_btns.items():
            b.set_active(k == key)

    def selected(self):
        return [k for k, v in self.vars.items() if v.get()]

    def _update_count(self):
        new = [k for k in self.selected() if k not in self.existing]
        self.add_btn.set_text("Seçilenleri ekle (%d)" % len(new) if new else "Kaydet")

    def _add(self):
        if self.on_add:
            self.on_add({
                "keys": self.selected(), "lead": dict(LEADS).get(self.lead.get(), 3),
                "time": self.time.get().strip() or "09:00",
                "sameday": self.sameday.get(), "priority": self.priority.get(), "in_list": self.in_list.get(),
                "show_holidays": self.hol_show.get(), "holiday_remind": self.hol_remind.get(),
                "holiday_time": self.hol_time.get(),
            })
        self.destroy()
