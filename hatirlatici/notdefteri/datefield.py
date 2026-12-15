"""Tarih ve saat kutuları: sadece rakam yazılır, ayraçlar sabittir, rakamlar kaymaz.

Kutuya tıklayınca (ya da Tab ile gelince) tarih için Türkçe takvim, saat için 15 dakikalık
saat listesi açılır. Takvimden seçmek zorunlu değildir; rakam yazmaya devam edilebilir.
"""

import calendar
import re
import tkinter as tk
from datetime import date, datetime, timedelta
from tkinter import font as tkfont
from tkinter import ttk

from . import core
from .widgets import (ACCENT, ACCENT_SOFT, BAD_FIELD, BORDER, CARD, DANGER, FONT, HOLIDAY_BG, HOLIDAY_FG, LINE,
                      MUTED, SUBTLE, TEXT, mix)

MASKS = {"date": "gg.aa.yyyy", "time": "ss:dd"}
SEPARATORS = ".,/-: "


def _setup_styles(widget):
    style = ttk.Style(widget)
    for name in ("Bad.TEntry",):
        style.configure(name, fieldbackground=BAD_FIELD, background=CARD, bordercolor=DANGER,
                        lightcolor=DANGER, darkcolor=DANGER, padding=(8, 5), insertcolor=TEXT)
        style.map(name, bordercolor=[("focus", DANGER)], lightcolor=[("focus", DANGER)],
                  darkcolor=[("focus", DANGER)])


