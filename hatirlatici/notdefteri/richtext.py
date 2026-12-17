"""Biçimli not alanı: yazı tipi/boyutu, kalın/italik/altı-üstü çizili, yazı rengi, boya (vurgu),
madde/numaralı liste, girinti ve Excel hücresi gibi tablo.

Kayıt biçimi (notun "rich" alanı):
    {"v": 1, "items": [{"t": "metin", "s": ["b", "fg:#e03131", ...]}, {"table": {...}}, ...]}
Notun "body" alanı her zaman biçimsiz düz metindir (liste, arama, yapışkan not, pop-up, Excel için).
"""

import re
import tkinter as tk
from tkinter import font as tkfont
from tkinter import ttk

from .widgets import (ACCENT, ACCENT_SOFT, BORDER, CARD, DARK, FONT, HEAD_BG, MAIL_BG, MAIL_BORDER, MAIL_HOVER,
                      MUTED, SUBTLE, TABLE_LINE, TEXT, TIP_BG, TOTAL_BG, mix)


def safe_bind(widget, seq, func):
    """Bazı tuş adları (ör. ISO_Left_Tab) yalnızca Linux'ta var;
    Windows'ta Tk hata verir. Tanınmayan tuşu sessizce atla."""
    try:
        widget.bind(seq, func)
    except tk.TclError:
        pass

FAMILIES = ["Segoe UI", "Calibri", "Arial", "Tahoma", "Verdana", "Times New Roman", "Georgia", "Consolas",
            "Courier New"]
SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28]
TEXT_COLORS = ["#1f2430", "#868e96", "#e03131", "#e8590c", "#f08c00", "#2b8a3e", "#1971c2", "#9c36b5"]
MARK_COLORS = [None, "#ffe066", "#ffc9c9", "#ffd8a8", "#d3f9d8", "#d0ebff", "#e5dbff", "#e9ecef"]
BULLET = "• "
NUM_RE = re.compile(r"^(\d+)\. ")
CHAR_TAGS = ("b", "i", "u", "s")


def is_attr(tag):
    return tag in CHAR_TAGS or tag.startswith(("ff:", "fs:", "fg:", "bg:", "ind:"))


# ------------------------------------------------------------------ sayılar

def parse_num(text):
    """'1.000,00' / '100,50' / '100' / '-10,5 TL' -> sayı; sayı değilse None."""
    s = (text or "").strip().replace("₺", "").replace("TL", "").replace(" ", "")
    if not s or not re.fullmatch(r"[-+]?[\d.,]+", s):
        return None
    if "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif s.count(".") > 1 or re.fullmatch(r"[-+]?\d{1,3}\.\d{3}", s):
        s = s.replace(".", "")  # 1.000 -> 1000 (Türkçe binlik ayracı)
    try:
        return float(s)
    except ValueError:
        return None


def fmt_num(x):
    """1000.5 -> '1.000,50'"""
    s = "{:,.2f}".format(x)
    return s.replace(",", "X").replace(".", ",").replace("X", ".")


# ------------------------------------------------------------------ tablo

