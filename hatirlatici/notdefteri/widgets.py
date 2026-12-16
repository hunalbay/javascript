"""Modern görünüm için tema renkleri ve özel arayüz parçaları (sadece tkinter)."""

import sys
import tkinter as tk
from tkinter import font as tkfont
from tkinter import ttk

IS_WIN = sys.platform.startswith("win")
FONT = "Segoe UI" if IS_WIN else "DejaVu Sans"

# Renkler (tema.apply() seçilen temanın renklerini buraya yazar; bunlar Beyaz temanın renkleri)
DARK = False
BG = "#f4f5f7"
CARD = "#ffffff"
BORDER = "#e3e6ea"
TEXT = "#1f2328"
MUTED = "#6b7280"
SUBTLE = "#9aa1ab"
ACCENT = "#3b5bdb"
ACCENT_HOVER = "#2f4ac0"
ACCENT_SOFT = "#edf1ff"
SELECTED = "#e2e8ff"   # listede seçili / düzenlenen not
HOVER = "#f6f7f9"
DANGER = "#e03131"
HEAD = "#ffffff"       # üst bölüm
FIELD = "#fafbfc"      # yazı alanları
LINE = "#eef0f2"       # ince ayırıcı çizgi
GHOST_HOVER = "#eceef1"
DANGER_SOFT = "#fff0f0"
BAD_FIELD = "#fff5f5"
OFF = "#cfd4da"
OFF_ACTIVE = "#b5bcc4"
CIRCLE = "#b8bec6"
OTHER_MONTH = "#f7f8fa"
HOLIDAY_BG = "#fff0f0"
HALF_BG = "#fff7ef"
HOLIDAY_FG = "#c92a2a"
WARN_BG = "#fff8e6"
WARN_BORDER = "#f5d58a"
WARN_FG = "#7a5a00"
TABLE_LINE = "#c9ced6"
HEAD_BG = "#eef1f6"
TOTAL_BG = "#fff8e6"
MAIL_BG = "#eef3ff"
MAIL_BORDER = "#c9d6fb"
MAIL_HOVER = "#e1e9ff"
TIP_BG = "#2b2f36"
OK_FG = "#2b8a3e"


