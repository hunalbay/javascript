"""Ayarlar sayfası: program içinde, solda bölümler sağda ayarlar."""

import tkinter as tk
from tkinter import ttk

from . import kisayol_tusu, tema
from .widgets import (ACCENT, ACCENT_SOFT, BG, BORDER, CARD, FONT, HOVER, LINE, MUTED, SUBTLE, TEXT, TIP_BG, DANGER, DANGER_SOFT, HEAD_BG, OK_FG, RoundButton,
                      Switch, round_rect)

SECTIONS = [
    ("genel", "⚙", "Genel"),
    ("gorunum", "◐", "Görünüm"),
    ("yapiskan", "▤", "Yapışkan not"),
    ("ozet", "☀", "Günün özeti"),
    ("mali", "▦", "Mali takvim"),
    ("veriler", "⇩", "Veriler"),
    ("hakkinda", "ⓘ", "Hakkında"),
]


def _card(parent):
    return tk.Frame(parent, bg=CARD, highlightthickness=1, highlightbackground=BORDER, highlightcolor=BORDER)


class SettingsView(tk.Frame):
    def __init__(self, parent, app, on_back):
        super().__init__(parent, bg=BG)
        self.app = app
        self.current = None
        self.nav = {}

        top = tk.Frame(self, bg=BG)
        top.pack(fill="x", pady=(0, 12))
        RoundButton(top, "←  Notlara dön", kind="ghost", pady=6, padx=12, command=on_back).pack(side="left")
        tk.Label(top, text="Ayarlar", bg=BG, fg=TEXT, font=(FONT, 13, "bold")).pack(side="left", padx=(12, 0))
        tk.Label(top, text="Değişiklikler hemen uygulanır ve kaydedilir.", bg=BG, fg=SUBTLE,
                 font=(FONT, 9)).pack(side="left", padx=(12, 0), pady=(3, 0))

        main = tk.Frame(self, bg=BG)
        main.pack(fill="both", expand=True)

        side = _card(main)
        side.pack(side="left", fill="y")
        tk.Frame(side, bg=CARD, width=210, height=1).pack()  # sabit genişlik
        tk.Label(side, text="BÖLÜMLER", bg=CARD, fg=SUBTLE, font=(FONT, 8, "bold"), anchor="w",
                 padx=18).pack(fill="x", pady=(14, 6))
        for key, icon, name in SECTIONS:
            self.nav[key] = self._nav_item(side, key, icon, name)

        self.content = _card(main)
        self.content.pack(side="left", fill="both", expand=True, padx=(14, 0))
        self.show("genel")

    # ------------------------------------------------------------ gezinme
    def _nav_item(self, parent, key, icon, name):
        row = tk.Frame(parent, bg=CARD, cursor="hand2")
        row.pack(fill="x", padx=8, pady=1)
        bar = tk.Frame(row, bg=CARD, width=3)
        bar.pack(side="left", fill="y")
        ic = tk.Label(row, text=icon, bg=CARD, fg=MUTED, font=(FONT, 11), width=2, padx=6, pady=8)
        ic.pack(side="left")
        lb = tk.Label(row, text=name, bg=CARD, fg=TEXT, font=(FONT, 10), anchor="w")
        lb.pack(side="left", fill="x", expand=True)
        parts = (row, ic, lb)
        for w in parts:
            w.bind("<Button-1>", lambda e, k=key: self.show(k))
            w.bind("<Enter>", lambda e, k=key: self._hover(k, True))
            w.bind("<Leave>", lambda e, k=key: self._hover(k, False))
        return parts + (bar,)

    def _paint(self, key):
        row, ic, lb, bar = self.nav[key]
        sel = key == self.current
        bg = ACCENT_SOFT if sel else CARD
        for w in (row, ic, lb):
            w.configure(bg=bg)
        ic.configure(fg=ACCENT if sel else MUTED)
        lb.configure(fg=ACCENT if sel else TEXT, font=(FONT, 10, "bold" if sel else "normal"))
        bar.configure(bg=ACCENT if sel else bg)

    def _hover(self, key, on):
        if key == self.current:
            return
        row, ic, lb, bar = self.nav[key]
        bg = HOVER if on else CARD
        for w in (row, ic, lb, bar):
            w.configure(bg=bg)

    def show(self, key):
        self.current = key
        for k in self.nav:
            self._paint(k)
        for w in self.content.winfo_children():
            w.destroy()
        box = tk.Frame(self.content, bg=CARD)
        box.pack(fill="both", expand=True, padx=28, pady=22)
        getattr(self, "_sec_" + key)(box)

    def refresh(self):
        if self.current:
            self.show(self.current)

    # -------------------------------------------------------- yardımcılar
    def _head(self, box, title, desc):
        tk.Label(box, text=title, bg=CARD, fg=TEXT, font=(FONT, 14, "bold"), anchor="w").pack(fill="x")
        if desc:
            tk.Label(box, text=desc, bg=CARD, fg=MUTED, font=(FONT, 9), anchor="w", justify="left").pack(
                fill="x", pady=(2, 10))

    def _row(self, box, title, desc=None, first=False):
        """Bir ayar satırı: solda başlık ve açıklama, sağda denetim. Sağ taraf için çerçeve döner."""
        if not first:
            tk.Frame(box, bg=BORDER, height=1).pack(fill="x")
        row = tk.Frame(box, bg=CARD)
        row.pack(fill="x", pady=12)
        right = tk.Frame(row, bg=CARD)
        right.pack(side="right", padx=(16, 0))
        txt = tk.Frame(row, bg=CARD)
        txt.pack(side="left", fill="x", expand=True)
        tk.Label(txt, text=title, bg=CARD, fg=TEXT, font=(FONT, 10, "bold"), anchor="w").pack(fill="x")
        if desc:
            tk.Label(txt, text=desc, bg=CARD, fg=MUTED, font=(FONT, 9), anchor="w", justify="left",
                     wraplength=520).pack(fill="x", pady=(1, 0))
        return right

    def _switch(self, box, title, desc, var, command, first=False):
        Switch(self._row(box, title, desc, first), var, command=command).pack()

    def _button(self, box, title, desc, label, command, kind="secondary", first=False):
        RoundButton(self._row(box, title, desc, first), label, kind=kind, pady=6, padx=14,
                    command=command).pack()

    def _setting(self, key, value):
        """Yapışkan not ayarı: not açıksa hemen yeniden çizilir."""
        st = self.app.store.settings
        sticky = getattr(self.app, "sticky", None)
        if sticky:
            sticky.set_option(key, value)
        else:
            st[key] = value
            self.app.store.save()

    # ----------------------------------------------------------- bölümler
    def _sec_genel(self, box):
        a = self.app
        self._head(box, "Genel", "Programın Windows ile nasıl açılacağı ve masaüstü kısayolu.")
        self._switch(box, "Windows açılınca otomatik başlat",
                     "Bilgisayar açıldığında program arka planda kendiliğinden çalışır, hatırlatmalar kaçmaz.",
                     a.autostart_var, a.toggle_autostart, first=True)
        self._switch(box, "Açılışta sadece simge olarak başlasın",
                     "Pencere açılmaz; program saatin yanındaki simgede bekler.",
                     a.minimized_var, a.toggle_start_minimized)
        self._switch(box, "Masaüstünde kısayol olsun", "Masaüstüne “Hatırlatıcı Not Defteri” kısayolu konur.",
                     a.desktop_var, a.toggle_desktop_shortcut)
        self.group_var = tk.BooleanVar(value=bool(a.store.settings.get("group_list", True)))
        self._switch(box, "Listede hatırlatmalı ve hatırlatmasız notları ayrı göster",
                     "Aktif ve Tümü listesinde notlar başlıklar altında toplanır; başlığa tıklayınca grup kapanır.",
                     self.group_var, self._set_group)
        self._button(box, "Pencereyi gizle", "Program kapanmaz, arka planda çalışmaya ve hatırlatmaya devam eder.",
                     "Gizle", a.hide)
        self._hotkey_rows(box)

    # ------------------------------------------------- hızlı not kısayolu
    def _hotkey_rows(self, box, recording=False, message=None, bad=False):
        a = self.app
        holder = getattr(self, "_hk_holder", None)
        if holder is not None and holder.winfo_exists() and holder.master is box:
            for w in holder.winfo_children():
                w.destroy()
        else:
            holder = self._hk_holder = tk.Frame(box, bg=CARD)
            holder.pack(fill="x")
        right = self._row(holder, "Hızlı not kısayolu", "Basınca pencere öne gelir ve notlarınız açılır;\n"
                                                         "tekrar basınca pencere arka plana döner.")
        hk = a.hotkey_setting()
        if recording:
            cap = tk.Label(right, text="Yeni tuş birleşimine basın…", bg=ACCENT_SOFT, fg=ACCENT,
                           font=(FONT, 10, "bold"), padx=12, pady=5, highlightthickness=1,
                           highlightbackground=ACCENT, highlightcolor=ACCENT, takefocus=1)
            cap.pack(side="left", padx=(0, 10))
            cap.bind("<KeyPress>", lambda e: self._hk_key(box, e))
            cap.focus_force()
            RoundButton(right, "Vazgeç", kind="ghost", pady=6, padx=12,
                        command=lambda: self._hk_done(box)).pack(side="left")
        else:
            keys = tk.Frame(right, bg=CARD)
            keys.pack(side="left", padx=(0, 10))
            for i, k in enumerate(kisayol_tusu.parts(hk)):
                if i:
                    tk.Label(keys, text="+", bg=CARD, fg=SUBTLE, font=(FONT, 10)).pack(side="left", padx=4)
                tk.Label(keys, text=k, bg=HEAD_BG, fg=TEXT, font=(FONT, 10, "bold"), padx=10, pady=3,
                         highlightthickness=1, highlightbackground=BORDER).pack(side="left")
            RoundButton(right, "Değiştir", kind="soft", pady=6, padx=14,
                        command=lambda: self._hk_record(box)).pack(side="left")
            if hk != kisayol_tusu.normalize(kisayol_tusu.DEFAULT):
                RoundButton(right, "Varsayılan", kind="ghost", pady=6, padx=10,
                            command=lambda: self._hk_save(box, dict(kisayol_tusu.DEFAULT))).pack(side="left", padx=(4, 0))
        if message is None and not recording:
            status = a.hotkey_status
            if status == "dolu":
                message, bad = ("Bu kısayol şu an çalışmıyor: başka bir program kullanıyor. "
                                "“Değiştir” ile başka bir birleşim seçin."), True
            elif status == "desteklenmiyor":
                message = "Bu özellik sadece Windows'ta çalışır."
        if recording and message is None:
            message = "Örnek: Ctrl + Alt + N.  En az bir Ctrl, Alt, Shift veya Win tuşu olmalı.  Esc: vazgeç"
        if message:
            good = message.startswith("Kısayol kaydedildi")
            tk.Label(holder, text=("✓ " if good else "") + message, bg=CARD,
                     fg=DANGER if bad else (OK_FG if good else SUBTLE), font=(FONT, 9), anchor="e",
                     justify="right", wraplength=600).pack(fill="x", pady=(0, 6))
        self.hk_var = tk.BooleanVar(value=bool(a.store.settings.get("hotkey_enabled", True)))
        self._switch(holder, "Kısayol açık", None, self.hk_var, lambda: self._hk_enable(box))

    def _hk_record(self, box):
        self.app.hotkey.stop()  # kaydederken eski kısayol araya girmesin
        self._hotkey_rows(box, recording=True)

    def _hk_done(self, box, message=None, bad=False):
        self.app.apply_hotkey()
        self._hotkey_rows(box, message=message, bad=bad)

    def _hk_key(self, box, e):
        if e.keysym == "Escape":
            self._hk_done(box)
            return "break"
        key = kisayol_tusu.key_from_keysym(e.keysym)
        if not key:  # Ctrl, Shift gibi tuşların kendisi: birleşimin tamamlanmasını bekle
            return "break"
        mods = kisayol_tusu.pressed_mods(e.state)
        if not mods:
            self._hotkey_rows(box, recording=True,
                              message="En az bir Ctrl, Alt, Shift veya Win tuşu ile birlikte basın.", bad=True)
            return "break"
        self._hk_save(box, {"mods": mods, "key": key})
        return "break"

    def _hk_save(self, box, hk):
        a = self.app
        st = a.store.settings
        old = st.get("hotkey")
        st["hotkey"] = kisayol_tusu.normalize(hk)
        st["hotkey_enabled"] = True
        if a.apply_hotkey() == "dolu":  # başka program kullanıyor: eskisine dön
            if old is None:
                st.pop("hotkey", None)
            else:
                st["hotkey"] = old
            a.apply_hotkey()
            a.store.save()
            self._hotkey_rows(box, message="%s birleşimini başka bir program kullanıyor; başka bir tane seçin."
                              % kisayol_tusu.text(hk), bad=True)
            return
        a.store.save()
        msg = ("Kısayol kaydedildi: %s" % kisayol_tusu.text(st["hotkey"])) if a.hotkey_status == "ok" else None
        self._hotkey_rows(box, message=msg)

    def _hk_enable(self, box):
        self.app.store.settings["hotkey_enabled"] = bool(self.hk_var.get())
        self.app.store.save()
        self.app.apply_hotkey()
        self._hotkey_rows(box)

    def _set_group(self):
        self.app.store.settings["group_list"] = bool(self.group_var.get())
        self.app.store.save()
        self.app.refresh_list()

    def _sec_gorunum(self, box):
        self._head(box, "Görünüm", "Programın renklerini seçin. Seçim hemen uygulanır, yeniden başlatmak gerekmez.")
        grid = tk.Frame(box, bg=CARD)
        grid.pack(anchor="w", pady=(6, 0))
        for i, name in enumerate(tema.THEMES):
            self._theme_card(grid, name).grid(row=i // 4, column=i % 4, padx=(0, 12), pady=(0, 12))
        tk.Label(box, text="Windows 11'de başlık çubuğu ve pencere kenarı da temanın rengini alır. "
                           "Masaüstündeki yapışkan notun renkleri “Yapışkan not” bölümünden ayrıca seçilir.",
                 bg=CARD, fg=SUBTLE, font=(FONT, 9), anchor="w", justify="left", wraplength=560).pack(fill="x")
        self._font_rows(box)

    def _font_rows(self, box):
        """Yazı tipi ve boyutu."""
        from . import yazi
        a = self.app
        st = a.store.settings
        tk.Frame(box, bg=LINE, height=1).pack(fill="x", pady=(14, 12))
        tk.Label(box, text="Yazı", bg=CARD, fg=TEXT, font=(FONT, 12, "bold")).pack(anchor="w")
        tk.Label(box, text="Programdaki yazıların tipi ve boyutu. Seçim hemen uygulanır.", bg=CARD, fg=MUTED,
                 font=(FONT, 9)).pack(anchor="w", pady=(2, 10))
        r1 = tk.Frame(box, bg=CARD)
        r1.pack(anchor="w")
        tk.Label(r1, text="Yazı tipi", bg=CARD, fg=MUTED, font=(FONT, 10), width=10, anchor="w").pack(side="left")
        fams = yazi.available(a.root)
        cur = yazi.family_of(st)
        if cur not in fams:
            fams.append(cur)
        labels = [yazi.label(f) for f in fams]
        self.font_var = tk.StringVar(value=yazi.label(cur))
        cb = ttk.Combobox(r1, textvariable=self.font_var, values=labels, state="readonly", width=24)
        cb.pack(side="left")
        cb.bind("<<ComboboxSelected>>", lambda e: a.set_font(family=fams[labels.index(self.font_var.get())]))
        r2 = tk.Frame(box, bg=CARD)
        r2.pack(anchor="w", pady=(10, 0))
        tk.Label(r2, text="Boyut", bg=CARD, fg=MUTED, font=(FONT, 10), width=10, anchor="w").pack(side="left")
        k = yazi.scale_of(st)
        self.size_btns = {}
        for name, val in yazi.SIZES:
            b = RoundButton(r2, "%s  %%%d" % (name, round(val * 100)), kind="secondary", pady=5, padx=10,
                            active_colors=(ACCENT, "#ffffff", ACCENT), command=lambda v=val: a.set_font(scale=v))
            b.pack(side="left", padx=(0, 6))
            b.set_active(abs(val - k) < 0.001)
            self.size_btns[name] = b
        RoundButton(r2, "Varsayılana dön", kind="ghost", size=9, pady=5,
                    command=lambda: a.set_font(family=yazi.DEFAULT_FAMILY, scale=1.0)).pack(side="left", padx=(8, 0))
        pv = tk.Frame(box, bg=HOVER, highlightthickness=1, highlightbackground=BORDER)
        pv.pack(anchor="w", fill="x", pady=(12, 0))
        tk.Label(pv, text="ÖNİZLEME", bg=HOVER, fg=SUBTLE, font=(FONT, 8, "bold")).pack(anchor="w", padx=12, pady=(8, 0))
        tk.Label(pv, text="ÖRNEK NOT BAŞLIĞI", bg=HOVER, fg=TEXT,
                 font=(FONT, 11, "bold")).pack(anchor="w", padx=12)
        tk.Label(pv, text="Bugün 14:00 · 32 dk kaldı — Örnek açıklama yazısı: ğüşıöç ĞÜŞİÖÇ "
                          "0123456789 TL", bg=HOVER, fg=MUTED, font=(FONT, 9)).pack(anchor="w", padx=12, pady=(0, 10))
        tk.Label(box, text="Notların içindeki biçimli yazılar (not alanındaki yazı tipi / boyut seçimi) olduğu gibi "
                           "kalır. Yazılar laptop ekranında da büyük ekranda da gözle aynı boyutta görünür.",
                 bg=CARD, fg=SUBTLE, font=(FONT, 9), anchor="w", justify="left", wraplength=560).pack(fill="x", pady=(8, 0))

    def _theme_card(self, parent, name):
        th = tema.THEMES[name]
        sel = name == tema.current
        w, h = 128, 150
        c = tk.Canvas(parent, width=w, height=h, bg=CARD, highlightthickness=0, cursor="hand2")
        frame = round_rect(c, 2, 2, w - 2, h - 2, 12, fill=HOVER, outline=ACCENT if sel else BORDER,
                           width=2 if sel else 1)
        x0, y0, x1, y1 = 14, 14, w - 14, 92   # küçük pencere önizlemesi
        c.create_rectangle(x0, y0, x1, y1, fill=th["BG"], outline=th["FRAME"])
        c.create_rectangle(x0 + 1, y0 + 1, x1, y0 + 20, fill=th["HEAD"], outline="")
        c.create_rectangle(x0 + 6, y0 + 6, x0 + 14, y0 + 14, fill=th["ACCENT"], outline="")
        c.create_rectangle(x1 - 26, y0 + 6, x1 - 6, y0 + 14, fill=th["ACCENT"], outline="")
        for k, stripe in enumerate(("#e03131", "#339af0", "#868e96")):
            yy = y0 + 27 + k * 20
            c.create_rectangle(x0 + 6, yy, x1 - 6, yy + 15, fill=th["CARD"], outline="")
            c.create_rectangle(x0 + 6, yy, x0 + 8, yy + 15, fill=stripe, outline="")
            c.create_line(x0 + 14, yy + 7, x0 + 52, yy + 7, fill=th["TEXT"], width=2)
        c.create_text(w / 2, 112, text=name, fill=TEXT, font=(FONT, 9, "bold"))
        note = "✓ Seçili" if sel else ("Varsayılan" if name == tema.DEFAULT else "")
        if note:
            c.create_text(w / 2, 132, text=note, fill=ACCENT if sel else SUBTLE, font=(FONT, 8, "bold"))
        if not sel:
            c.bind("<Enter>", lambda e: c.itemconfigure(frame, outline=ACCENT))
            c.bind("<Leave>", lambda e: c.itemconfigure(frame, outline=BORDER))
            c.bind("<Button-1>", lambda e, n=name: self.app.set_theme(n))
        return c

    def _sec_yapiskan(self, box):
        a = self.app
        st = a.store.settings
        self._head(box, "Yapışkan not", "Masaüstünde duran küçük not penceresi. Kenarından ve köşesinden "
                                        "tutup boyutunu değiştirebilirsiniz.")
        self._switch(box, "Masaüstünde yapışkan not göster", None, a.sticky_var,
                     lambda: a.set_sticky(a.sticky_var.get()), first=True)
        self._switch(box, "Açılışta yapışkan notu da aç", "Program her açıldığında yapışkan not da gelir.",
                     a.sticky_startup_var, lambda: a.set_sticky_on_startup(a.sticky_startup_var.get()))
        self.only_var = tk.BooleanVar(value=bool(st.get("sticky_only_remind", True)))
        self._switch(box, "Sadece hatırlatmalı notları göster",
                     "Kapatılırsa hatırlatması olmayan notlar da yapışkan notta görünür.",
                     self.only_var, lambda: self._setting("sticky_only_remind", self.only_var.get()))
        # renk
        right = self._row(box, "Renk", "Yapışkan notun rengi.")
        from .sticky import THEMES
        cur = st.get("sticky_theme", "Sarı")
        for name, (bg, head, fg) in THEMES.items():
            c = tk.Canvas(right, width=30, height=30, bg=CARD, highlightthickness=0, cursor="hand2")
            c.pack(side="left", padx=2)
            if name == cur:
                round_rect(c, 1, 1, 29, 29, 8, fill="", outline=ACCENT, width=2)
            round_rect(c, 5, 5, 25, 25, 6, fill=bg, outline=head, width=2)
            c.bind("<Button-1>", lambda e, n=name: (self._setting("sticky_theme", n), self.refresh()))
            _tip_name(c, name)
        from .sticky import FONT_DEF, FONT_MAX, FONT_MIN, clamp_font
        size = clamp_font(st.get("sticky_font", FONT_DEF))
        right = self._row(box, "Yazı boyutu", "Yapışkan nottaki yazıların büyüklüğü (varsayılan %d)." % FONT_DEF)

        def set_size(v):
            self._setting("sticky_font", clamp_font(v))
            self.refresh()
        RoundButton(right, "A−", kind="secondary", pady=5, padx=10,
                    command=lambda: set_size(size - 1)).pack(side="left")
        tk.Label(right, text=str(size), bg=CARD, fg=TEXT, font=(FONT, 11, "bold"), width=3).pack(side="left")
        RoundButton(right, "A+", kind="secondary", pady=5, padx=10,
                    command=lambda: set_size(size + 1)).pack(side="left")
        if size != FONT_DEF:
            RoundButton(right, "Varsayılan", kind="ghost", pady=5, padx=10,
                        command=lambda: set_size(FONT_DEF)).pack(side="left", padx=(6, 0))
        tk.Label(right, text="%d – %d" % (FONT_MIN, FONT_MAX), bg=CARD, fg=SUBTLE,
                 font=(FONT, 8)).pack(side="left", padx=(8, 0))
        right = self._row(box, "Konum ve boyut", "Yapışkan not ekranda kaybolduysa veya boyutu bozulduysa.")
        RoundButton(right, "Boyutu sıfırla", kind="secondary", pady=6, padx=12,
                    command=self._reset_size).pack(side="left", padx=(0, 6))
        RoundButton(right, "Ekrana getir", kind="soft", pady=6, padx=12, command=a.reset_sticky).pack(side="left")

    def _reset_size(self):
        sticky = getattr(self.app, "sticky", None)
        if sticky:
            sticky.reset_size()
        else:
            for k in ("sticky_width", "sticky_height"):
                self.app.store.settings.pop(k, None)
            self.app.store.save()
        self.app.flash_status("Yapışkan notun boyutu sıfırlandı.")

    def _sec_ozet(self, box):
        a = self.app
        self._head(box, "Günün özeti", "Gün içinde yapılacakları ve yaklaşan hatırlatmaları gösteren pencere.")
        self._switch(box, "Her gün günün özetini göster", "Günün ilk açılışında özet penceresi gelir.",
                     a.summary_var, a.toggle_summary_daily, first=True)
        self._button(box, "Günün özeti", "Özeti şimdi açar.", "Şimdi göster", a.show_summary, kind="soft")

    def _sec_mali(self, box):
        a = self.app
        self._head(box, "Mali takvim ve resmi tatiller",
                   "Beyanname ve ödeme son günleri (GİB, SGK) ile resmi tatil ve bayramlar.")
        self._button(box, "Mali takvim", "Hangi beyanname ve ödemelerin hatırlatılacağını seçin.",
                     "Mali takvimi aç…", a.open_mali, kind="soft", first=True)
        self._switch(box, "Mali takvim notlarını listede göster",
                     "Kapalıyken bu notlar sadece hatırlatma zamanı gelince görünür.",
                     a.mali_list_var, lambda: a.set_mali_in_list(a.mali_list_var.get()))
        self._switch(box, "Resmi tatilleri takvimde göster", None, a.holidays_var,
                     lambda: a.set_show_holidays(a.holidays_var.get()))

    def _sec_veriler(self, box):
        a = self.app
        self._head(box, "Veriler", "Notlarınız sadece bu bilgisayarda saklanır; hiçbir yere gönderilmez.")
        right = self._row(box, "Not dosyası", a.store.path, first=True)
        RoundButton(right, "Klasörü aç", kind="soft", pady=6, padx=14, command=a.open_data_dir).pack()
        self._button(box, "Excel'e aktar", "Notlarınızı Excel dosyası olarak kaydeder.", "Excel'e aktar…",
                     a.export_excel)

    def _sec_hakkinda(self, box):
        from .app import APP_NAME, APP_VERSION, CREDIT
        self._head(box, "Hakkında", "")
        top = tk.Frame(box, bg=CARD)
        top.pack(fill="x", pady=(4, 14))
        logo = tk.Canvas(top, width=56, height=56, bg=CARD, highlightthickness=0)
        logo.pack(side="left", padx=(0, 14))
        round_rect(logo, 1, 1, 55, 55, 14, fill=ACCENT, outline="")
        for y in (18, 28, 38):
            logo.create_line(16, y, 40 if y < 38 else 30, y, fill="white", width=4, capstyle="round")
        t = tk.Frame(top, bg=CARD)
        t.pack(side="left")
        tk.Label(t, text=APP_NAME, bg=CARD, fg=TEXT, font=(FONT, 13, "bold"), anchor="w").pack(fill="x")
        tk.Label(t, text="Sürüm " + APP_VERSION, bg=CARD, fg=MUTED, font=(FONT, 9), anchor="w").pack(fill="x")
        tk.Frame(box, bg=BORDER, height=1).pack(fill="x")
        tk.Label(box, text=CREDIT, bg=CARD, fg=TEXT, font=(FONT, 10), anchor="w").pack(fill="x", pady=(12, 4))
        info = tk.Label(box, text="Hatırlatmalar, mali takvim ve resmi tatiller bu bilgisayarda, internet "
                                  "bağlantısı olmadan çalışır.", bg=CARD, fg=MUTED, font=(FONT, 9), anchor="w",
                        justify="left", wraplength=560)
        info.pack(fill="x")
        _fit_wrap(info)
        self._contact(box)
        self._copyright(box)

    def _contact(self, box):
        """Geliştirici ile iletişim: e-posta adresi, 'E-posta yaz' ve 'Kopyala'."""
        from .app import CONTACT_EMAIL, open_mail
        bg = ACCENT_SOFT
        card = tk.Frame(box, bg=bg, highlightthickness=1, highlightbackground=BORDER)
        card.pack(fill="x", pady=(22, 0))
        inner = tk.Frame(card, bg=bg)
        inner.pack(fill="x", padx=18, pady=14)
        tk.Label(inner, text="✉  Geliştirici ile iletişim", bg=bg, fg=TEXT, font=(FONT, 11, "bold"),
                 anchor="w").pack(fill="x")
        desc = tk.Label(inner, text="Öneri, istek ya da karşılaştığınız bir sorun için e-posta gönderebilirsiniz.",
                 bg=bg, fg=MUTED, font=(FONT, 9), anchor="w", justify="left", wraplength=600)
        desc.pack(fill="x", pady=(3, 10))
        _fit_wrap(desc)
        row = tk.Frame(inner, bg=bg)
        row.pack(fill="x")
        self.mail_label = tk.Label(row, text=CONTACT_EMAIL, bg=bg, fg=ACCENT, font=(FONT, 11, "bold"), cursor="hand2")
        self.mail_label.pack(side="left")
        self.mail_label.bind("<Button-1>", lambda e: open_mail())

        def copy():
            self.clipboard_clear()
            self.clipboard_append(CONTACT_EMAIL)
            self.copy_btn.set_text("✓ Kopyalandı")
            self.after(1800, lambda: self.copy_btn.winfo_exists() and self.copy_btn.set_text("Kopyala"))
        self.copy_btn = RoundButton(row, "Kopyala", kind="soft", pady=6, padx=14, command=copy)
        self.copy_btn.pack(side="right")
        self.mail_btn = RoundButton(row, "✉ E-posta yaz", kind="primary", pady=6, padx=14, command=open_mail)
        self.mail_btn.pack(side="right", padx=(0, 8))
        tk.Label(inner, text="\"E-posta yaz\" Outlook'ta yeni ileti açar; konu ve sürüm bilgisi hazır gelir.",
                 bg=bg, fg=MUTED, font=(FONT, 8), anchor="w").pack(fill="x", pady=(8, 0))

    def _copyright(self, box):
        """Telif kutusu: yeşil kısımda izin verilenler, kırmızı kısımda yasaklar."""
        from . import widgets
        from .app import COPYRIGHT, LICENSE_DENY, LICENSE_FREE
        dark = widgets.DARK
        card = tk.Frame(box, bg=CARD, highlightthickness=1, highlightbackground=BORDER)
        card.pack(fill="x", pady=(16, 0))
        inner = tk.Frame(card, bg=CARD)
        inner.pack(fill="x", padx=18, pady=14)
        tk.Label(inner, text="©  " + COPYRIGHT, bg=CARD, fg=TEXT, font=(FONT, 10, "bold"), anchor="w").pack(fill="x")

        def part(bg, border, fg, icon, title, text):
            f = tk.Frame(inner, bg=bg, highlightthickness=1, highlightbackground=border)
            f.pack(fill="x", pady=(10, 0))
            i = tk.Frame(f, bg=bg)
            i.pack(fill="x", padx=14, pady=10)
            tk.Label(i, text=icon + "  " + title, bg=bg, fg=fg, font=(FONT, 10, "bold"), anchor="w").pack(fill="x")
            lb = tk.Label(i, text=text, bg=bg, fg=fg, font=(FONT, 9), anchor="w", justify="left", wraplength=620)
            lb.pack(fill="x", pady=(3, 0))
            _fit_wrap(lb)
            return lb
        self.license_free = part("#1c3324" if dark else "#ebfbee", "#2f5a3a" if dark else "#b2f2bb", OK_FG,
                                 "✓", *LICENSE_FREE)
        self.license_deny = part(DANGER_SOFT, "#6b2b33" if dark else "#ffc9c9", DANGER, "✕", *LICENSE_DENY)
        self.copyright_label = self.license_deny


def _fit_wrap(label):
    """Yazı kutunun bütün genişliğini kullansın: satırlar kutu genişliğine göre kırılır."""
    def fit(e):
        w = max(200, e.width - 4)
        if abs(int(str(label.cget("wraplength")).rstrip("p") or 0) - w) > 2:
            label.configure(wraplength=w)
    label.bind("<Configure>", fit, add="+")


def _tip_name(widget, text):
    """Renk kutusunun üzerine gelince adını gösterir."""
    tip = {}

    def enter(e):
        w = tk.Toplevel(widget)
        w.overrideredirect(True)
        tk.Label(w, text=text, bg=TIP_BG, fg="#ffffff", font=(FONT, 8), padx=6, pady=2).pack()
        w.geometry("+%d+%d" % (e.x_root + 8, e.y_root + 14))
        tip["w"] = w

    def leave(e):
        w = tip.pop("w", None)
        if w:
            w.destroy()
    widget.bind("<Enter>", enter, add="+")
    widget.bind("<Leave>", leave, add="+")