class Table(tk.Frame):
    """Not içinde Excel hücresi gibi tablo. data: {"rows": [[..]], "header": bool, "total": bool, "align": [..]}"""

    def __init__(self, text, data=None, editor=None, readonly=False):
        super().__init__(text, bg=TABLE_LINE, padx=1, pady=1, cursor="arrow")
        self.text, self.editor, self.readonly = text, editor, readonly
        data = data or {}
        rows = [list(map(str, r)) for r in data.get("rows") or [["", "", ""], ["", "", ""], ["", "", ""]]]
        ncols = max(len(r) for r in rows) if rows else 3
        self.rows = [r + [""] * (ncols - len(r)) for r in rows] or [[""] * 3]
        self.header = bool(data.get("header", True))
        self.total = bool(data.get("total", False))
        align = list(data.get("align") or [])
        self.align = (align + ["l"] * ncols)[:ncols]
        self.vars = []
        self.cells = []
        self.font = tkfont.Font(family=FONT, size=10)
        self.bold = tkfont.Font(family=FONT, size=10, weight="bold")
        self.build()

    def data(self):
        self.sync()
        return {"rows": [list(r) for r in self.rows], "header": self.header, "total": self.total,
                "align": list(self.align)}

    def sync(self):
        for r, row in enumerate(self.vars):
            for c, v in enumerate(row):
                self.rows[r][c] = v.get()

    def plain(self):
        self.sync()
        return "\n".join(" | ".join(cell.strip() for cell in row) for row in self.rows)

    def tsv(self):
        self.sync()
        return "\n".join("\t".join(row) for row in self.rows)

    # -------------------------------------------------------- çizim
    def build(self, focus=None):
        for w in self.winfo_children():
            w.destroy()
        self.vars, self.cells = [], []
        widths = self._widths()
        for r, row in enumerate(self.rows):
            vrow, crow = [], []
            head = self.header and r == 0
            for c, val in enumerate(row):
                v = tk.StringVar(value=val)
                e = tk.Entry(self, textvariable=v, relief="flat", bd=0, width=widths[c],
                             font=self.bold if head else self.font, bg=HEAD_BG if head else CARD, fg=TEXT,
                             justify="right" if self.align[c] == "r" and not head else "left",
                             highlightthickness=0, insertbackground=TEXT, cursor="xterm",
                             readonlybackground=HEAD_BG if head else CARD)
                e.grid(row=r, column=c, padx=(0, 1), pady=(0, 1), ipady=3, ipadx=6, sticky="nsew")
                if self.readonly:
                    e.configure(state="readonly")
                else:
                    self._bind_cell(e, r, c)
                    v.trace_add("write", lambda *a: self._changed())
                vrow.append(v)
                crow.append(e)
            self.vars.append(vrow)
            self.cells.append(crow)
        self.total_labels = []
        if self.total:
            r = len(self.rows)
            for c in range(len(self.align)):
                lbl = tk.Label(self, text="", bg=TOTAL_BG, fg=TEXT, font=self.bold, width=widths[c],
                               anchor="e" if c else "w", padx=6, pady=3)
                lbl.grid(row=r, column=c, padx=(0, 1), pady=(0, 1), sticky="nsew")
                self.total_labels.append(lbl)
            self._update_total()
        for w in self.winfo_children():
            w.bind("<Button-3>", self._menu, add="+")
            w.bind("<Button-2>", self._menu, add="+")
            for seq in ("<MouseWheel>", "<Button-4>", "<Button-5>"):
                w.bind(seq, self._wheel, add="+")
        if focus:
            r, c = focus
            r = max(0, min(r, len(self.rows) - 1))
            c = max(0, min(c, len(self.align) - 1))
            self.cells[r][c].focus_set()
            self.cells[r][c].icursor("end")

    def _wheel(self, e):
        if e.num == 4:
            self.text.yview_scroll(-1, "units")
        elif e.num == 5:
            self.text.yview_scroll(1, "units")
        else:
            self.text.yview_scroll(-1 if e.delta > 0 else 1, "units")
        return "break"

    def _widths(self):
        n = len(self.align)
        out = []
        for c in range(n):
            longest = max([len(r[c]) for r in self.rows] + [6])
            out.append(min(40, longest + 1))
        # Not alanına sığmazsa en geniş sütunlardan kıs (hücre içi kayarak okunur)
        try:
            avail = self.text.winfo_width() - 56
        except tk.TclError:
            avail = 0
        if avail > 100:
            ch = self.font.measure("0")
            per_col = 18  # hücre iç boşluğu ve çizgi
            while sum(out) * ch + per_col * n > avail and max(out) > 6:
                i = out.index(max(out))
                out[i] -= 1
        return out

    def fit(self):
        widths = self._widths()
        for row in self.cells:
            for c, e in enumerate(row):
                if int(e.cget("width")) != widths[c]:
                    e.configure(width=widths[c])
        for c, lbl in enumerate(getattr(self, "total_labels", [])):
            lbl.configure(width=widths[c])

    def _changed(self):
        self.sync()
        self.fit()
        self._update_total()
        if self.editor:
            self.editor.changed()

    def _update_total(self):
        if not self.total:
            return
        start = 1 if self.header else 0
        for c, lbl in enumerate(self.total_labels):
            if c == 0:
                lbl.configure(text="Toplam")
                continue
            if self.align[c] != "r":  # sadece tutar (sağa yaslı) sütunlar toplanır; FI no vb. değil
                lbl.configure(text="")
                continue
            nums = [parse_num(r[c]) for r in self.rows[start:]]
            nums = [x for x in nums if x is not None]
            lbl.configure(text=fmt_num(sum(nums)) if nums else "")

    # -------------------------------------------------------- klavye
    def _bind_cell(self, e, r, c):
        e.bind("<Tab>", lambda ev: self._move(r, c, 1))
        e.bind("<Shift-Tab>", lambda ev: self._move(r, c, -1))
        safe_bind(e, "<ISO_Left_Tab>", lambda ev: self._move(r, c, -1))
        e.bind("<Return>", lambda ev: self._down(r, c, add=True))
        e.bind("<KP_Enter>", lambda ev: self._down(r, c, add=True))
        e.bind("<Down>", lambda ev: self._down(r, c))
        e.bind("<Up>", lambda ev: self._goto(r - 1, c) if r > 0 else "break")
        e.bind("<Left>", lambda ev: self._goto(r, c - 1) if e.index("insert") == 0 and c > 0 else None)
        e.bind("<Right>", lambda ev: self._goto(r, c + 1)
               if e.index("insert") == len(e.get()) and c < len(self.align) - 1 else None)
        e.bind("<<Paste>>", lambda ev: self._paste(r, c))
        e.bind("<Control-c>", lambda ev: None if e.selection_present() else self.copy())
        e.bind("<FocusIn>", lambda ev: self._focus_in(r, c), add="+")

    def _focus_in(self, r, c):
        self.current = (r, c)
        if self.editor:
            self.editor.table_focus(self)

    def _goto(self, r, c):
        if 0 <= r < len(self.cells) and 0 <= c < len(self.align):
            cell = self.cells[r][c]
            cell.focus_set()
            cell.select_range(0, "end")
            cell.icursor("end")
        return "break"

    def _move(self, r, c, step):
        ncols = len(self.align)
        i = r * ncols + c + step
        if i < 0:
            self.leave(before=True)
        elif i >= len(self.rows) * ncols:
            self.leave(before=False)
        else:
            self._goto(*divmod(i, ncols))
        return "break"

    def _down(self, r, c, add=False):
        if r + 1 >= len(self.rows):
            if not add:
                return "break"
            self.sync()
            self.rows.append([""] * len(self.align))
            self.build(focus=(r + 1, c))
            self._changed()
            return "break"
        return self._goto(r + 1, c)

    def leave(self, before=False):
        """Tablodan çıkıp not metnine döner (Tab son hücrede / Shift+Tab ilk hücrede)."""
        try:
            idx = self.text.index(self)
        except tk.TclError:
            return
        self.text.focus_set()
        self.text.mark_set("insert", idx if before else idx + "+1c")
        self.text.see("insert")

    # -------------------------------------------------------- menü
    def _cell_of(self, widget):
        for r, row in enumerate(self.cells):
            for c, e in enumerate(row):
                if e is widget:
                    return r, c
        return getattr(self, "current", (0, 0))

    def _menu(self, ev):
        if self.readonly:
            return "break"
        r, c = self._cell_of(ev.widget)
        r = min(r, len(self.rows) - 1)
        m = tk.Menu(self, tearoff=0)
        m.add_command(label="Üste satır ekle", command=lambda: self.add_row(r))
        m.add_command(label="Alta satır ekle", accelerator="Enter (son satır)", command=lambda: self.add_row(r + 1))
        m.add_command(label="Sola sütun ekle", command=lambda: self.add_col(c))
        m.add_command(label="Sağa sütun ekle", command=lambda: self.add_col(c + 1))
        m.add_separator()
        m.add_command(label="Satırı sil", command=lambda: self.del_row(r),
                      state="normal" if len(self.rows) > 1 else "disabled")
        m.add_command(label="Sütunu sil", command=lambda: self.del_col(c),
                      state="normal" if len(self.align) > 1 else "disabled")
        m.add_separator()
        m.add_command(label=("✓ " if self.header else "    ") + "Başlık satırı", command=self.toggle_header)
        m.add_command(label=("✓ " if self.total else "    ") + "Toplam satırı (Σ)", command=self.toggle_total)
        m.add_command(label=("✓ " if self.align[c] == "r" else "    ") + "Sütunu sağa yasla (tutar)",
                      command=lambda: self.toggle_align(c))
        m.add_separator()
        m.add_command(label="Tabloyu Excel için kopyala", accelerator="Ctrl+C", command=self.copy)
        m.add_command(label="Tabloyu sil", foreground="#e03131", command=self.remove)
        self._menu_ref = m
        m.tk_popup(ev.x_root, ev.y_root)
        return "break"

    def add_row(self, at):
        self.sync()
        self.rows.insert(at, [""] * len(self.align))
        self.build(focus=(at, 0))
        self._changed()

    def add_col(self, at):
        self.sync()
        for row in self.rows:
            row.insert(at, "")
        self.align.insert(at, "l")
        self.build(focus=(0, at))
        self._changed()

    def del_row(self, r):
        if len(self.rows) > 1:
            self.sync()
            del self.rows[r]
            self.build(focus=(r, 0))
            self._changed()

    def del_col(self, c):
        if len(self.align) > 1:
            self.sync()
            for row in self.rows:
                del row[c]
            del self.align[c]
            self.build(focus=(0, c))
            self._changed()

    def toggle_header(self):
        self.sync()
        self.header = not self.header
        self.build()
        self._changed()

    def toggle_total(self):
        self.sync()
        self.total = not self.total
        self.build()
        self._changed()

    def toggle_align(self, c):
        self.sync()
        self.align[c] = "l" if self.align[c] == "r" else "r"
        self.build()
        self._changed()

    def copy(self):
        """Excel'e yapıştırınca hücrelere dağılır (sekmeyle ayrılmış metin)."""
        self.clipboard_clear()
        self.clipboard_append(self.tsv())
        if self.editor:
            self.editor.flash("Tablo kopyalandı; Excel'e yapıştırabilirsiniz.")
        return "break"

    def remove(self):
        try:
            idx = self.text.index(self)
        except tk.TclError:
            return
        self.text.delete(idx)
        if self.editor:
            self.editor.changed()
            self.text.focus_set()

    def _paste(self, r, c):
        try:
            data = self.clipboard_get()
        except tk.TclError:
            return "break"
        grid = parse_grid(data)
        if not grid or (len(grid) == 1 and len(grid[0]) == 1):
            return None  # tek değer: normal yapıştır
        self.sync()
        need_rows = r + len(grid)
        need_cols = c + max(len(g) for g in grid)
        while len(self.rows) < need_rows:
            self.rows.append([""] * len(self.align))
        while len(self.align) < need_cols:
            for row in self.rows:
                row.append("")
            self.align.append("l")
        for i, g in enumerate(grid):
            for j, val in enumerate(g):
                self.rows[r + i][c + j] = val
        self._auto_align()
        self.build(focus=(r, c))
        self._changed()
        return "break"

    def _auto_align(self):
        """Çoğu sayı olan sütunlar sağa yaslansın (tutarlar)."""
        start = 1 if self.header else 0
        for c in range(len(self.align)):
            vals = [r[c] for r in self.rows[start:] if r[c].strip()]
            if vals and sum(parse_num(v) is not None and not re.fullmatch(r"\d{7,}", v.strip()) for v in vals) \
                    >= max(1, len(vals) * 0.6):
                self.align[c] = "r"