class MaskedField(ttk.Entry):
    """kind: "date" (gg.aa.yyyy) ya da "time" (ss:dd)."""
    open_fields = set()

    def __init__(self, parent, var, kind, on_complete=None, picker=True, **kw):
        self.kind = kind
        self._tr_skip = True  # sadece rakam alır
        self.mask = MASKS[kind]
        self.slots = [i for i, ch in enumerate(self.mask) if ch not in SEPARATORS]
        self.digits = [None] * len(self.slots)
        super().__init__(parent, textvariable=var, width=11 if kind == "date" else 6, **kw)
        self.var = var
        self.on_complete = on_complete       # alan dolunca (ör. tarihten saate geç)
        self.on_change = []                  # her değişiklikte çağrılır
        self.use_picker = picker
        self.picker = None
        self._close_job = None
        self._internal = False
        _setup_styles(self)
        self._font = tkfont.Font(family=FONT, size=10)
        self.hint = tk.Label(self, text="", bg=CARD, fg=SUBTLE, font=self._font, bd=0, padx=0, pady=0,
                             cursor="xterm")
        self.hint.bind("<Button-1>", self._hint_click)
        var.trace_add("write", self._from_var)
        self.bind("<KeyPress>", self._key)
        self.bind("<<Paste>>", self._paste)
        self.bind("<<Cut>>", self._cut)
        self.bind("<FocusIn>", self._focus_in, add="+")
        self.bind("<FocusOut>", self._focus_out, add="+")
        self.bind("<ButtonRelease-1>", lambda e: self.open_picker(), add="+")
        self.bind("<Configure>", lambda e: self._update_hint(), add="+")
        self.bind("<Destroy>", lambda e: self.close_picker(), add="+")
        self.bind("<Unmap>", lambda e: self.close_picker(), add="+")
        self._from_var()

    # ------------------------------------------------------------ durum
    def text(self):
        filled = [i for i, d in enumerate(self.digits) if d is not None]
        if not filled:
            return ""
        end = self.slots[filled[-1]] + 1
        if end < len(self.mask) and self.mask[end] in SEPARATORS:
            end += 1  # grup bittiyse ayraç da görünsün, imleç sonraki gruba geçsin
        out = []
        for i in range(end):
            if i in self.slots:
                d = self.digits[self.slots.index(i)]
                out.append(d if d is not None else "_")
            else:
                out.append(self.mask[i])
        return "".join(out)

    def is_complete(self):
        return all(d is not None for d in self.digits)

    def problem(self):
        t = self.var.get()
        return core.date_problem(t) if self.kind == "date" else core.time_problem(t)

    def _render(self, cursor=None):
        new = self.text()
        if self.var.get() != new:
            self._internal = True
            try:
                self.var.set(new)
            finally:
                self._internal = False
        if cursor is not None:
            self.icursor(min(cursor, len(new)))
        self._after_change()

    def _after_change(self):
        complete = self.is_complete()
        self.configure(style="Bad.TEntry" if complete and self.problem() else "TEntry")
        self._update_hint()
        if self.picker is not None:
            self.picker.follow()
        for fn in self.on_change:
            fn()

    def _from_var(self, *_):
        """Değer dışarıdan değiştiyse (not açıldı, hızlı düğme) rakamları ondan al."""
        if self._internal:
            return
        raw = self.var.get().strip()
        groups = [len(g) for g in re.split("[%s]" % re.escape(SEPARATORS), self.mask)]
        parts = re.split(r"[.,/\-: ]", raw)
        digits = []
        if len(parts) > 1:
            for gi, size in enumerate(groups):
                p = parts[gi] if gi < len(parts) else ""
                if p.isdigit() and len(p) < size and gi < len(parts) - 1:
                    p = p.zfill(size)  # 9.11.2026 -> 09.11.2026
                p = p[:size]
                digits += [c if c.isdigit() else None for c in p] + [None] * (size - len(p))
        else:
            digits = [c for c in raw if c.isdigit()]
        digits = (digits + [None] * len(self.slots))[:len(self.slots)]
        self.digits = digits
        if self.var.get() != self.text():
            self.after_idle(lambda: self._render(cursor=len(self.text())))
        else:
            self._after_change()

    # ------------------------------------------------------------ yazma
    def _slot_at_or_after(self, pos):
        for i, p in enumerate(self.slots):
            if p >= pos:
                return i
        return None

    def _slot_before(self, pos):
        found = None
        for i, p in enumerate(self.slots):
            if p < pos:
                found = i
        return found

    def _clear_selection(self):
        if not self.selection_present():
            return None
        a, b = self.index("sel.first"), self.index("sel.last")
        for i, p in enumerate(self.slots):
            if a <= p < b:
                self.digits[i] = None
        self.selection_clear()
        return a

    def _key(self, e):
        ks, ch = e.keysym, e.char
        if ks == "Escape":
            if self.picker is not None:
                self.close_picker()
                return "break"
            return None
        if ks in ("Down",) and self.picker is None:
            self.open_picker()
            return "break"
        ctrl = bool(e.state & 0x4) and not (e.state & 0x20000)  # AltGr değil
        if ctrl or ks in ("Tab", "ISO_Left_Tab", "Return", "KP_Enter", "Left", "Right", "Home", "End",
                          "Up", "Down", "Shift_L", "Shift_R", "Control_L", "Control_R"):
            return None
        if ks == "BackSpace":
            start = self._clear_selection()
            if start is not None:
                self._render(cursor=start)
                return "break"
            i = self._slot_before(self.index("insert"))
            if i is not None:
                self.digits[i] = None
                self._render(cursor=self.slots[i])
            return "break"
        if ks == "Delete":
            start = self._clear_selection()
            cur = self.index("insert") if start is None else start
            if start is None:
                i = self._slot_at_or_after(cur)
                if i is not None:
                    self.digits[i] = None
            self._render(cursor=cur)
            return "break"
        if ch.isdigit() and len(ch) == 1:
            self.type_digit(ch)
            return "break"
        if ch and ch in SEPARATORS:
            self._jump_group()
            return "break"
        if ch and ch.isprintable():
            return "break"  # harf ve işaret kabul edilmez
        return None

    def type_digit(self, ch):
        start = self._clear_selection()
        cur = self.index("insert") if start is None else start
        i = self._slot_at_or_after(cur)
        if i is None:
            return
        pad_first = (self.kind == "date" and ((i == 0 and ch > "3") or (i == 2 and ch > "1"))) or \
                    (self.kind == "time" and i == 0 and ch > "2")
        if pad_first:  # 5 -> 05 (gün 4-9, ay 2-9, saat 3-9 ile başlayamaz)
            self.digits[i] = "0"
            i += 1
        self.digits[i] = ch
        nxt = self.slots[i + 1] if i + 1 < len(self.slots) else len(self.mask)
        self._render(cursor=nxt)
        if self.is_complete() and i == len(self.slots) - 1 and not self.problem() and self.on_complete:
            self.after_idle(self.on_complete)

    def _jump_group(self):
        """'9.' -> '09.' : tek haneli grubu tamamlayıp sonraki gruba geçer."""
        i = self._slot_before(self.index("insert"))
        if i is None:
            return
        pos = self.slots[i]
        first_of_group = pos == 0 or self.mask[pos - 1] in SEPARATORS
        second_exists = i + 1 < len(self.slots) and self.slots[i + 1] == pos + 1
        if first_of_group and second_exists and self.digits[i] is not None and self.digits[i + 1] is None:
            self.digits[i], self.digits[i + 1] = "0", self.digits[i]
            pos += 1
        self._render(cursor=pos + 2)

    def _paste(self, _e=None):
        try:
            data = self.clipboard_get()
        except tk.TclError:
            return "break"
        data = data.strip()
        if any(s in data for s in SEPARATORS[:-1]):
            self.var.set(data)  # 9.11.2026 gibi tam değer
        else:
            for ch in data:
                if ch.isdigit():
                    self.type_digit(ch)
        return "break"

    def _cut(self, _e=None):
        if self.selection_present():
            self.clipboard_clear()
            self.clipboard_append(self.selection_get())
            start = self._clear_selection()
            self._render(cursor=start)
        return "break"

    # ---------------------------------------------------- soluk kalıp
    def _update_hint(self):
        t = self.var.get()
        rest = self.mask[len(t):]
        if not rest or str(self.cget("state")) == "disabled":
            self.hint.place_forget()
            return
        try:
            if t:
                b = self.bbox(len(t) - 1)
                x = b[0] + b[2]
            else:
                x = self.bbox(0)[0] if self.bbox(0) else 9
        except tk.TclError:
            return
        style = str(self.cget("style") or "TEntry")
        self.hint.configure(text=rest, bg=BAD_FIELD if style == "Bad.TEntry" else CARD)
        self.hint.place(x=x + 1, rely=0.5, anchor="w")

    def _hint_click(self, _e):
        self.focus_set()
        self.icursor(len(self.var.get()))
        self.open_picker()

    # ------------------------------------------------- açılır pencere
    def _focus_in(self, _e=None):
        if self._close_job:
            self.after_cancel(self._close_job)
            self._close_job = None
        self.open_picker()

    def _focus_out(self, _e=None):
        if self._close_job:
            self.after_cancel(self._close_job)
        self._close_job = self.after(180, self._maybe_close)

    def _maybe_close(self):
        self._close_job = None
        try:
            f = self.focus_get()
        except (tk.TclError, KeyError):
            f = None
        if f is self:
            return
        self.close_picker()

    def keep_open(self):
        """Açılır pencereye tıklanınca kapanmasın; odak kutuda kalsın."""
        if self._close_job:
            self.after_cancel(self._close_job)
            self._close_job = None
        self.focus_set()

    def open_picker(self):
        if not self.use_picker or self.picker is not None or str(self.cget("state")) == "disabled":
            return
        for other in list(MaskedField.open_fields):  # aynı anda tek açılır pencere
            if other is not self:
                other.close_picker()
        cls = DatePicker if self.kind == "date" else TimePicker
        self.picker = cls(self)
        MaskedField.open_fields.add(self)

    def close_picker(self):
        MaskedField.open_fields.discard(self)
        p, self.picker = self.picker, None
        if p is not None:
            try:
                p.destroy()
            except tk.TclError:
                pass

    def pick(self, value):
        """Takvimden/listeden seçilen değer."""
        self.var.set(value)
        self.close_picker()
        self.focus_set()
        self.icursor("end")
        if self.on_complete:
            self.after_idle(self.on_complete)


