"""Aylık takvim görünümü (Outlook takvimi gibi): her günde o günün notları."""

import tkinter as tk
from datetime import datetime, timedelta

from . import core, mali
from .widgets import ACCENT, ACCENT_SOFT, BORDER, CARD, FONT, MUTED, SUBTLE, TEXT, RoundButton, mix

MAX_CHIPS = 3        # bir günde gösterilecek en fazla not; fazlası "+N daha"
OTHER_MONTH = "#f7f8fa"
HOLIDAY_BG, HALF_BG, HOLIDAY_FG = "#fff0f0", "#fff7ef", "#c92a2a"


def chip_time(t, note):
    """Mali takvim notlarında saat yerine son gün işareti."""
    return "⚑" if note.get("mali") else t.strftime("%H:%M")


class CalendarView(tk.Frame):
    def __init__(self, parent, on_edit, on_new_at, on_move=None, on_mali=None):
        super().__init__(parent, bg=CARD)
        self.on_edit = on_edit          # on_edit(note_id)
        self.on_new_at = on_new_at      # on_new_at(date)
        self.on_move = on_move          # on_move(note_id, eski_zaman, yeni_gün) - sürükle-bırak
        self.cell_dates = {}            # gün kutusu -> tarih
        self.show_holidays = True       # resmi tatilleri işaretle
        self._drag = None
        today = datetime.now()
        self.year, self.month = today.year, today.month
        self.notes = []
        self._menus = []

        head = tk.Frame(self, bg=CARD)
        head.pack(fill="x", padx=12, pady=(10, 6))
        RoundButton(head, "‹", kind="secondary", pady=3, padx=10, command=lambda: self.move(-1)).pack(side="left")
        RoundButton(head, "›", kind="secondary", pady=3, padx=10, command=lambda: self.move(1)).pack(side="left", padx=4)
        RoundButton(head, "Bugün", kind="ghost", pady=3, command=self.go_today).pack(side="left", padx=(4, 12))
        self.title = tk.Label(head, text="", bg=CARD, fg=TEXT, font=(FONT, 13, "bold"))
        self.title.pack(side="left")
        if on_mali:
            RoundButton(head, "Mali takvim", kind="soft", pady=3, command=on_mali).pack(side="right")

        self.grid_frame = tk.Frame(self, bg=BORDER)
        self.grid_frame.pack(fill="both", expand=True, padx=12, pady=(0, 12))
        for c in range(7):
            self.grid_frame.columnconfigure(c, weight=1, uniform="gun")
            tk.Label(self.grid_frame, text=core.DAY_NAMES[c], bg=CARD, fg=MUTED, font=(FONT, 9, "bold"),
                     anchor="w", padx=8, pady=4, width=1).grid(row=0, column=c, sticky="nsew", padx=(0, 1), pady=(0, 1))
        for r in range(1, 7):
            self.grid_frame.rowconfigure(r, weight=1, uniform="hafta")
        self.cells = []

    # ------------------------------------------------------------ gezinme
    def move(self, step):
        m = self.month - 1 + step
        self.year, self.month = self.year + m // 12, m % 12 + 1
        self.render()

    def go_today(self):
        today = datetime.now()
        self.year, self.month = today.year, today.month
        self.render()

    # -------------------------------------------------------------- çizim
    def set_notes(self, notes):
        self.notes = notes
        self.render()

    def render(self):
        for w in self.cells:
            w.destroy()
        self.cells = []
        self.cell_dates = {}
        self.title.configure(text="%s %d" % (core.MONTHS[self.month - 1], self.year))
        days = core.month_grid(self.year, self.month)
        start, end = days[0], days[-1] + timedelta(days=1)

        by_day = {}
        for n in self.notes:
            for t in core.occurrences_in_range(n, start, end):
                by_day.setdefault(t.date(), []).append((t, n))
        for items in by_day.values():
            items.sort(key=lambda x: x[0])

        today = datetime.now().date()
        for i, day in enumerate(days):
            r, c = divmod(i, 7)
            in_month = day.month == self.month
            is_today = day.date() == today
            hol = mali.holiday_on(day.date()) if self.show_holidays else None
            bg = ACCENT_SOFT if is_today else (CARD if in_month else OTHER_MONTH)
            if hol and not is_today:
                bg = HALF_BG if hol[2] else HOLIDAY_BG
            cell = tk.Frame(self.grid_frame, bg=bg, width=1, height=1)
            cell.grid(row=r + 1, column=c, sticky="nsew", padx=(0, 1), pady=(0, 1))
            cell.pack_propagate(False)
            self.cells.append(cell)
            self.cell_dates[cell] = day.date()
            cell._bg = bg

            top = tk.Frame(cell, bg=bg)
            top.pack(fill="x")
            label = str(day.day)
            if day.day == 1:
                label = "%d %s" % (day.day, core.MONTHS[day.month - 1][:3])
            tk.Label(top, text=label, bg=ACCENT if is_today else bg, fg="#ffffff" if is_today else
                     (HOLIDAY_FG if hol and not hol[2] else (TEXT if in_month else SUBTLE)), font=(FONT, 10, "bold" if is_today or day.day == 1 else "normal"),
                     padx=6 if is_today else 4).pack(side="left", padx=4, pady=2)
            plus = tk.Label(top, text="⊕", bg=bg, fg=mix(ACCENT, bg, 0.5), font=(FONT, 11), cursor="hand2")
            plus.pack(side="right", padx=4)
            plus.bind("<Button-1>", lambda e, d=day.date(): self.on_new_at(d))
            plus.bind("<Enter>", lambda e, p=plus: p.configure(fg=ACCENT))
            plus.bind("<Leave>", lambda e, p=plus, b=bg: p.configure(fg=mix(ACCENT, b, 0.5)))
            cell.bind("<Double-Button-1>", lambda e, d=day.date(): self.on_new_at(d))
            if hol:  # tatilin adı gün numarasının altında
                name = ("≈ " + hol[1].replace(mali.ESTIMATE_NOTE, "")) if mali.ESTIMATE_NOTE in hol[1] else hol[1]
                tk.Label(cell, text=name, bg=bg, fg=MUTED if hol[2] else HOLIDAY_FG, font=(FONT, 8),
                         anchor="w", width=1, padx=6).pack(fill="x")

            items = by_day.get(day.date(), [])
            for t, n in items[:MAX_CHIPS]:
                self._chip(cell, t, n)
            if len(items) > MAX_CHIPS:  # gün numarasının yanında, hep görünür
                more = tk.Label(top, text="+%d daha" % (len(items) - MAX_CHIPS), bg=bg, fg=ACCENT,
                                font=(FONT, 8, "bold"), cursor="hand2")
                more.pack(side="left", padx=2)
                more.bind("<Button-1>", lambda e, it=items: self._more_menu(e, it))

    def _chip(self, cell, t, n):
        color = core.PRIORITY_COLOR.get(n.get("priority"), ACCENT)
        done = bool(n.get("done"))
        # Kırmızı: sadece henüz kapatılmamış (gecikmiş) hatırlatma
        late = not done and n.get("next_at") and t == core.from_iso(n["next_at"]) and t <= datetime.now()
        bg = mix(color, CARD, 0.6 if not done else 0.9)
        chip = tk.Frame(cell, bg=bg, cursor="hand2")
        chip.pack(fill="x", padx=4, pady=1)
        tk.Frame(chip, bg=SUBTLE if done else color, width=3).pack(side="left", fill="y")
        text = "%s %s" % (chip_time(t, n), n.get("title") or "(Başlıksız)")
        if core.is_repeating(n) and not n.get("mali"):
            text += " ↻"
        lbl = tk.Label(chip, text=text, bg=bg, fg=SUBTLE if done else ("#c92a2a" if late else TEXT),
                       font=(FONT, 8, "overstrike" if done else "normal"), anchor="w", width=1, padx=4)
        lbl.pack(side="left", fill="x", expand=True)
        for w in (chip, lbl):  # kısa tıklama: düzenle; basılı tutup çekme: başka güne taşı
            w.bind("<ButtonPress-1>", lambda e, nn=n, tt=t, tx=text: self._press(e, nn, tt, tx))
            w.bind("<B1-Motion>", self._motion)
            w.bind("<ButtonRelease-1>", self._release)

    # ------------------------------------------------------ sürükle-bırak
    def _press(self, e, note, when, text):
        self._drag = {"note": note, "when": when, "text": text, "x": e.x_root, "y": e.y_root,
                      "ghost": None, "target": None}

    def _cell_at(self, x, y):
        w = self.winfo_containing(x, y)
        while w is not None and w not in self.cell_dates:
            w = getattr(w, "master", None)
        return w

    def _highlight(self, cell, on):
        """Sürüklenirken üzerine gelinen günün zeminini boyar (not etiketlerine dokunmaz)."""
        if cell is None or not cell.winfo_exists():
            return
        hi = mix(ACCENT, CARD, 0.75)
        old, new = (cell._bg, hi) if on else (hi, cell._bg)
        stack = [cell]
        while stack:
            w = stack.pop()
            if w.cget("bg") == old and w.cget("cursor") != "hand2":
                w.configure(bg=new)
                stack.extend(w.winfo_children())

    def _motion(self, e):
        d = self._drag
        if not d:
            return
        if d["ghost"] is None:
            if abs(e.x_root - d["x"]) + abs(e.y_root - d["y"]) < 6:
                return  # henüz sürükleme değil, tıklama olabilir
            g = tk.Toplevel(self)
            g.overrideredirect(True)
            try:
                g.attributes("-topmost", True)
                g.attributes("-alpha", 0.9)
            except tk.TclError:
                pass
            tk.Label(g, text="⇢ " + d["text"], bg=ACCENT, fg="#ffffff", font=(FONT, 9, "bold"),
                     padx=8, pady=3).pack()
            d["ghost"] = g
        d["ghost"].geometry("+%d+%d" % (e.x_root + 12, e.y_root + 8))
        cell = self._cell_at(e.x_root, e.y_root)
        if cell is not d["target"]:
            self._highlight(d["target"], False)
            self._highlight(cell, True)
            d["target"] = cell

    def _release(self, e):
        d, self._drag = self._drag, None
        if not d:
            return
        if d["ghost"] is None:  # sürüklenmedi: normal tıklama
            self.on_edit(d["note"]["id"])
            return
        d["ghost"].destroy()
        self._highlight(d["target"], False)
        cell = self._cell_at(e.x_root, e.y_root)
        if cell is not None and self.on_move:
            new_day = self.cell_dates[cell]
            if new_day != d["when"].date():
                self.on_move(d["note"]["id"], d["when"], new_day)

    def _more_menu(self, event, items):
        m = tk.Menu(self, tearoff=0)
        for t, n in items:
            m.add_command(label="%s  %s" % (chip_time(t, n), n.get("title") or "(Başlıksız)"),
                          command=lambda i=n["id"]: self.on_edit(i))
        self._menus = [m]
        m.tk_popup(event.x_root, event.y_root)