class MailChip(tk.Frame):
    """Notun içindeki Outlook iletisi etiketi. Çift tıklayınca posta kutusundaki asıl ileti açılır."""

    def __init__(self, parent, info, readonly=False):
        super().__init__(parent, bg=MAIL_BORDER, cursor="hand2")
        self.info = dict(info)
        self.text_widget = parent
        self.readonly = readonly
        inner = tk.Frame(self, bg=MAIL_BG, cursor="hand2")
        inner.pack(padx=1, pady=1)
        from . import outlook
        icon = tk.Label(inner, text="✉", bg=MAIL_BG, fg=ACCENT, font=(FONT, 11), padx=6, cursor="hand2")
        icon.pack(side="left")
        subj = tk.Label(inner, text=_short(info.get("subject") or "(Konusuz ileti)", 60), bg=MAIL_BG, fg=TEXT,
                        font=(FONT, 9, "bold"), cursor="hand2")
        subj.pack(side="left", pady=3)
        meta = " · ".join(x for x in (info.get("sender"), outlook.fmt_time(info.get("time", ""))) if x)
        sub = tk.Label(inner, text="  " + meta if meta else "", bg=MAIL_BG, fg=MUTED, font=(FONT, 8), cursor="hand2")
        sub.pack(side="left", padx=(0, 8))
        self.parts = (self, inner, icon, subj, sub)
        for w in self.parts:
            w.bind("<Double-Button-1>", lambda e: self.open())
            w.bind("<Button-3>", self._menu)
            w.bind("<Enter>", lambda e: self._paint(MAIL_HOVER))
            w.bind("<Leave>", lambda e: self._paint(MAIL_BG))
        _Tip(inner, "Çift tıklayın: ileti Outlook'ta açılır")

    def _paint(self, bg):
        for w in self.parts[1:]:
            w.configure(bg=bg)

    def _menu(self, e):
        m = tk.Menu(self, tearoff=0)
        m.add_command(label="Outlook'ta aç", command=self.open)
        if not self.readonly:
            m.add_command(label="İletiyi nottan kaldır", command=self.remove)
        m.tk_popup(e.x_root, e.y_root)

    def remove(self):
        t = self.text_widget
        t.delete(self)
        t.mails.pop(str(self), None)
        if t.editor:
            t.editor.changed()

    def open(self):
        from . import outlook
        from tkinter import messagebox
        flash = getattr(self.text_widget.editor, "flash", None) or (lambda m: None)
        self.configure(cursor="watch")
        flash("İleti Outlook'ta açılıyor…")

        def done(res, err):
            try:
                self.configure(cursor="hand2")
            except tk.TclError:
                return
            if err:
                messagebox.showerror("Outlook", str(err), parent=self.winfo_toplevel())
            elif res is None:
                messagebox.showwarning("Outlook", "İleti Outlook'ta bulunamadı.\n\n“%s”\n\nSilinmiş ya da "
                                       "arşive taşınmış olabilir." % (self.info.get("subject") or ""),
                                       parent=self.winfo_toplevel())
            elif tuple(res) != (self.info.get("id"), self.info.get("store")):
                # ileti taşınmış: yeni kimliği notta güncelle
                self.info["id"], self.info["store"] = res
                cb = getattr(self.text_widget, "on_mail_moved", None)
                if cb:
                    cb(self.info)
        outlook.in_background(self, lambda: outlook.open_message(self.info), done)