def mix(color, other="#ffffff", t=0.85):
    """İki rengi karıştırır (t=1 -> tamamen 'other')."""
    a = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(other[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def tone(color):
    """Renkli yazılar (öncelik, kalan süre) koyu zeminde de okunsun diye biraz açılır."""
    return mix(color, "#ffffff", 0.3) if DARK else color


def setup_style(root):
    root.configure(bg=BG)
    style = ttk.Style(root)
    style.theme_use("clam")
    style.configure(".", font=(FONT, 10), background=BG, foreground=TEXT)
    for name in ("TEntry", "TCombobox", "TSpinbox"):
        style.configure(name, fieldbackground=CARD, background=CARD, bordercolor=BORDER,
                        lightcolor=CARD, darkcolor=CARD, padding=(8, 5), arrowcolor=MUTED,
                        insertcolor=TEXT)
        style.map(name, bordercolor=[("focus", ACCENT)], lightcolor=[("focus", ACCENT)],
                  darkcolor=[("focus", ACCENT)])
    style.map("TCombobox", fieldbackground=[("readonly", CARD)], selectbackground=[("readonly", CARD)],
              selectforeground=[("readonly", TEXT)])
    style.configure("Vertical.TScrollbar", background=OFF, troughcolor=CARD, bordercolor=CARD,
                    lightcolor=OFF, darkcolor=OFF, arrowcolor=MUTED, gripcount=0, arrowsize=12)
    style.map("Vertical.TScrollbar", background=[("active", OFF_ACTIVE)])
    style.configure("Horizontal.TScale", background=ACCENT, troughcolor=BORDER, bordercolor=CARD,
                    lightcolor=ACCENT, darkcolor=ACCENT, sliderthickness=16, gripcount=0)
    style.map("Horizontal.TScale", background=[("active", ACCENT_HOVER)])
    style.configure("Sash", sashthickness=10, background=BG, bordercolor=BG, lightcolor=BG, darkcolor=BG)
    style.configure("TPanedwindow", background=BG)
    root.option_add("*TCombobox*Listbox.font", (FONT, 10))
    root.option_add("*TCombobox*Listbox.selectBackground", ACCENT)
    root.option_add("*TCombobox*Listbox.background", CARD)
    root.option_add("*TCombobox*Listbox.foreground", TEXT)
    root.option_add("*Menu.background", CARD)
    root.option_add("*Menu.foreground", TEXT)
    root.option_add("*Menu.activeBackground", ACCENT)
    root.option_add("*Menu.activeForeground", "#ffffff")
    root.option_add("*Menu.disabledForeground", SUBTLE)
    root.option_add("*Menu.relief", "flat")
    for cls in ("Checkbutton", "Radiobutton"):
        root.option_add("*%s.foreground" % cls, TEXT)
        root.option_add("*%s.activeForeground" % cls, TEXT)
        root.option_add("*%s.selectColor" % cls, FIELD)
    for cls in ("Text", "Entry"):
        root.option_add("*%s.insertBackground" % cls, TEXT)
        root.option_add("*%s.selectBackground" % cls, mix(ACCENT, CARD, 0.45))
        root.option_add("*%s.selectForeground" % cls, TEXT)
        root.option_add("*%s.inactiveSelectBackground" % cls, mix(ACCENT, CARD, 0.7))
    style.map("TEntry", selectbackground=[("focus", mix(ACCENT, CARD, 0.45))],
              selectforeground=[("focus", TEXT)])
    style.configure("TCheckbutton", background=CARD, foreground=TEXT)
    style.configure("TRadiobutton", background=CARD, foreground=TEXT)
    style.configure("TLabel", background=BG, foreground=TEXT)
    style.configure("TFrame", background=BG)
    style.configure("TSpinbox", foreground=TEXT, arrowcolor=MUTED)
    style.configure("TEntry", foreground=TEXT)
    style.configure("TCombobox", foreground=TEXT)
    style.map("TEntry", foreground=[("disabled", SUBTLE)], fieldbackground=[("disabled", FIELD)])
    root.option_add("*Menu.font", (FONT, 10))


def round_rect(canvas, x1, y1, x2, y2, r, **kw):
    r = min(r, (x2 - x1) / 2, (y2 - y1) / 2)
    pts = [x1 + r, y1, x2 - r, y1, x2, y1, x2, y1 + r, x2, y2 - r, x2, y2,
           x2 - r, y2, x1 + r, y2, x1, y2, x1, y2 - r, x1, y1 + r, x1, y1]
    return canvas.create_polygon(pts, smooth=True, **kw)


# (dolgu, yazı, kenar, üstüne gelince dolgu)
def _button_kinds():
    return {
        "primary": (ACCENT, "#ffffff", ACCENT, ACCENT_HOVER),
        "secondary": (CARD, TEXT, BORDER, HOVER),
        "soft": (ACCENT_SOFT, ACCENT, ACCENT_SOFT, mix(ACCENT, CARD, 0.8)),
        "ghost": (None, MUTED, None, GHOST_HOVER),
        "danger": (None, DANGER, None, DANGER_SOFT),
    }


BUTTON_KINDS = _button_kinds()


def _theme_changed():
    """tema.apply() renkleri değiştirince düğme renkleri de yenilensin."""
    global BUTTON_KINDS
    BUTTON_KINDS = _button_kinds()


class RoundButton(tk.Canvas):
    """Yuvarlak köşeli düz düğme. toggle=True ise seçili/seçili değil durumu vardır."""

    def __init__(self, parent, text, command=None, kind="secondary", size=10, bold=False,
                 padx=14, pady=6, radius=8, active_colors=None, minwidth=0):
        bg = parent.cget("bg") if "bg" in parent.keys() else BG
        super().__init__(parent, bg=bg, highlightthickness=0, bd=0, cursor="hand2")
        self.parent_bg = bg
        self.command = command
        self.kind = kind
        self.font = tkfont.Font(family=FONT, size=size, weight="bold" if bold else "normal")
        self.padx, self.pady, self.radius, self.minwidth = padx, pady, radius, minwidth
        self.active = False
        self.hover = False
        self.active_colors = active_colors
        self.enabled = True
        self.text = text
        self.bind("<Enter>", lambda e: self._set_hover(True))
        self.bind("<Leave>", lambda e: self._set_hover(False))
        self.bind("<ButtonRelease-1>", self._click)
        self.draw()

    def colors(self):
        if self.active and self.active_colors:
            fill, fg, border = self.active_colors
            return fill, fg, border
        fill, fg, border, hover = BUTTON_KINDS[self.kind]
        if self.hover and self.enabled:
            fill = hover
            if border in (None, BORDER):
                border = hover if border is None else border
        return fill or self.parent_bg, fg if self.enabled else SUBTLE, border or (fill or self.parent_bg)

    def draw(self):
        self.delete("all")
        w = max(self.minwidth, self.font.measure(self.text) + 2 * self.padx)
        h = self.font.metrics("linespace") + 2 * self.pady
        self.configure(width=w, height=h)
        fill, fg, border = self.colors()
        round_rect(self, 1, 1, w - 1, h - 1, self.radius, fill=fill, outline=border)
        self.create_text(w / 2, h / 2, text=self.text, fill=fg, font=self.font)

    def set_text(self, text):
        self.text = text
        self.draw()

    def set_active(self, value):
        self.active = bool(value)
        self.draw()

    def _set_hover(self, value):
        self.hover = value
        self.draw()

    def _click(self, e):
        if 0 <= e.x <= self.winfo_width() and 0 <= e.y <= self.winfo_height() and self.command and self.enabled:
            self.command()


class Switch(tk.Canvas):
    """Aç/kapa anahtarı; bir BooleanVar'a bağlıdır. Açıkken her temada parlak yeşil ve tiklidir."""
    ON, ON_EDGE = "#22c55e", "#16a34a"

    def __init__(self, parent, variable, command=None):
        super().__init__(parent, width=52, height=30, bg=parent.cget("bg"), highlightthickness=0, cursor="hand2")
        self.var = variable
        self.command = command
        self.bind("<Button-1>", self._toggle)
        self._trace = variable.trace_add("write", lambda *a: self.draw())
        self.bind("<Destroy>", self._untrace, add="+")
        self.draw()

    def _untrace(self, e=None):
        """Sayfa kapanınca değişkene bağlı kalmasın (aynı ayar başka yerde de kullanılıyor)."""
        if self._trace:
            try:
                self.var.trace_remove("write", self._trace)
            except tk.TclError:
                pass
            self._trace = None

    def draw(self):
        self.delete("all")
        on = bool(self.var.get())
        x, y = 3, 3   # ray: 46 x 24
        if on:
            round_rect(self, x - 2, y - 2, x + 48, y + 26, 14, fill=mix(self.ON, self.cget("bg"), 0.6), outline="")
            round_rect(self, x, y, x + 46, y + 24, 12, fill=self.ON, outline=self.ON_EDGE)
            self.create_oval(x + 24, y + 2, x + 44, y + 22, fill="#ffffff", outline="")
            self.create_line(x + 29, y + 12, x + 33, y + 16, x + 39, y + 8, fill=self.ON_EDGE, width=2.4,
                             capstyle="round", joinstyle="round")
        else:
            round_rect(self, x, y, x + 46, y + 24, 12, fill=OFF, outline=mix(OFF, "#000000", 0.08))
            self.create_oval(x + 2, y + 2, x + 22, y + 22, fill="#ffffff", outline="")

    def _toggle(self, _):
        self.var.set(not self.var.get())
        if self.command:
            self.command()


class NoteList(tk.Frame):
    """Kart görünümünde, kaydırılabilir not listesi."""

    def __init__(self, parent, on_select, on_toggle, on_edit=None, on_delete=None, on_open=None,
                 row_buttons=False):
        super().__init__(parent, bg=CARD)
        self.row_buttons = row_buttons
        self.on_open = on_open      # tıklama: notun tamamını göster
        self.sel_mode = "edit"      # seçili satır: "edit" (düzenleniyor) veya "view" (görüntüleniyor)
        self.on_select = on_select
        self.on_toggle = on_toggle
        self.on_edit = on_edit or on_select
        self.on_delete = on_delete
        self.on_header = None       # grup başlığına tıklama (aç/kapa)
        self.on_restore = None          # 🗑️ Silinenler: Geri al
        self.on_delete_forever = None   # 🗑️ Silinenler: Tamamen sil
        self.on_snooze = None           # satırdaki "⏰ Ertele" kutucuğu
        self.selected = None
        self.rows = {}
        self.parts = {}
        self.canvas = tk.Canvas(self, bg=CARD, highlightthickness=0, bd=0)
        self.sb = ttk.Scrollbar(self, orient="vertical", command=self.canvas.yview)
        self.inner = tk.Frame(self.canvas, bg=CARD)
        self.win = self.canvas.create_window(0, 0, window=self.inner, anchor="nw")
        self.canvas.configure(yscrollcommand=self.sb.set)
        self.canvas.pack(side="left", fill="both", expand=True)
        self.sb.pack(side="right", fill="y")
        self.inner.bind("<Configure>", lambda e: self.canvas.configure(scrollregion=self.canvas.bbox("all")))
        self.canvas.bind("<Configure>", lambda e: self.canvas.itemconfigure(self.win, width=e.width))
        self.bind_all("<MouseWheel>", self._wheel, add="+")
        self.bind_all("<Button-4>", self._wheel, add="+")
        self.bind_all("<Button-5>", self._wheel, add="+")
        self.title_font = tkfont.Font(family=FONT, size=11, weight="bold")
        self.done_font = tkfont.Font(family=FONT, size=11, overstrike=1)

    def _wheel(self, e):
        w = e.widget
        while w is not None and w is not self:
            w = getattr(w, "master", None)
        if w is None:
            return
        if getattr(e, "num", None) == 4 or getattr(e, "delta", 0) > 0:
            self.canvas.yview_scroll(-2, "units")
        else:
            self.canvas.yview_scroll(2, "units")

    def set_items(self, items, empty_text="Not yok"):
        """items: [{id, title, subtitle, subtitle_color, color, pill, done}]"""
        for child in self.inner.winfo_children():
            child.destroy()
        self.rows = {}
        self.parts = {}
        if not items:
            tk.Label(self.inner, text=empty_text, bg=CARD, fg=SUBTLE, font=(FONT, 11), pady=40).pack(fill="x")
        for it in items:
            if "header" in it:
                self._header(it)
            else:
                self._row(it)
        self.highlight(self.selected)
        self.canvas.yview_moveto(0) if not items else None

    def _header(self, it):
        """Grup başlığı: ▾ HATIRLATMALI  5 — tıklayınca grup kapanır/açılır."""
        h = tk.Frame(self.inner, bg=BG, cursor="hand2")
        h.pack(fill="x")
        tk.Frame(h, bg=BORDER, height=1).pack(fill="x", side="top")
        line = tk.Frame(h, bg=BG, cursor="hand2")
        line.pack(fill="x")
        arrow = tk.Label(line, text="▸" if it.get("collapsed") else "▾", bg=BG, fg=MUTED, font=(FONT, 10),
                         padx=12, cursor="hand2")
        arrow.pack(side="left")
        ic = tk.Label(line, text=it.get("icon", ""), bg=BG, fg=it.get("color", ACCENT), font=(FONT, 10), cursor="hand2")
        ic.pack(side="left")
        tl = tk.Label(line, text=it["header"], bg=BG, fg=TEXT, font=(FONT, 9, "bold"), cursor="hand2", padx=6, pady=6)
        tl.pack(side="left")
        cnt = tk.Label(line, text=str(it.get("count", 0)), bg=mix(it.get("color", ACCENT), CARD, 0.85),
                       fg=tone(it.get("color", ACCENT)), font=(FONT, 8, "bold"), padx=7, cursor="hand2")
        cnt.pack(side="left")
        if it.get("hint"):
            tk.Label(line, text=it["hint"], bg=BG, fg=SUBTLE, font=(FONT, 8), cursor="hand2",
                     padx=10).pack(side="left")
        tk.Frame(h, bg=BORDER, height=1).pack(fill="x", side="bottom")
        for w in [h, line] + list(line.winfo_children()):
            w.bind("<Button-1>", lambda e, k=it.get("key"): self.on_header and self.on_header(k))

    def _trash_row(self, it):
        """🗑️ Silinenler satırı: soluk başlık, ne zaman silindiği, kalan süre, Geri al / Tamamen sil."""
        row = tk.Frame(self.inner, bg=CARD)
        row.pack(fill="x")
        tk.Frame(row, bg=BORDER, width=4).pack(side="left", fill="y")
        tk.Label(row, text="🗑", bg=CARD, fg=SUBTLE, font=(FONT, 12)).pack(side="left", padx=(14, 10), pady=12)
        btns = tk.Frame(row, bg=CARD)
        btns.pack(side="right", padx=(8, 16))

        def dugme(yazi, renk, fn):
            b = tk.Label(btns, text=yazi, bg=CARD, fg=renk, font=(FONT, 9, "bold"), padx=10, pady=3,
                         cursor="hand2", highlightthickness=1, highlightbackground=mix(renk, CARD, 0.7))
            b.pack(side="left", padx=(6, 0))
            b.bind("<Button-1>", lambda e, i=it["id"]: (fn and fn(i), "break")[1])
            b.bind("<Enter>", lambda e, w=b: w.configure(bg=renk, fg="#ffffff"))
            b.bind("<Leave>", lambda e, w=b: w.configure(bg=CARD, fg=renk))
        dugme("↩ Geri al", ACCENT, self.on_restore)
        dugme("Tamamen sil", DANGER, self.on_delete_forever)
        txt = tk.Frame(row, bg=CARD)
        txt.pack(side="left", fill="x", expand=True, pady=8)
        tl = tk.Frame(txt, bg=CARD)
        tl.pack(fill="x")
        tk.Label(tl, text=it["title"], bg=CARD, fg=MUTED, anchor="w", font=self.title_font).pack(side="left")
        if it.get("preview"):
            tk.Label(tl, text="—  " + it["preview"], bg=CARD, fg=SUBTLE, anchor="w",
                     font=(FONT, 10)).pack(side="left", fill="x", expand=True, padx=(10, 0))
        sl = tk.Frame(txt, bg=CARD)
        sl.pack(fill="x")
        tk.Label(sl, text=it["subtitle"], bg=CARD, fg=MUTED, anchor="w", font=(FONT, 9)).pack(side="left")
        if it.get("trash_left"):
            c = "#e03131"
            tk.Label(sl, text=it["trash_left"], bg=mix(c, CARD, 0.87), fg=tone(c), font=(FONT, 8, "bold"),
                     padx=6).pack(side="left", padx=(8, 0))
        tk.Frame(self.inner, bg=LINE, height=1).pack(fill="x")

    def _row(self, it):
        if it.get("trash"):
            return self._trash_row(it)
        row = tk.Frame(self.inner, bg=CARD, highlightthickness=2,
                       highlightbackground=CARD, highlightcolor=CARD)
        row.pack(fill="x")
        stripe = tk.Frame(row, bg=BORDER if it["done"] else it["color"], width=4)
        stripe.pack(side="left", fill="y")

        chk = tk.Canvas(row, width=26, height=26, bg=CARD, highlightthickness=0)
        chk.pack(side="left", padx=(14, 10), pady=12)
        if it["done"]:
            chk.create_oval(3, 3, 23, 23, fill=ACCENT, outline=ACCENT)
            chk.create_line(8, 13, 12, 17, 18, 9, fill="#ffffff", width=2.2, capstyle="round", joinstyle="round")
        else:
            chk.create_oval(3, 3, 23, 23, outline=CIRCLE, width=1.6)
        chk.bind("<Button-1>", lambda e, i=it["id"]: (self.on_toggle(i), "break")[1])
        chk.bind("<Enter>", lambda e, c=chk, d=it["done"]: (not d) and c.itemconfigure(1, outline=ACCENT))
        chk.bind("<Leave>", lambda e, c=chk, d=it["done"]: (not d) and c.itemconfigure(1, outline=CIRCLE))

        txt = tk.Frame(row, bg=CARD)
        txt.pack(side="left", fill="x", expand=True, pady=8)
        tl = tk.Frame(txt, bg=CARD)  # başlık + yanında notun içeriği
        tl.pack(fill="x")
        t = tk.Label(tl, text=it["title"], bg=CARD, fg=SUBTLE if it["done"] else TEXT, anchor="w",
                     font=self.done_font if it["done"] else self.title_font)
        t.pack(side="left")
        pv = tk.Label(tl, text=("—  " + it["preview"]) if it.get("preview") else "", bg=CARD,
                      fg=SUBTLE if it["done"] else MUTED, anchor="w", font=(FONT, 10))
        pv.pack(side="left", fill="x", expand=True, padx=(10, 0))
        sl = tk.Frame(txt, bg=CARD)  # zaman bilgisi + renkli kalan süre
        sl.pack(fill="x")
        s = tk.Label(sl, text=it["subtitle"], bg=CARD, fg=it.get("subtitle_color") or MUTED, anchor="w",
                     font=(FONT, 9))
        s.pack(side="left")
        remain = tk.Label(sl, text="", bg=CARD, font=(FONT, 8, "bold"), padx=6, pady=0)
        snooze = None
        if self.on_snooze and it.get("due") and not it["done"]:   # kalan sürenin yanında "⏰ Ertele"
            snooze = tk.Label(sl, text="⏰ Ertele", bg=mix(ACCENT, CARD, 0.87), fg=tone(ACCENT),
                              font=(FONT, 8, "bold"), padx=6, pady=0, cursor="hand2")
            snooze.bind("<Button-1>", lambda e, i=it["id"], w=snooze: (self.on_snooze(i, w), "break")[1])
            snooze.bind("<Enter>", lambda e, i=it["id"], w=snooze: (w.configure(bg=ACCENT, fg="#ffffff"),
                                                                     self._hover(i, True)))
            snooze.bind("<Leave>", lambda e, w=snooze: w.configure(bg=mix(ACCENT, CARD, 0.87), fg=tone(ACCENT)))

        pill = tk.Label(row, text=it["pill"], bg=mix(it["color"], CARD, 0.86), fg=tone(it["color"]),
                        font=(FONT, 9, "bold"), padx=10, pady=2)
        pill.pack(side="right", padx=(8, 16), before=txt)  # önce sağdakilere yer ayrılır, yazı kalan alana sığar
        edit = None
        if self.row_buttons:  # satırda Düzenle/Sil (varsayılan kapalı: nota tıklayınca açılan alanda)
            edit = tk.Label(row, text="✎ Düzenle", bg=CARD, fg=ACCENT, font=(FONT, 9, "bold"), padx=10, pady=3,
                            cursor="hand2", highlightthickness=1, highlightbackground=mix(ACCENT, CARD, 0.75))
            edit.pack(side="right", before=txt)
            edit.bind("<Button-1>", lambda e, i=it["id"]: (self.on_edit(i), "break")[1])
            edit.bind("<Enter>", lambda e: edit.configure(bg=ACCENT, fg="#ffffff"))
            edit.bind("<Leave>", lambda e, i=it["id"]: self._style_edit(i))
            if self.on_delete:
                dele = tk.Label(row, text="Sil", bg=CARD, fg=DANGER, font=(FONT, 9, "bold"), padx=10, pady=3,
                                cursor="hand2", highlightthickness=1, highlightbackground=mix(DANGER, CARD, 0.7))
                dele.pack(side="right", padx=(6, 0), before=edit)
                dele.bind("<Button-1>", lambda e, i=it["id"]: (self.on_delete(i), "break")[1])
                dele.bind("<Enter>", lambda e, w=dele: w.configure(bg=DANGER, fg="#ffffff"))
                dele.bind("<Leave>", lambda e, w=dele: w.configure(bg=CARD, fg=DANGER))
        sep = tk.Frame(self.inner, bg=LINE, height=1)
        sep.pack(fill="x")

        widgets = [row, txt, tl, t, pv, sl, s, chk]
        self.rows[it["id"]] = widgets
        self.parts[it["id"]] = {"row": row, "title": t, "edit": edit, "done": it["done"], "remain": remain,
                                "due": it.get("due"), "snooze": snooze}
        self._update_remain(it["id"])
        for w in (row, txt, tl, t, pv, sl, s, pill, stripe):
            if self.on_open:  # tek tıklama: notun tamamını altta göster
                w.bind("<Button-1>", lambda e, i=it["id"]: self.on_open(i))
                w.configure(cursor="hand2")
            w.bind("<Enter>", lambda e, i=it["id"]: self._hover(i, True))
            w.bind("<Leave>", lambda e, i=it["id"]: self._hover(i, False))

    def _paint(self, note_id, color):
        for w in self.rows.get(note_id, []):
            w.configure(bg=color)

    LATE = "#e03131"

    def _base(self, note_id):
        """Satırın normal zemini: süresi geçen (tamamlanmamış) not hafif kırmızımsı, diğerleri kart rengi."""
        p = self.parts.get(note_id) or {}
        return mix(self.LATE, CARD, 0.90) if p.get("late") else CARD

    def _hover(self, note_id, on):
        if note_id != self.selected:
            p = self.parts.get(note_id) or {}
            self._paint(note_id, (mix(self.LATE, CARD, 0.84) if p.get("late") else HOVER) if on
                        else self._base(note_id))

    def _update_remain(self, note_id, now=None):
        from . import core
        p = self.parts.get(note_id)
        if not p or not p.get("due"):
            return
        text, level = core.remaining(p["due"], now)
        color = core.REMAIN_COLORS[level]
        late = level == "late" and not p.get("done")
        if late != bool(p.get("late")):          # zamanı yeni geçti (ya da ertelendi): zemin değişir
            p["late"] = late
            if note_id != self.selected:
                self._paint(note_id, self._base(note_id))
                p["row"].configure(highlightbackground=self._base(note_id), highlightcolor=self._base(note_id))
        p["remain"].configure(text=text, fg=tone(color), bg=mix(color, CARD, 0.80 if late else 0.87))
        p["remain"].pack(side="left", padx=(8, 0))
        if p.get("snooze") is not None and not p["snooze"].winfo_manager():
            p["snooze"].pack(side="left", padx=(6, 0), after=p["remain"])

    def update_remaining(self, now=None):
        """Dakikada bir çağrılır: kalan süre yazıları ve renkleri güncellenir."""
        for note_id in self.parts:
            self._update_remain(note_id, now)

    def _style_edit(self, note_id):
        p = self.parts.get(note_id)
        if not p:
            return
        if p["edit"] is None:
            return
        if note_id == self.selected and self.sel_mode == "edit":
            p["edit"].configure(text="✎ Düzenleniyor", bg=ACCENT, fg="#ffffff")
        else:
            p["edit"].configure(text="✎ Düzenle", bg=CARD, fg=ACCENT)

    def highlight(self, note_id):
        """Düzenlenen notu belirgin gösterir: mavi zemin, mavi çerçeve, mavi başlık."""
        old, self.selected = self.selected, note_id
        for nid, on in ((old, False), (note_id, True)):
            p = self.parts.get(nid)
            if not p:
                continue
            base = self._base(nid)
            self._paint(nid, SELECTED if on else base)
            p["row"].configure(highlightbackground=ACCENT if on else base, highlightcolor=ACCENT if on else base)
            if not p["done"]:
                p["title"].configure(fg=ACCENT if on else TEXT)
            self._style_edit(nid)

    def see(self, note_id):
        widgets = self.rows.get(note_id)
        if not widgets:
            return
        self.update_idletasks()
        row = widgets[0]
        total = max(1, self.inner.winfo_height())
        top, bottom = row.winfo_y() / total, (row.winfo_y() + row.winfo_height()) / total
        first, last = self.canvas.yview()
        if top < first:
            self.canvas.yview_moveto(top)
        elif bottom > last:
            self.canvas.yview_moveto(bottom - (last - first))


def ask(parent, title, message, buttons, default=None, danger=None):
    """Türkçe düğmeli, programın görünümüne uygun soru penceresi.
    buttons: [(anahtar, yazı), ...] soldan sağa; dönen değer basılan düğmenin anahtarı
    (pencere X ile kapatılırsa veya Esc'e basılırsa None)."""
    win = tk.Toplevel(parent)
    win.title(title)
    win.configure(bg=CARD)
    win.resizable(False, False)
    try:
        # Ana pencere gizliyken (ör. simgeden "Tamamen kapat") bağlı pencere de gizlenir; o zaman bağlama
        if parent.winfo_toplevel().winfo_viewable():
            win.transient(parent)
    except tk.TclError:
        pass
    try:
        win.attributes("-topmost", True)
    except tk.TclError:
        pass
    result = [None]

    box = tk.Frame(win, bg=CARD)
    box.pack(padx=24, pady=(20, 16))
    tk.Label(box, text=message, bg=CARD, fg=TEXT, font=(FONT, 10), justify="left",
             wraplength=380).pack(anchor="w")
    row = tk.Frame(box, bg=CARD)
    row.pack(fill="x", pady=(18, 0))

    def choose(key):
        result[0] = key
        win.destroy()

    for key, text in reversed(buttons):  # sağdan sola dizilir
        if danger is not None and key == danger:
            kind = "danger"
        elif default is not None and key == default:
            kind = "primary"
        else:
            kind = "secondary"
        RoundButton(row, text, kind=kind, bold=kind == "primary", padx=16, pady=6,
                    command=lambda k=key: choose(k)).pack(side="right", padx=(8, 0))
    win.bind("<Escape>", lambda e: choose(None))
    if default is not None:
        win.bind("<Return>", lambda e: choose(default))
    win.protocol("WM_DELETE_WINDOW", lambda: choose(None))

    win.update_idletasks()
    try:
        top = parent.winfo_toplevel()
        if top.winfo_viewable():
            x = top.winfo_rootx() + (top.winfo_width() - win.winfo_reqwidth()) // 2
            y = top.winfo_rooty() + (top.winfo_height() - win.winfo_reqheight()) // 3
        else:
            x = (win.winfo_screenwidth() - win.winfo_reqwidth()) // 2
            y = (win.winfo_screenheight() - win.winfo_reqheight()) // 3
        win.geometry("+%d+%d" % (max(0, x), max(0, y)))
    except tk.TclError:
        pass
    win.focus_force()
    try:
        win.grab_set()
    except tk.TclError:
        pass
    parent.wait_window(win)
    return result[0]