class _Picker(tk.Toplevel):
    def __init__(self, field):
        super().__init__(field)
        self.field = field
        self.overrideredirect(True)
        try:
            self.attributes("-topmost", True)
        except tk.TclError:
            pass
        self.configure(bg=BORDER)
        self.body = tk.Frame(self, bg=CARD, padx=10, pady=10)
        self.body.pack(padx=1, pady=1)
        self.bind_all_children = []
        self.build()
        self.place_near()
        top = field.winfo_toplevel()
        self._cfg = top.bind("<Configure>", lambda e: self.place_near(), add="+")
        self.bind("<Destroy>", self._unbind)

    def _unbind(self, e):
        if e.widget is self:
            try:
                self.field.winfo_toplevel().unbind("<Configure>", self._cfg)
            except tk.TclError:
                pass

    def place_near(self):
        try:
            if not self.winfo_exists():
                return
            self.update_idletasks()
            f = self.field
            x, y = f.winfo_rootx(), f.winfo_rooty() + f.winfo_height() + 2
            w, h = self.winfo_reqwidth(), self.winfo_reqheight()
            sw, sh = f.winfo_screenwidth(), f.winfo_screenheight()
            if y + h > sh - 40:
                y = f.winfo_rooty() - h - 2
            x = max(0, min(x, sw - w))
            self.geometry("+%d+%d" % (x, y))
            self.lift()
        except tk.TclError:
            pass

    def clickable(self, w, fn):
        w.bind("<ButtonPress-1>", lambda e: self.field.keep_open())
        w.bind("<ButtonRelease-1>", lambda e: fn())
        w.configure(cursor="hand2")

    def follow(self):
        pass