class ImageBox(tk.Frame):
    """Nota yapıştırılan ekran görüntüsü: küçültülmüş hâli + açıklama satırı.
    Çift tıklayınca büyük açılır; sağ tık: büyük aç / farklı kaydet / nottan kaldır."""

    MAX_W, MAX_H = 560, 340

    def __init__(self, parent, info, readonly=False):
        super().__init__(parent, bg=BORDER, cursor="hand2")
        from . import resim
        self.info = dict(info)
        self.text_widget = parent
        self.readonly = readonly
        self.full = None
        try:
            self.full = tk.PhotoImage(master=self, file=resim.path_of(self.info.get("file")))
        except tk.TclError:
            pass
        cap_bg = mix(ACCENT, CARD, 0.93)
        if self.full is not None:
            w, h = self.full.width(), self.full.height()
            self.info["w"], self.info["h"] = w, h
            k = max(1, -(-w // self.MAX_W), -(-h // self.MAX_H))   # tam sayı küçültme oranı (yukarı yuvarlı)
            self.thumb = self.full.subsample(k, k) if k > 1 else self.full
            img = tk.Label(self, image=self.thumb, bd=0, bg=CARD, cursor="hand2")
            text = "🖼 Ekran görüntüsü · %d×%d · çift tıkla: büyük aç · sağ tık: kaydet / kaldır" % (w, h)
        else:
            img = tk.Label(self, text="🖼  Resim bulunamadı\n" + (self.info.get("file") or ""), bg=CARD, fg=MUTED,
                           font=(FONT, 9), padx=30, pady=20)
            text = "🖼 Ekran görüntüsü · dosya yok · sağ tık: kaldır"
        img.pack(padx=1, pady=(1, 0))
        cap = tk.Frame(self, bg=cap_bg, cursor="hand2")
        cap.pack(fill="x", padx=1, pady=(0, 1))
        lbl = tk.Label(cap, text=text, bg=cap_bg, fg=MUTED, font=(FONT, 8), cursor="hand2")
        lbl.pack(side="left", padx=6, pady=2)
        for w_ in (self, img, cap, lbl):
            w_.bind("<Double-Button-1>", lambda e: self.open())
            w_.bind("<Button-3>", self._menu)

    def _menu(self, e):
        m = tk.Menu(self, tearoff=0)
        if self.full is not None:
            m.add_command(label="Büyük aç", command=self.open)
            m.add_command(label="Farklı kaydet…", command=self.save_as)
        if not self.readonly:
            if self.full is not None:
                m.add_separator()
            m.add_command(label="Resmi nottan kaldır", command=self.remove)
        m.tk_popup(e.x_root, e.y_root)
        return "break"

    def open(self):
        """Resmi gerçek boyutunda (ekrana sığmazsa kaydırılabilir) ayrı pencerede gösterir."""
        if self.full is None:
            return
        win = tk.Toplevel(self)
        win.title("Ekran görüntüsü · %d×%d" % (self.full.width(), self.full.height()))
        win.configure(bg=CARD)
        sw, sh = win.winfo_screenwidth(), win.winfo_screenheight()
        w, h = min(self.full.width(), sw - 80), min(self.full.height(), sh - 120)
        c = tk.Canvas(win, width=w, height=h, bg=CARD, highlightthickness=0,
                      scrollregion=(0, 0, self.full.width(), self.full.height()))
        if self.full.width() > w:
            xs = ttk.Scrollbar(win, orient="horizontal", command=c.xview)
            xs.pack(side="bottom", fill="x")
            c.configure(xscrollcommand=xs.set)
        if self.full.height() > h:
            ys = ttk.Scrollbar(win, orient="vertical", command=c.yview)
            ys.pack(side="right", fill="y")
            c.configure(yscrollcommand=ys.set)
        c.pack(fill="both", expand=True)
        c.create_image(0, 0, image=self.full, anchor="nw")
        win.bind("<Escape>", lambda e: win.destroy())
        win.geometry("+%d+%d" % (max(0, (sw - w) // 2), max(0, (sh - h) // 3)))
        win.focus_force()
        self.viewer = win

    def save_as(self):
        import shutil
        from tkinter import filedialog, messagebox
        from . import resim
        dest = filedialog.asksaveasfilename(parent=self.winfo_toplevel(), title="Resmi kaydet",
                                            defaultextension=".png", initialfile="ekran_goruntusu.png",
                                            filetypes=[("PNG resmi", "*.png")])
        if not dest:
            return
        try:
            shutil.copyfile(resim.path_of(self.info.get("file")), dest)
        except OSError as err:
            messagebox.showerror("Kaydedilemedi", str(err), parent=self.winfo_toplevel())

    def remove(self):
        t = self.text_widget
        t.delete(self)
        t.images.pop(str(self), None)
        if t.editor:
            t.editor.changed()


def _short(text, n):
    return text if len(text) <= n else text[:n - 1] + "…"


def parse_grid(data):
    """Excel'den kopyalanan hücreler (sekme ve satır sonuyla ayrılmış) -> [[..]]; tablo değilse None."""
    data = (data or "").replace("\r\n", "\n").replace("\r", "\n")
    if "\t" not in data:
        return None
    lines = data.split("\n")
    while lines and lines[-1] == "":
        lines.pop()
    grid = [line.split("\t") for line in lines]
    n = max(len(g) for g in grid)
    return [g + [""] * (n - len(g)) for g in grid]


# ------------------------------------------------------------------ biçimli metin

class RichText(tk.Text):
    """tk.Text + biçim etiketleri. Yazı tipi etiketleri (aile/boyut/kalın/italik) birleştirilerek uygulanır."""

    def __init__(self, parent, readonly=False, editor=None, **kw):
        super().__init__(parent, **kw)
        self.readonly = readonly
        self.editor = editor
        base = tkfont.Font(font=self.cget("font"))
        self.base_family, self.base_size = base.actual("family"), abs(base.actual("size")) or 10
        self.tables = {}
        self.mails = {}
        self.images = {}
        self.on_mail_moved = None  # ileti taşınıp kimliği değişince (kaydetmek için)
        self._fonts = {}
        self.bind("<Configure>", lambda e: [t.fit() for t in list(self.tables.values()) if t.winfo_exists()], add="+")
        self.typing = set()   # yeni yazılan karakterlere uygulanacak biçim
        for t in ("u",):
            self.tag_configure(t, underline=True)
        self.tag_configure("s", overstrike=True)
        for n in range(1, 6):
            self.tag_configure("ind:%d" % n, lmargin1=28 * n, lmargin2=28 * n)

    # -------------------------------------------------- etiket ayarları
    def ensure_tag(self, tag):
        if tag.startswith("fg:"):
            color = tag[3:]
            if DARK and color.lower() in ("#1f2430", "#000000", "#1f2328"):
                color = TEXT  # koyu temada siyah yazı görünmez: temanın yazı rengiyle gösterilir
            self.tag_configure(tag, foreground=color)
        elif tag.startswith("bg:"):
            # boyalı (vurgulu) yazı açık renk zeminde: koyu temada da okunsun diye yazı koyu olur
            self.tag_configure(tag, background=tag[3:], **({"foreground": "#1f2328"} if DARK else {}))
        elif tag.startswith("ind:"):
            n = int(tag[4:] or 0)
            self.tag_configure(tag, lmargin1=28 * n, lmargin2=28 * n)
        self.tag_raise("sel")

    def font_tag(self, family, size, bold, italic):
        key = "F:%s|%s|%d|%d" % (family, size, bold, italic)
        if key not in self._fonts:
            f = tkfont.Font(family=family, size=size, weight="bold" if bold else "normal",
                            slant="italic" if italic else "roman")
            self._fonts[key] = f
            self.tag_configure(key, font=f)
            self.tag_raise(key)
            self.tag_raise("sel")
        return key

    def refresh_fonts(self, start="1.0", end="end"):
        """Aile/boyut/kalın/italik etiketlerini tek bir yazı tipi etiketinde birleştirir."""
        start, end = self.index(start), self.index(end)
        for tag in self.tag_names():
            if tag.startswith("F:"):
                self.tag_remove(tag, start, end)
        active = set(t for t in self.tag_names(start) if is_attr(t))
        pos = start
        for key, value, index in self.dump(start, end, tag=True, text=True):
            if key == "tagon" and is_attr(value):
                active.add(value)
            elif key == "tagoff":
                active.discard(value)
            elif key == "text":
                fam = next((t[3:] for t in active if t.startswith("ff:")), None)
                size = next((int(t[3:]) for t in active if t.startswith("fs:")), None)
                b, i = "b" in active, "i" in active
                if fam or size or b or i:
                    tag = self.font_tag(fam or self.base_family, size or self.base_size, b, i)
                    self.tag_add(tag, index, "%s+%dc" % (index, len(value)))
            pos = index
        return pos

    def attrs_at(self, index):
        return set(t for t in self.tag_names(index) if is_attr(t))

    # -------------------------------------------------- kayıt/yükleme
    def clear(self):
        self.delete("1.0", "end")
        for t in list(self.tables.values()) + list(self.mails.values()) + list(self.images.values()):
            t.destroy()
        self.tables = {}
        self.mails = {}
        self.images = {}
        self.typing = set()

    def set_plain(self, body):
        self.clear()
        self.insert("1.0", body or "")

    def set_rich(self, rich, fallback=""):
        self.clear()
        items = (rich or {}).get("items")
        if not items:
            self.insert("1.0", fallback or "")
            return
        for it in items:
            if "table" in it:
                self.insert_table(it["table"], index="end-1c", focus=False, raw=True)
            elif "mail" in it:
                self.insert_mail(it["mail"], index="end-1c")
            elif "image" in it:
                self.insert_image(it["image"], index="end-1c")
            else:
                tags = tuple(t for t in it.get("s", []) if is_attr(t))
                for t in tags:
                    self.ensure_tag(t)
                self.insert("end-1c", it.get("t", ""), tags)
        self.refresh_fonts()

    def dump_rich(self):
        """Biçim veya tablo yoksa None (not eski düz biçimde saklanır)."""
        items, active, has_format = [], set(), False
        for key, value, index in self.dump("1.0", "end-1c", tag=True, text=True, window=True):
            if key == "tagon" and is_attr(value):
                active.add(value)
            elif key == "tagoff":
                active.discard(value)
            elif key == "text":
                s = sorted(active)
                has_format = has_format or bool(s)
                if items and "t" in items[-1] and items[-1]["s"] == s:
                    items[-1]["t"] += value
                else:
                    items.append({"t": value, "s": s})
            elif key == "window":
                tbl = self.tables.get(str(value))
                if tbl is not None:
                    items.append({"table": tbl.data()})
                    has_format = True
                mail = self.mails.get(str(value))
                if mail is not None:
                    items.append({"mail": dict(mail.info)})
                    has_format = True
                img = self.images.get(str(value))
                if img is not None:
                    items.append({"image": dict(img.info)})
                    has_format = True
        if not has_format:
            return None
        return {"v": 1, "items": items}

    def plain(self):
        out = []
        for key, value, index in self.dump("1.0", "end-1c", text=True, window=True):
            if key == "text":
                out.append(value)
            elif key == "window":
                tbl = self.tables.get(str(value))
                if tbl is not None:
                    out.append(tbl.plain())
                mail = self.mails.get(str(value))
                if mail is not None:
                    from .outlook import describe
                    out.append(describe(mail.info))
                if str(value) in self.images:
                    out.append("[Ekran görüntüsü]")
        return "".join(out)

    # -------------------------------------------------- Outlook iletisi
    def insert_mail(self, info, index="insert"):
        chip = MailChip(self, info, readonly=self.readonly)
        self.window_create(index, window=chip, padx=2, pady=2, align="center")
        self.mails[str(chip)] = chip
        return chip

    # -------------------------------------------------- ekran görüntüsü
    def insert_image(self, info, index="insert"):
        box = ImageBox(self, info, readonly=self.readonly)
        self.window_create(index, window=box, padx=2, pady=4, align="bottom")
        self.images[str(box)] = box
        return box

    # -------------------------------------------------- tablo
    def insert_table(self, data=None, index="insert", focus=True, raw=False):
        idx = self.index(index)
        if not raw and self.compare(idx, "!=", idx + " linestart"):  # tablo kendi satırında dursun
            self.insert(idx, "\n")
            idx = self.index(idx + "+1c")
        t = Table(self, data, editor=self.editor, readonly=self.readonly)
        self.window_create(idx, window=t, padx=0, pady=4, align="top")
        self.tables[str(t)] = t
        after = self.index(idx + "+1c")
        if not raw and (self.get(after) != "\n" or self.compare(after, "==", "end-1c")):
            self.insert(after, "\n")
        if focus:
            t.cells[0][0].focus_set()
        return t


# ------------------------------------------------------------------ düzenleyici (araç çubuğu + metin)

class RichEditor(tk.Frame):
    def __init__(self, parent, on_change=None, flash=None, **text_kw):
        super().__init__(parent, bg=CARD)
        self.on_change = on_change
        self._flash = flash
        self.last_fg, self.last_bg = "#e03131", "#ffe066"
        self.tb = tk.Frame(self, bg=CARD, highlightthickness=1, highlightbackground=BORDER)
        self.tb.pack(fill="x")
        self.text = RichText(self, editor=self, **text_kw)
        self.text.pack(fill="both", expand=True)
        self._build_toolbar()
        t = self.text
        t.bind("<KeyPress>", self._key)
        t._tr_insert = self._insert_typed  # Türkçe harf düzeltmesi yazı stilini korusun
        t.bind("<Return>", self._enter)
        t.bind("<KP_Enter>", self._enter)
        t.bind("<<Paste>>", self._paste)
        t.bind("<ButtonRelease-1>", lambda e: self._cursor_moved(), add="+")
        t.bind("<KeyRelease>", lambda e: self._cursor_moved() if e.keysym in (
            "Left", "Right", "Up", "Down", "Home", "End", "Prior", "Next", "BackSpace", "Delete") else None, add="+")
        t.bind("<Control-Tab>", lambda e: self._insert_typed("\t"))
        for k, tag in (("b", "b"), ("i", "i"), ("u", "u")):
            t.bind("<Control-%s>" % k, lambda e, g=tag: self.toggle(g))
            t.bind("<Control-%s>" % k.upper(), lambda e, g=tag: self.toggle(g))

    # -------------------------------------------------- araç çubuğu
    def _btn(self, text, cmd, tip=None, width=None, font=None, fg=None):
        fg = fg or TEXT
        b = tk.Label(self.tb, text=text, bg=CARD, fg=fg, font=font or (FONT, 10), padx=6, pady=2,
                     cursor="hand2", width=width)
        self._place(b)
        b._on = False
        b.bind("<Enter>", lambda e: b.configure(bg=ACCENT_SOFT))
        b.bind("<Leave>", lambda e: b.configure(bg=ACCENT_SOFT if b._on else CARD))
        b.bind("<Button-1>", lambda e: cmd())
        if tip:
            _Tip(b, tip)
        return b

    def _place(self, w, sep=False):
        """Araç çubuğu öğeleri sığmazsa alt satıra geçer."""
        w._sep = sep
        self._items.append(w)

    def _reflow(self, _e=None):
        width = self.tb.winfo_width()
        if width <= 1 or width == getattr(self, "_flow_w", None):
            return
        self._flow_w = width
        rows, x = [[]], 0
        for w in self._items:
            ww = w.winfo_reqwidth() + (10 if w._sep else 2)
            if x + ww > width - 8 and rows[-1]:
                rows.append([])
                x = 0
            if w._sep and not rows[-1]:
                continue  # satır başında ayraç olmasın
            rows[-1].append(w)
            x += ww
        while len(self._rows) < len(rows):
            self._rows.append(tk.Frame(self.tb, bg=CARD))
        for w in self._items:
            w.pack_forget()
        for i, fr in enumerate(self._rows):
            if i < len(rows):
                fr.pack(fill="x", anchor="w")
                for w in rows[i]:
                    w.pack(in_=fr, side="left", padx=(4 if w._sep else 1), pady=2)
                    w.lift(fr)
            else:
                fr.pack_forget()

    def _sep(self):
        self._place(tk.Frame(self.tb, bg=BORDER, width=1, height=18), sep=True)

    def _build_toolbar(self):
        self._items, self._rows = [], []
        self.tb.bind("<Configure>", self._reflow)
        fams = set(tkfont.families(self))
        fam_list = [f for f in FAMILIES if f in fams] or [self.text.base_family]
        if self.text.base_family not in fam_list:
            fam_list.insert(0, self.text.base_family)
        self.fam_var = tk.StringVar(value=self.text.base_family)
        cb = ttk.Combobox(self.tb, textvariable=self.fam_var, values=fam_list, width=13, state="readonly")
        self._place(cb)
        cb.bind("<<ComboboxSelected>>", lambda e: self.set_family(self.fam_var.get()))
        _Tip(cb, "Yazı tipi")
        self.size_var = tk.StringVar(value=str(self.text.base_size))
        sb = ttk.Combobox(self.tb, textvariable=self.size_var, values=[str(s) for s in SIZES], width=3,
                          state="readonly")
        self._place(sb)
        sb.bind("<<ComboboxSelected>>", lambda e: self.set_size(int(self.size_var.get())))
        _Tip(sb, "Yazı boyutu")
        self._sep()
        self.tbtn = {
            "b": self._btn("K", lambda: self.toggle("b"), "Kalın (Ctrl+B)", 2, (FONT, 10, "bold")),
            "i": self._btn("E", lambda: self.toggle("i"), "İtalik (Ctrl+I)", 2, (FONT, 10, "italic")),
            "u": self._btn("A", lambda: self.toggle("u"), "Altı çizili (Ctrl+U)", 2, (FONT, 10, "underline")),
            "s": self._btn("Ü", lambda: self.toggle("s"), "Üstü çizili", 2, (FONT, 10, "overstrike")),
        }
        self._sep()
        self.fg_btn = self._color_btn("A", "fg", "Yazı rengi")
        self.bg_btn = self._color_btn("ab", "bg", "Boya (vurgu)")
        self._sep()
        self._btn("☰", self.toggle_bullets, "Madde işaretli liste", 2)
        self._btn("1.", self.toggle_numbers, "Numaralı liste", 2)
        self._btn("⇤", lambda: self.indent(-1), "Girintiyi azalt", 2)
        self._btn("⇥", lambda: self.indent(1), "Girintiyi artır", 2)
        self._sep()
        self._btn("▦ Tablo ekle", self.add_table, "Excel gibi tablo ekler. Excel'den kopyalanan hücreleri "
                  "yapıştırınca da tablo olur.", font=(FONT, 9, "bold"), fg=ACCENT)
        self._sep()
        self._btn("✉ Outlook'tan ekle", self.add_outlook, "Outlook'ta seçili iletiyi nota ekler. Outlook'ta "
                  "iletiyi Ctrl+C ile kopyalayıp burada Ctrl+V da yapabilirsiniz. Çift tıklayınca asıl ileti açılır.",
                  font=(FONT, 9, "bold"), fg=ACCENT)
        self._sep()
        self._btn("⌫ Biçimi temizle", self.clear_format, "Seçili yazının biçimini kaldırır", font=(FONT, 9),
                  fg=MUTED)

    def _color_btn(self, text, kind, tip):
        f = tk.Frame(self.tb, bg=CARD, cursor="hand2")
        self._place(f)
        main = tk.Label(f, text=text, bg=CARD, fg=TEXT, font=(FONT, 10, "bold"), padx=5, pady=0, cursor="hand2")
        main.pack(side="left")
        bar = tk.Frame(main, bg=self.last_fg if kind == "fg" else self.last_bg, height=3)
        bar.place(relx=0.1, rely=1.0, relwidth=0.8, anchor="sw")
        arrow = tk.Label(f, text="▾", bg=CARD, fg=SUBTLE, font=(FONT, 8), padx=1, cursor="hand2")
        arrow.pack(side="left", fill="y")
        main.bind("<Button-1>", lambda e: self.apply_color(kind, self.last_fg if kind == "fg" else self.last_bg))
        arrow.bind("<Button-1>", lambda e: self._palette(kind, f))
        for w in (main, arrow):
            w.bind("<Enter>", lambda e: [x.configure(bg=ACCENT_SOFT) for x in (main, arrow)])
            w.bind("<Leave>", lambda e: [x.configure(bg=CARD) for x in (main, arrow)])
        _Tip(main, tip + " (son renk)")
        _Tip(arrow, tip + " seç")
        f.bar = bar
        return f

    def _palette(self, kind, anchor):
        pop = tk.Toplevel(self)
        pop.overrideredirect(True)
        try:
            pop.attributes("-topmost", True)
        except tk.TclError:
            pass
        pop.configure(bg=BORDER)
        body = tk.Frame(pop, bg=CARD, padx=10, pady=8)
        body.pack(padx=1, pady=1)
        tk.Label(body, text="YAZI RENGİ" if kind == "fg" else "BOYA (VURGU)", bg=CARD, fg=MUTED,
                 font=(FONT, 8, "bold")).pack(anchor="w", pady=(0, 4))
        row = tk.Frame(body, bg=CARD)
        row.pack(anchor="w")
        colors = TEXT_COLORS if kind == "fg" else MARK_COLORS

        def choose(c):
            pop.destroy()
            self.apply_color(kind, c)

        for c in colors:
            sw = tk.Frame(row, bg=c or CARD, width=20, height=20, highlightthickness=1,
                          highlightbackground=mix(c or "#999999", "#000000", 0.15), cursor="hand2")
            sw.pack(side="left", padx=2)
            if c is None:
                tk.Label(sw, text="⃠", bg=CARD, fg="#e03131", font=(FONT, 9)).place(relx=.5, rely=.5, anchor="center")
                sw.winfo_children()[0].bind("<Button-1>", lambda e, c=c: choose(c))
            sw.bind("<Button-1>", lambda e, c=c: choose(c))

        def more():
            from tkinter import colorchooser
            pop.destroy()
            got = colorchooser.askcolor(parent=self, title="Renk seçin")
            if got and got[1]:
                self.apply_color(kind, got[1])

        lbl = tk.Label(body, text="Diğer renkler…", bg=CARD, fg=ACCENT, font=(FONT, 9), cursor="hand2")
        lbl.pack(anchor="w", pady=(6, 0))
        lbl.bind("<Button-1>", lambda e: more())
        pop.update_idletasks()
        pop.geometry("+%d+%d" % (anchor.winfo_rootx(), anchor.winfo_rooty() + anchor.winfo_height() + 2))
        pop.bind("<FocusOut>", lambda e: pop.destroy())
        pop.bind("<Escape>", lambda e: pop.destroy())
        pop.focus_force()
        self._pop = pop

    def flash(self, msg):
        if self._flash:
            self._flash(msg)

    def changed(self):
        if self.on_change:
            self.on_change()

    def table_focus(self, table):
        pass

    # -------------------------------------------------- seçim yardımcıları
    def _sel(self):
        try:
            return self.text.index("sel.first"), self.text.index("sel.last")
        except tk.TclError:
            return None

    def _all_have(self, tag, a, b):
        """[a, b) aralığındaki tüm karakterlerde etiket var mı?"""
        ranges = self.text.tag_ranges(tag)
        idx = a
        while self.text.compare(idx, "<", b):
            if tag not in self.text.tag_names(idx) and self.text.get(idx) not in "\n":
                return False
            idx = self.text.index(idx + "+1c")
        return bool(ranges)

    def _replace_prefixed(self, prefix, value, a, b):
        for t in self.text.tag_names():
            if t.startswith(prefix):
                self.text.tag_remove(t, a, b)
        if value is not None:
            tag = prefix + str(value)
            self.text.ensure_tag(tag)
            self.text.tag_add(tag, a, b)

    # -------------------------------------------------- biçim komutları
    def toggle(self, tag):
        sel = self._sel()
        if sel:
            a, b = sel
            if self._all_have(tag, a, b):
                self.text.tag_remove(tag, a, b)
            else:
                self.text.tag_add(tag, a, b)
            self.text.refresh_fonts(a + " linestart", b + " lineend")
        else:
            self.text.typing ^= {tag}
        self._update_toolbar()
        self.changed()
        self.text.focus_set()
        return "break"

    def _set_prefixed(self, prefix, value):
        sel = self._sel()
        tag = prefix + str(value) if value is not None else None
        if sel:
            self._replace_prefixed(prefix, value, *sel)
            self.text.refresh_fonts(sel[0] + " linestart", sel[1] + " lineend")
        self.text.typing = set(t for t in self.text.typing if not t.startswith(prefix))
        if tag:
            self.text.ensure_tag(tag)
            self.text.typing.add(tag)
        self._update_toolbar()
        self.changed()
        self.text.focus_set()

    def set_family(self, fam):
        self._set_prefixed("ff:", None if fam == self.text.base_family else fam)

    def set_size(self, size):
        self._set_prefixed("fs:", None if size == self.text.base_size else size)

    def apply_color(self, kind, color):
        if kind == "fg":
            self.last_fg = color or self.last_fg
            self.fg_btn.bar.configure(bg=self.last_fg)
            value = None if color in (None, TEXT_COLORS[0]) else color
        else:
            if color:
                self.last_bg = color
                self.bg_btn.bar.configure(bg=color)
            value = color
        self._set_prefixed(kind + ":", value)

    def clear_format(self):
        sel = self._sel()
        if sel:
            for t in self.text.tag_names():
                if is_attr(t) and not t.startswith("ind:"):
                    self.text.tag_remove(t, *sel)
            self.text.refresh_fonts(sel[0] + " linestart", sel[1] + " lineend")
        self.text.typing = set()
        self._update_toolbar()
        self.changed()
        self.text.focus_set()

    def _lines(self):
        sel = self._sel()
        a, b = sel if sel else (self.text.index("insert"), self.text.index("insert"))
        first, last = int(a.split(".")[0]), int(b.split(".")[0])
        if sel and b.endswith(".0") and last > first:
            last -= 1
        return list(range(first, last + 1))

    def toggle_bullets(self):
        lines = self._lines()
        all_on = all(self.text.get("%d.0" % n, "%d.2" % n) == BULLET for n in lines)
        for n in lines:
            self._strip_prefix(n)
            if not all_on:
                self.text.insert("%d.0" % n, BULLET, tuple(self.text.attrs_at("%d.0" % n)))
        self.changed()
        self.text.focus_set()

    def toggle_numbers(self):
        lines = self._lines()
        all_on = all(NUM_RE.match(self.text.get("%d.0" % n, "%d.0 lineend" % n)) for n in lines)
        for i, n in enumerate(lines, 1):
            self._strip_prefix(n)
            if not all_on:
                self.text.insert("%d.0" % n, "%d. " % i, tuple(self.text.attrs_at("%d.0" % n)))
        self.changed()
        self.text.focus_set()

    def _strip_prefix(self, n):
        line = self.text.get("%d.0" % n, "%d.0 lineend" % n)
        if line.startswith(BULLET):
            self.text.delete("%d.0" % n, "%d.2" % n)
        else:
            m = NUM_RE.match(line)
            if m:
                self.text.delete("%d.0" % n, "%d.%d" % (n, len(m.group(0))))

    def indent(self, step):
        for n in self._lines():
            a, b = "%d.0" % n, "%d.0 lineend+1c" % n
            cur = next((int(t[4:]) for t in self.text.tag_names(a) if t.startswith("ind:")), 0)
            new = max(0, min(5, cur + step))
            self._replace_prefixed("ind:", new or None, a, b)
        self.changed()
        self.text.focus_set()

    def add_outlook(self, check_clip=None):
        """Outlook'ta seçili iletileri imlecin olduğu yere ekler."""
        from . import outlook
        from tkinter import messagebox
        t = self.text
        top = self.winfo_toplevel()
        try:
            top.configure(cursor="watch")
            top.update_idletasks()
            msgs = outlook.selected_messages()
        except outlook.OutlookError as e:
            messagebox.showwarning("Outlook", str(e), parent=top)
            return
        finally:
            top.configure(cursor="")
        if check_clip and not any(m["subject"] and m["subject"] in check_clip for m in msgs):
            # Ctrl+C'den sonra Outlook'ta başka iletiye tıklanmış olabilir
            if not messagebox.askyesno("Outlook", "Outlook'ta şu an seçili ileti:\n\n“%s”\n\nBu ileti eklensin mi?"
                                       % msgs[0]["subject"], parent=top):
                return
        sel = self._sel()
        if sel:
            t.delete(*sel)
        for i, m in enumerate(msgs):
            if i:
                t.insert("insert", "\n")
            t.insert_mail(m, "insert")
        t.insert("insert", " ")
        t.focus_set()
        self.changed()
        self.flash("%d ileti nota eklendi. Çift tıklayınca Outlook'ta açılır." % len(msgs) if len(msgs) > 1
                   else "İleti nota eklendi. Çift tıklayınca Outlook'ta açılır.")

    def add_table(self):
        self.text.insert_table({"rows": [["", "", ""], ["", "", ""], ["", "", ""]], "header": True})
        self.changed()

    # -------------------------------------------------- yazma
    def _insert_typed(self, ch):
        t = self.text
        sel = self._sel()
        if sel:
            t.delete(*sel)
        idx = t.index("insert")
        tags = tuple(sorted(t.typing))
        t.insert(idx, ch, tags)
        if any(x in ("b", "i") or x.startswith(("ff:", "fs:")) for x in tags):
            t.refresh_fonts(idx, idx + "+%dc" % len(ch))
        t.see("insert")
        self.changed()
        return "break"

    def _key(self, e):
        ch = e.char
        if not ch or not ch.isprintable() or len(ch) != 1:
            return None
        if (e.state & 0x4) and not (e.state & 0x20000) and not (e.state & 0x8):
            return None  # Ctrl kısayolları (AltGr ile yazılan @, € vb. hariç)
        return self._insert_typed(ch)

    def _enter(self, e=None):
        """Listede Enter bir sonraki maddeyi açar; boş maddede Enter listeyi bitirir."""
        t = self.text
        line = t.get("insert linestart", "insert lineend")
        prefix = None
        if line.startswith(BULLET):
            prefix = BULLET
        else:
            m = NUM_RE.match(line)
            if m:
                prefix = "%d. " % (int(m.group(1)) + 1)
        if prefix is None:
            return self._insert_typed("\n")
        body = line[len(BULLET):] if line.startswith(BULLET) else line[len(NUM_RE.match(line).group(0)):]
        if not body.strip():
            t.delete("insert linestart", "insert lineend")
            return "break"
        ind = tuple(x for x in t.tag_names("insert linestart") if x.startswith("ind:"))
        self._insert_typed("\n")
        t.insert("insert", prefix, tuple(sorted(t.typing)) + ind)
        if ind:
            t.tag_add(ind[0], "insert linestart", "insert lineend+1c")
        return "break"

    def _paste(self, e=None):
        from . import outlook
        if self.paste_image():   # Win+Shift+S / PrtSc ile alınan ekran görüntüsü
            return "break"
        if outlook.clipboard_has_outlook():  # Outlook'ta Ctrl+C ile kopyalanan ileti
            try:
                clip = self.text.clipboard_get()
            except tk.TclError:
                clip = ""
            self.add_outlook(check_clip=clip)
            return "break"
        try:
            data = self.text.clipboard_get()
        except tk.TclError:
            return "break"
        grid = parse_grid(data)
        if grid and (len(grid) > 1 or len(grid[0]) > 1):
            sel = self._sel()
            if sel:
                self.text.delete(*sel)
            tbl = self.text.insert_table({"rows": grid, "header": True}, focus=False)
            tbl._auto_align()
            tbl.build()
            self.changed()
            self.flash("Excel'den yapıştırılan hücreler tablo olarak eklendi.")
            return "break"
        return self._insert_typed(data) if data else "break"

    def paste_image(self):
        """Panoda resim varsa nota ekler (veriler\\resimler klasörüne PNG kaydedilir). Eklendiyse True."""
        from . import resim
        photo = resim.clipboard_photo(self.text)
        if photo is None:
            return False
        try:
            name = resim.save_photo(photo)
        except (OSError, tk.TclError) as err:
            from tkinter import messagebox
            messagebox.showerror("Resim eklenemedi", "Ekran görüntüsü kaydedilemedi:\n%s" % err,
                                 parent=self.winfo_toplevel())
            return True
        t = self.text
        sel = self._sel()
        if sel:
            t.delete(*sel)
        t.insert_image({"file": name, "w": photo.width(), "h": photo.height()})
        t.see("insert")
        self.changed()
        self.flash("Ekran görüntüsü nota eklendi.")
        return True

    def _cursor_moved(self):
        t = self.text
        if t.compare("insert", ">", "1.0") and not self._sel():
            t.typing = set(x for x in t.attrs_at("insert-1c") if not x.startswith("ind:"))
        elif self._sel():
            t.typing = set(x for x in t.attrs_at("sel.first") if not x.startswith("ind:"))
        else:
            t.typing = set(x for x in t.attrs_at("insert") if not x.startswith("ind:"))
        self._update_toolbar()

    def _update_toolbar(self):
        ty = self.text.typing
        for tag, b in self.tbtn.items():
            b._on = tag in ty
            b.configure(bg=ACCENT_SOFT if b._on else CARD, fg=ACCENT if b._on else TEXT)
        fam = next((x[3:] for x in ty if x.startswith("ff:")), self.text.base_family)
        size = next((x[3:] for x in ty if x.startswith("fs:")), str(self.text.base_size))
        self.fam_var.set(fam)
        self.size_var.set(size)

    # -------------------------------------------------- dışarıya
    def load(self, note):
        if note.get("rich"):
            self.text.set_rich(note["rich"], note.get("body", ""))
        else:
            self.text.set_plain(note.get("body", ""))
        self.text.edit_reset()
        self.text.mark_set("insert", "1.0")
        self._cursor_moved()

    def clear(self):
        self.text.clear()
        self.text.edit_reset()
        self._update_toolbar()

    def plain(self):
        return self.text.plain()

    def rich(self):
        return self.text.dump_rich()

    def state(self):
        r = self.rich()
        return repr(r) if r else self.plain()


class _Tip:
    """Üzerine gelince küçük açıklama."""

    def __init__(self, widget, text):
        self.w, self.text, self.tip, self.job = widget, text, None, None
        widget.bind("<Enter>", self._enter, add="+")
        widget.bind("<Leave>", self._leave, add="+")
        widget.bind("<ButtonPress>", self._leave, add="+")

    def _enter(self, _e):
        self.job = self.w.after(600, self._show)

    def _leave(self, _e=None):
        if self.job:
            self.w.after_cancel(self.job)
            self.job = None
        if self.tip:
            self.tip.destroy()
            self.tip = None

    def _show(self):
        self.tip = tk.Toplevel(self.w)
        self.tip.overrideredirect(True)
        try:
            self.tip.attributes("-topmost", True)
        except tk.TclError:
            pass
        tk.Label(self.tip, text=self.text, bg=TIP_BG, fg="#ffffff", font=(FONT, 8), padx=6, pady=3,
                 wraplength=260, justify="left").pack()
        self.tip.geometry("+%d+%d" % (self.w.winfo_rootx(), self.w.winfo_rooty() + self.w.winfo_height() + 4))


def render_readonly(text_widget, note):
    """Ayrıntı görünümündeki salt okunur metne biçimli notu yazar. Biçim yoksa False döner."""
    rich = note.get("rich")
    if not rich or not rich.get("items"):
        return False
    t = text_widget
    if not isinstance(t, RichText):
        return False
    t.set_rich(rich, note.get("body", ""))
    return True
