"""Masaüstü yapışkan notu: en yakın 3 hatırlatmayı gösteren küçük, saydamlaştırılabilir pencere."""

import tkinter as tk
from datetime import datetime
from tkinter import font as tkfont
from tkinter import ttk

from . import core
from .widgets import CARD, FONT, MUTED, TEXT, RoundButton, mix

# ad: (arka plan, başlık şeridi, yazı)
THEMES = {
    "Sarı": ("#fff6bf", "#f7e98e", "#4d3f00"),
    "Mavi": ("#e8f0ff", "#cddcff", "#1d3a7a"),
    "Yeşil": ("#e7f7eb", "#c9ecd2", "#1e5a2d"),
    "Pembe": ("#ffe9f1", "#ffcfe0", "#7a1d45"),
    "Beyaz": ("#ffffff", "#eceff3", "#1f2328"),
    "Koyu": ("#2a2e35", "#383d46", "#eef0f3"),
}
ALPHA_MIN, ALPHA_MAX = 5, 100
WIDTH = 300
COUNT = 3                 # varsayılan gösterilecek not sayısı
COUNT_MIN, COUNT_MAX = 1, 50


def clamp_alpha(v):
    """Görünürlüğü %5 - %100 arasına sınırlar; hatalı değerde %92."""
    try:
        v = int(round(float(v)))
    except (TypeError, ValueError):
        return 92
    return max(ALPHA_MIN, min(ALPHA_MAX, v))


def clamp_count(v):
    try:
        v = int(v)
    except (TypeError, ValueError):
        return COUNT
    return max(COUNT_MIN, min(COUNT_MAX, v))


def upcoming(notes, count=COUNT, only_timed=False):
    """Önce hatırlatması olanlar (en yakın önce), sonra hatırlatması olmayan notlar (en son düzenlenen önce).
    only_timed=True: sadece hatırlatması bekleyen notlar."""
    timed = sorted((n for n in notes if n.get("next_at") and not n.get("done")), key=lambda n: n["next_at"])
    if only_timed:
        return timed[:count]
    plain = sorted((n for n in notes if not n.get("next_at") and not n.get("done")),
                   key=lambda n: n.get("updated") or "", reverse=True)
    return (timed + plain)[:count]


def elide(fnt, text, width):
    if fnt.measure(text) <= width:
        return text
    while text and fnt.measure(text + "…") > width:
        text = text[:-1]
    return text + "…"