class DatePicker(_Picker):
    def build(self):
        today = date.today()
        cur = core.parse_date(self.field.var.get()) if not self.field.problem() else None
        self.selected = cur
        base = cur or today
        self.year, self.month = base.year, base.month
        head = tk.Frame(self.body, bg=CARD)
        head.pack(fill="x", pady=(0, 6))
        for txt, step, side in (("‹", -1, "left"), ("›", 1, "right")):
            b = tk.Label(head, text=txt, bg=CARD, fg=MUTED, font=(FONT, 12, "bold"), width=2,
                         highlightthickness=1, highlightbackground=BORDER)
            b.pack(side=side)
            self.clickable(b, lambda s=step: self.move(s))
        self.title = tk.Label(head, text="", bg=CARD, fg=TEXT, font=(FONT, 11, "bold"))
        self.title.pack(side="left", expand=True)
        self.grid_frame = tk.Frame(self.body, bg=CARD)
        self.grid_frame.pack()
        quick = tk.Frame(self.body, bg=CARD)
        quick.pack(fill="x", pady=(8, 0))
        tk.Frame(quick, bg=LINE, height=1).pack(fill="x", pady=(0, 8))
        month_end = date(today.year, today.month, calendar.monthrange(today.year, today.month)[1])
        for txt, d in (("Bugün", today), ("Yarın", today + timedelta(days=1)),
                       ("Haftaya", today + timedelta(days=7)), ("Ay sonu", month_end)):
            b = tk.Label(quick, text=txt, bg=ACCENT_SOFT, fg=ACCENT, font=(FONT, 9), padx=7, pady=3)
            b.pack(side="left", padx=(0, 5))
            self.clickable(b, lambda d=d: self.choose(d))
        self.render()

    def move(self, step):
        m = self.month - 1 + step
        self.year, self.month = self.year + m // 12, m % 12 + 1
        self.render()

    def follow(self):
        """Elle yazılan tarih tamamlanınca takvim o güne gider."""
        if self.field.is_complete() and not self.field.problem():
            d = core.parse_date(self.field.var.get())
            self.selected = d
            self.year, self.month = d.year, d.month
            self.render()

    def choose(self, d):
        self.field.pick(d.strftime("%d.%m.%Y"))

    def render(self):
        from . import mali
        for w in self.grid_frame.winfo_children():
            w.destroy()
        self.title.configure(text="%s %d" % (core.MONTHS[self.month - 1], self.year))
        for c, name in enumerate(core.DAY_SHORT):
            tk.Label(self.grid_frame, text=name, bg=CARD, fg=SUBTLE, font=(FONT, 8, "bold"), width=4).grid(
                row=0, column=c, pady=(0, 2))
        today = date.today()
        for i, day in enumerate(core.month_grid(self.year, self.month)):
            d = day.date() if isinstance(day, datetime) else day
            r, c = divmod(i, 7)
            other = d.month != self.month
            hol = mali.holiday_on(d)
            bg, fg, font = CARD, TEXT, (FONT, 9)
            if c >= 5:
                fg = SUBTLE
            if hol and not hol[2]:
                bg, fg = HOLIDAY_BG, HOLIDAY_FG
            if other:
                fg = mix(fg, CARD, 0.55)
            if d == self.selected:
                bg, fg, font = ACCENT, "#ffffff", (FONT, 9, "bold")
            lbl = tk.Label(self.grid_frame, text=str(d.day), bg=bg, fg=fg, font=font, width=4, pady=3,
                           highlightthickness=1,
                           highlightbackground=ACCENT if d == today and d != self.selected else bg)
            lbl.grid(row=r + 1, column=c, padx=1, pady=1)
            self.clickable(lbl, lambda d=d: self.choose(d))
        self.place_near()


class TimePicker(_Picker):
    ROWS = 7

    def build(self):
        t = core.parse_time(self.field.var.get()) if not self.field.problem() else None
        self.selected = t.strftime("%H:%M") if t else None
        tk.Label(self.body, text="Saat seçin ya da yazın", bg=CARD, fg=SUBTLE, font=(FONT, 8)).pack(
            anchor="w", pady=(0, 4))
        box = tk.Frame(self.body, bg=CARD)
        box.pack()
        self.canvas = tk.Canvas(box, bg=CARD, highlightthickness=0, width=1, height=1)
        sb = ttk.Scrollbar(box, orient="vertical", command=self.canvas.yview)
        self.canvas.configure(yscrollcommand=sb.set)
        self.canvas.pack(side="left")
        sb.pack(side="right", fill="y")
        inner = tk.Frame(self.canvas, bg=CARD)
        self.canvas.create_window(0, 0, window=inner, anchor="nw")
        self.cells = {}
        for h in range(24):
            for q in range(4):
                txt = "%02d:%02d" % (h, q * 15)
                sel = txt == self.selected
                lbl = tk.Label(inner, text=txt, bg=ACCENT if sel else CARD, fg="#ffffff" if sel else TEXT,
                               font=(FONT, 9, "bold" if sel else "normal"), width=6, pady=3)
                lbl.grid(row=h, column=q, padx=1, pady=1)
                self.clickable(lbl, lambda v=txt: self.field.pick(v))
                lbl.bind("<Enter>", lambda e, w=lbl, s=sel: s or w.configure(bg=ACCENT_SOFT))
                lbl.bind("<Leave>", lambda e, w=lbl, s=sel: s or w.configure(bg=CARD))
                lbl.bind("<MouseWheel>", self._wheel)
                lbl.bind("<Button-4>", lambda e: self.canvas.yview_scroll(-1, "units"))
                lbl.bind("<Button-5>", lambda e: self.canvas.yview_scroll(1, "units"))
                self.cells[txt] = lbl
        inner.update_idletasks()
        row_h = inner.winfo_reqheight() / 24.0
        self.canvas.configure(width=inner.winfo_reqwidth(), height=int(row_h * self.ROWS),
                              scrollregion=(0, 0, inner.winfo_reqwidth(), inner.winfo_reqheight()),
                              yscrollincrement=max(1, int(row_h)))
        start = (t.hour if t else max(0, datetime.now().hour)) - 1
        self.canvas.yview_moveto(max(0, start) / 24.0)

    def _wheel(self, e):
        self.canvas.yview_scroll(-2 if e.delta > 0 else 2, "units")