class StickyNote(tk.Toplevel):
    def __init__(self, app, framed=False):
        super().__init__(app.root)
        self.withdraw()  # hazırlanırken gizli; ayarlar bitince gösterilir (Windows'ta daha güvenli)
        self.app = app
        self.settings = app.store.settings
        # framed=True: küçük başlık çubuklu normal pencere (çerçevesiz pencere görünmezse yedek yöntem)
        self.framed = framed or bool(self.settings.get("sticky_framed"))
        if self.framed:
            self.title("Notlarım")
            self.resizable(False, False)
            try:
                self.attributes("-toolwindow", True)
            except tk.TclError:
                pass
            self.protocol("WM_DELETE_WINDOW", lambda: self.app.set_sticky(False))
        else:
            self.overrideredirect(True)
        self.title_font = tkfont.Font(family=FONT, size=10, weight="bold")
        self.small_font = tkfont.Font(family=FONT, size=9)
        self._drag = None
        self.menu = None
        # Windows ekran ölçeği (%125, %150...) yazıları büyütür; genişlik de aynı oranda büyüsün
        try:
            self.scale = max(1.0, self.winfo_fpixels("1i") / 96.0)
        except tk.TclError:
            self.scale = 1.0
        self.width = int(WIDTH * self.scale)
        self.apply_window_options()
        self.pos = list(self.settings.get("sticky_pos") or self.default_pos())
        self.refresh()  # boyutu hesaplar ve notu ekranın görünür alanına sığdırır
        self.after(50, self.bring_to_front)
        self.after(1500, self._verify)

    def _verify(self):
        """Gerçekten ekranda mı? Değilse başlık çubuklu pencereyle yeniden aç ve durumu kayda yaz."""
        try:
            info = "konum=%d,%d boyut=%dx%d gorunur=%s cizili=%s saydamlik=%s cerceveli=%s" % (
                self.winfo_x(), self.winfo_y(), self.winfo_width(), self.winfo_height(),
                bool(self.winfo_viewable()), bool(self.winfo_ismapped()),
                self.settings.get("sticky_alpha", 92), self.framed)
        except tk.TclError:
            return
        if self.winfo_viewable() and self.winfo_width() > 10:
            return
        self.app.log("Yapışkan not görünmüyor: " + info)
        if not self.framed:
            self.settings["sticky_framed"] = True
            self.app.store.save()
            self.app.log("Yapışkan not başlık çubuklu pencere olarak yeniden açılıyor.")
            self.app.after_idle_recreate_sticky()

    # ---------------------------------------------------------- ayarlar
    def default_pos(self):
        left, top, right, bottom = self.work_area(self.winfo_screenwidth() // 2, 10)
        return right - int(WIDTH * getattr(self, "scale", 1.0)) - 16, top + 16

    def work_area(self, x, y):
        """Noktanın bulunduğu monitörün görünür alanı (görev çubuğu hariç): sol, üst, sağ, alt."""
        try:
            import ctypes
            from ctypes import wintypes

            class MONITORINFO(ctypes.Structure):
                _fields_ = [("cbSize", wintypes.DWORD), ("rcMonitor", wintypes.RECT),
                            ("rcWork", wintypes.RECT), ("dwFlags", wintypes.DWORD)]
            user32 = ctypes.windll.user32
            user32.MonitorFromPoint.restype = wintypes.HANDLE
            user32.MonitorFromPoint.argtypes = [wintypes.POINT, wintypes.DWORD]
            mon = user32.MonitorFromPoint(wintypes.POINT(int(x), int(y)), 2)  # en yakın monitör
            mi = MONITORINFO()
            mi.cbSize = ctypes.sizeof(MONITORINFO)
            if mon and user32.GetMonitorInfoW(mon, ctypes.byref(mi)):
                r = mi.rcWork
                return r.left, r.top, r.right, r.bottom
        except Exception:
            pass
        return 0, 0, self.winfo_screenwidth(), self.winfo_screenheight() - 40

    def fit_on_screen(self):
        """Notu tamamen ekranın görünür alanına sığdırır; tutma çubuğu hep görünür kalır."""
        w, h = self.width, max(40, self.winfo_reqheight())
        x, y = self.pos
        left, top, right, bottom = self.work_area(x + w // 2, y + 10)
        x = max(left + 4, min(x, right - w - 4))
        y = max(top + 4, min(y, bottom - h - 4))
        self.pos = [x, y]
        self.geometry("%dx%d+%d+%d" % (w, h, x, y))
        if self.settings.get("sticky_pos") != self.pos:
            self.settings["sticky_pos"] = list(self.pos)

    def bring_to_front(self):
        """Açılınca diğer pencerelerin arkasında kalmasın."""
        if self.state() != "normal":
            self.deiconify()
        self.lift()
        self.attributes("-topmost", True)
        self.after(600, self.apply_window_options)

    def theme(self):
        return THEMES.get(self.settings.get("sticky_theme"), THEMES["Sarı"])

    def apply_window_options(self):
        try:
            self.attributes("-alpha", clamp_alpha(self.settings.get("sticky_alpha", 92)) / 100.0)
        except tk.TclError:
            pass
        self.attributes("-topmost", bool(self.settings.get("sticky_topmost", True)))

    def set_option(self, key, value):
        self.settings[key] = value
        self.app.store.save()
        self.apply_window_options()
        self.refresh()

    # ------------------------------------------------------------ çizim
    def refresh(self):
        bg, head_bg, fg = self.theme()
        muted = mix(fg, bg, 0.45)
        for w in self.winfo_children():
            if not isinstance(w, (tk.Menu, tk.Toplevel)):  # açık ayar pencereleri kapanmasın
                w.destroy()
        self.configure(bg=mix(head_bg, fg, 0.15))
        box = tk.Frame(self, bg=bg)
        box.pack(fill="both", expand=True, padx=1, pady=1)

        head = tk.Frame(box, bg=head_bg, cursor="fleur")
        head.pack(fill="x")
        tl = tk.Label(head, text="Notlarım", bg=head_bg, fg=fg, font=(FONT, 9, "bold"),
                      padx=12, pady=6, cursor="fleur")
        tl.pack(side="left")
        close = tk.Label(head, text="✕", bg=head_bg, fg=muted, font=(FONT, 10), padx=10, cursor="hand2")
        close.pack(side="right")
        close.bind("<Button-1>", lambda e: self.app.set_sticky(False))
        gear = tk.Label(head, text="⋯", bg=head_bg, fg=muted, font=(FONT, 12, "bold"), padx=6, cursor="hand2")
        gear.pack(side="right")
        gear.bind("<Button-1>", self.open_menu)
        for w in (box, head, tl):
            self._draggable(w)

        body = tk.Frame(box, bg=bg)
        body.pack(fill="both", expand=True, padx=12, pady=(8, 4))
        self._draggable(body)
        st = self.app.store.settings
        only = bool(self.settings.get("sticky_only_remind", True))
        notes = upcoming([n for n in self.app.store.notes if not core.hidden_in_list(n, st)],
                         clamp_count(self.settings.get("sticky_count", COUNT)), only_timed=only)
        now = datetime.now()
        if not notes:
            tk.Label(body, text="Hatırlatmalı not yok" if only else "Not yok", bg=bg, fg=muted, font=self.small_font,
                     pady=18).pack(fill="x")
        for i, n in enumerate(notes):
            if i:
                tk.Frame(body, bg=mix(head_bg, bg, 0.3), height=1).pack(fill="x", pady=2)
            self._row(body, n, now, bg, fg, muted)

        foot = tk.Frame(box, bg=bg)
        foot.pack(fill="x", padx=12, pady=(0, 8))
        self._draggable(foot)
        more = len([n for n in self.app.store.notes if not n.get("done")]) - len(notes)
        link = tk.Label(foot, text="Tümünü aç" + ("  (+%d)" % more if more > 0 else ""), bg=bg, fg=muted,
                        font=(FONT, 8, "underline"), cursor="hand2")
        link.pack(side="right")
        link.bind("<Button-1>", lambda e: self.app.show())
        self.update_idletasks()
        self.fit_on_screen()

    def _row(self, parent, n, now, bg, fg, muted):
        color = core.PRIORITY_COLOR.get(n.get("priority"), "#1c7ed6")
        row = tk.Frame(parent, bg=bg, cursor="hand2")
        row.pack(fill="x", pady=3)

        chk = tk.Canvas(row, width=20, height=20, bg=bg, highlightthickness=0, cursor="hand2")
        chk.pack(side="left", padx=(0, 8), anchor="n", pady=2)
        chk.create_oval(2, 2, 18, 18, outline=color, width=1.8)
        chk.bind("<Enter>", lambda e: chk.create_text(10, 10, text="✓", fill=color, font=(FONT, 9, "bold"), tags="t"))
        chk.bind("<Leave>", lambda e: chk.delete("t"))
        chk.bind("<Button-1>", lambda e, i=n["id"]: self.app.toggle_from_list(i))

        txt = tk.Frame(row, bg=bg)
        txt.pack(side="left", fill="x", expand=True)
        title = elide(self.title_font, n.get("title") or "(Başlıksız)", self.width - int(70 * self.scale))
        t = tk.Label(txt, text=title, bg=bg, fg=fg, font=self.title_font, anchor="w")
        t.pack(fill="x")
        sl = tk.Frame(txt, bg=bg)
        sl.pack(fill="x")
        nxt = core.from_iso(n.get("next_at"))
        if nxt:
            sub = core.fmt_friendly(nxt, now) + ("  ↻" if core.is_repeating(n) else "")
        else:
            first = [x.strip() for x in (n.get("body") or "").splitlines() if x.strip()]
            sub = elide(self.small_font, first[0], self.width - int(70 * self.scale)) if first else "Hatırlatma yok"
        s = tk.Label(sl, text=sub, bg=bg, fg=muted, font=self.small_font, anchor="w")
        s.pack(side="left")
        if nxt:
            text, level = core.remaining(nxt, now)
            color = core.REMAIN_COLORS[level]
            tk.Label(sl, text=text, bg=mix(color, bg, 0.85), fg=color, font=(FONT, 8, "bold"),
                     padx=5).pack(side="left", padx=(6, 0))
        for w in (row, txt, t, sl, s):  # tıklayınca notu göster (düzenleme açılmaz), basılı tutup çekince notu taşı
            self._draggable(w, click=lambda i=n["id"]: self.app.view_note_by_id(i))

    # ------------------------------------------------------------- menü
    def open_menu(self, event):
        m = tk.Menu(self, tearoff=0)
        m.add_command(label="Gösterilecek not sayısı (şu an %d)…" % clamp_count(self.settings.get("sticky_count", COUNT)),
                      command=self.open_count_dialog)
        m.add_command(label="Saydamlık ayarla (şu an %%%d)…" % clamp_alpha(self.settings.get("sticky_alpha", 92)),
                      command=self.open_alpha_dialog)
        col = tk.Menu(m, tearoff=0)
        for name in THEMES:
            col.add_command(label=("● " if name == self.settings.get("sticky_theme", "Sarı") else "   ") + name,
                            command=lambda n=name: self.set_option("sticky_theme", n))
        m.add_cascade(label="Renk", menu=col)
        only = tk.BooleanVar(value=bool(self.settings.get("sticky_only_remind", True)))
        m.add_checkbutton(label="Sadece hatırlatmalı notları göster", variable=only,
                          command=lambda: self.set_option("sticky_only_remind", only.get()))
        top = tk.BooleanVar(value=bool(self.settings.get("sticky_topmost", True)))
        m.add_checkbutton(label="Her zaman üstte", variable=top,
                          command=lambda: self.set_option("sticky_topmost", top.get()))
        startup = tk.BooleanVar(value=bool(self.settings.get("sticky_on_startup")))
        m.add_checkbutton(label="Bilgisayar açılınca otomatik aç", variable=startup,
                          command=lambda: self.app.set_sticky_on_startup(startup.get()))
        m.add_separator()
        m.add_command(label="Yapışkan notu kapat", command=lambda: self.app.set_sticky(False))
        self.menu = (m, col, top, startup)  # referanslar kaybolmasın
        m.tk_popup(event.x_root, event.y_root)

    def open_count_dialog(self):
        """Yapışkan notta kaç hatırlatma gösterileceği (1 - 50); değiştikçe anında güncellenir."""
        if getattr(self, "_count_win", None) and self._count_win.winfo_exists():
            self._count_win.lift()
            return
        win = tk.Toplevel(self)
        self._count_win = win
        win.title("Not sayısı")
        win.configure(bg=CARD)
        win.resizable(False, False)
        win.attributes("-topmost", True)
        start = clamp_count(self.settings.get("sticky_count", COUNT))
        txt = tk.StringVar(value=str(start))

        box = tk.Frame(win, bg=CARD)
        box.pack(padx=20, pady=16)
        tk.Label(box, text="Yapışkan notta kaç not görünsün?", bg=CARD, fg=TEXT,
                 font=(FONT, 11, "bold")).pack(anchor="w")
        tk.Label(box, text="En yakın hatırlatmalardan başlayarak gösterilir (%d - %d)." % (COUNT_MIN, COUNT_MAX),
                 bg=CARD, fg=MUTED, font=(FONT, 9)).pack(anchor="w", pady=(2, 12))
        row = tk.Frame(box, bg=CARD)
        row.pack(anchor="w")
        spin = ttk.Spinbox(row, from_=COUNT_MIN, to=COUNT_MAX, increment=1, width=6, textvariable=txt)
        spin.pack(side="left")
        tk.Label(row, text="not", bg=CARD, fg=MUTED, font=(FONT, 10)).pack(side="left", padx=8)

        def preview(*_):
            t = txt.get().strip()
            if t.isdigit():
                self.settings["sticky_count"] = clamp_count(t)
                self.refresh()
        txt.trace_add("write", preview)
        spin.bind("<FocusOut>", lambda e: txt.set(str(clamp_count(txt.get()))))

        def done():
            txt.set(str(clamp_count(txt.get())))
            self.settings["sticky_count"] = clamp_count(txt.get())
            self.app.store.save()
            self.refresh()
            win.destroy()

        def cancel():
            self.settings["sticky_count"] = start
            self.refresh()
            win.destroy()

        spin.bind("<Return>", lambda e: done())
        bt = tk.Frame(box, bg=CARD)
        bt.pack(fill="x", pady=(16, 0))
        RoundButton(bt, "Kaydet", kind="primary", bold=True, padx=18, pady=6, command=done).pack(side="right")
        RoundButton(bt, "Vazgeç", kind="ghost", pady=6, command=cancel).pack(side="right", padx=6)
        win.protocol("WM_DELETE_WINDOW", done)
        win.update_idletasks()
        x = min(self.winfo_x(), win.winfo_screenwidth() - win.winfo_reqwidth() - 10)
        y = self.winfo_y() + self.winfo_height() + 8
        if y + win.winfo_reqheight() > win.winfo_screenheight() - 40:
            y = max(10, self.winfo_y() - win.winfo_reqheight() - 40)
        win.geometry("+%d+%d" % (max(0, x), y))
        spin.focus_set()
        spin.selection_range(0, "end")

    def open_alpha_dialog(self):
        """%5 - %100 arası görünürlük; kaydırdıkça not anında değişir."""
        if getattr(self, "_alpha_win", None) and self._alpha_win.winfo_exists():
            self._alpha_win.lift()
            return
        win = tk.Toplevel(self)
        self._alpha_win = win
        win.title("Saydamlık")
        win.configure(bg=CARD)
        win.resizable(False, False)
        win.attributes("-topmost", True)
        start = clamp_alpha(self.settings.get("sticky_alpha", 92))
        val = tk.IntVar(value=start)
        txt = tk.StringVar(value=str(start))

        box = tk.Frame(win, bg=CARD)
        box.pack(padx=20, pady=16)
        tk.Label(box, text="Yapışkan notun görünürlüğü", bg=CARD, fg=TEXT, font=(FONT, 11, "bold")).pack(anchor="w")
        tk.Label(box, text="%100 = saydam değil   ·   %5 = neredeyse görünmez", bg=CARD, fg=MUTED,
                 font=(FONT, 9)).pack(anchor="w", pady=(2, 12))
        row = tk.Frame(box, bg=CARD)
        row.pack(fill="x")
        scale = ttk.Scale(row, from_=ALPHA_MIN, to=ALPHA_MAX, orient="horizontal", length=240)
        scale.set(start)
        scale.pack(side="left")
        tk.Label(row, text="%", bg=CARD, fg=MUTED, font=(FONT, 10)).pack(side="left", padx=(12, 2))
        spin = ttk.Spinbox(row, from_=ALPHA_MIN, to=ALPHA_MAX, increment=1, width=5, textvariable=txt)
        spin.pack(side="left")

        busy = [False]

        def apply(v):
            v = clamp_alpha(v)
            if busy[0]:
                return
            busy[0] = True
            val.set(v)
            if txt.get() != str(v):
                txt.set(str(v))
            if int(round(float(scale.get()))) != v:
                scale.set(v)
            try:
                self.attributes("-alpha", v / 100.0)
            except tk.TclError:
                pass
            busy[0] = False

        scale.configure(command=lambda s: apply(s))

        def from_text(*_):
            t = txt.get().strip().replace("%", "")
            if t.isdigit():
                apply(t)
        txt.trace_add("write", from_text)
        spin.bind("<FocusOut>", lambda e: txt.set(str(val.get())))
        spin.bind("<Return>", lambda e: done())

        def done():
            self.settings["sticky_alpha"] = val.get()
            self.app.store.save()
            win.destroy()

        def cancel():
            apply(start)
            win.destroy()

        bt = tk.Frame(box, bg=CARD)
        bt.pack(fill="x", pady=(16, 0))
        RoundButton(bt, "Kaydet", kind="primary", bold=True, padx=18, pady=6, command=done).pack(side="right")
        RoundButton(bt, "Vazgeç", kind="ghost", pady=6, command=cancel).pack(side="right", padx=6)
        win.protocol("WM_DELETE_WINDOW", done)
        win.update_idletasks()
        x = min(self.winfo_x(), win.winfo_screenwidth() - win.winfo_reqwidth() - 10)
        y = self.winfo_y() + self.winfo_height() + 8
        if y + win.winfo_reqheight() > win.winfo_screenheight() - 40:
            y = max(10, self.winfo_y() - win.winfo_reqheight() - 40)
        win.geometry("+%d+%d" % (max(0, x), y))
        spin.focus_set()

    # --------------------------------------------------------- sürükleme
    def _draggable(self, widget, click=None):
        """Notun her yerinden sürüklenebilsin; kısa tıklama ise `click`i çalıştırır."""
        widget.bind("<ButtonPress-1>", self._start_drag)
        widget.bind("<B1-Motion>", self._drag_move)
        widget.bind("<ButtonRelease-1>", lambda e: self._end_drag(e, click))

    def _start_drag(self, e):
        self._drag = (e.x_root - self.winfo_x(), e.y_root - self.winfo_y(), e.x_root, e.y_root)
        self._moved = False

    def _drag_move(self, e):
        if not self._drag:
            return
        if not self._moved and abs(e.x_root - self._drag[2]) + abs(e.y_root - self._drag[3]) < 5:
            return  # küçük titremeler tıklama sayılır
        self._moved = True
        self.pos = [e.x_root - self._drag[0], e.y_root - self._drag[1]]
        self.geometry("+%d+%d" % tuple(self.pos))

    def _end_drag(self, e, click=None):
        if not self._drag:
            return
        self._drag = None
        if self._moved:
            self.fit_on_screen()  # self.pos sürüklerken güncellendi  # ekran dışına bırakılırsa içeri al
            self.app.store.save()
        elif click:
            click()
