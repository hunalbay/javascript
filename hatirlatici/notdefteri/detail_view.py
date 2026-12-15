"""Notu görüntüleme alanı: listede bir nota tıklayınca altta notun tamamı gösterilir (salt okunur)."""

import tkinter as tk
from datetime import datetime
from tkinter import ttk

from . import core
from .widgets import ACCENT, BORDER, CARD, FIELD, FONT, MUTED, SUBTLE, TEXT, RoundButton, mix, tone

DONE_GREEN = "#2f9e44"


class DetailView(tk.Frame):
    def __init__(self, parent, on_edit, on_done, on_skip, on_close, on_delete=None):
        super().__init__(parent, bg=CARD)
        self.on_edit, self.on_done, self.on_skip, self.on_close = on_edit, on_done, on_skip, on_close
        self.on_delete = on_delete
        self.note_id = None

        inner = tk.Frame(self, bg=CARD)
        inner.pack(fill="both", expand=True, padx=20, pady=14)

        top = tk.Frame(inner, bg=CARD)
        top.pack(fill="x")
        close = tk.Label(top, text="✕", bg=CARD, fg=SUBTLE, font=(FONT, 12), cursor="hand2", padx=4)
        close.pack(side="right", anchor="n")
        close.bind("<Button-1>", lambda e: self.on_close())
        close.bind("<Enter>", lambda e: close.configure(fg=TEXT))
        close.bind("<Leave>", lambda e: close.configure(fg=SUBTLE))
        self.pill = tk.Label(top, text="", font=(FONT, 9, "bold"), padx=10, pady=2)
        self.pill.pack(side="right", anchor="n", padx=(8, 10), pady=4)
        tk.Label(top, text="NOTU GÖRÜNTÜLE", bg=CARD, fg=MUTED, font=(FONT, 8, "bold")).pack(anchor="w")
        self.title = tk.Label(top, text="", bg=CARD, fg=TEXT, font=(FONT, 15, "bold"), anchor="w", justify="left")
        self.title.pack(fill="x")
        top.bind("<Configure>", lambda e: self.title.configure(wraplength=max(200, e.width - 160)))

        self.info = tk.Frame(inner, bg=CARD)
        self.info.pack(fill="x", pady=(6, 0))

        tk.Frame(inner, bg=BORDER, height=1).pack(fill="x", pady=(10, 10))

        foot = tk.Frame(inner, bg=CARD)  # düğmeler: yer daralırsa önce metin alanı küçülsün
        foot.pack(side="bottom", fill="x", pady=(12, 0))
        RoundButton(foot, "✎  Düzenle", kind="primary", bold=True, padx=18, pady=7,
                    command=lambda: self.note_id and self.on_edit(self.note_id)).pack(side="left")
        self.skip_btn = RoundButton(foot, "✓  Bu seferki yapıldı", kind="secondary", pady=7,
                                    command=lambda: self.note_id and self.on_skip(self.note_id))
        self.done_btn = RoundButton(foot, "✓  Tamamlandı", kind="secondary", pady=7,
                                    command=lambda: self.note_id and self.on_done(self.note_id))
        self.done_btn.pack(side="left", padx=8)
        RoundButton(foot, "Kapat", kind="ghost", pady=7, command=self.on_close).pack(side="right")
        if on_delete:  # silmeden önce onay sorulur
            RoundButton(foot, "Sil", kind="danger", pady=7,
                        command=lambda: self.note_id and self.on_delete(self.note_id)).pack(side="right", padx=(0, 8))

        self.meta = tk.Label(inner, text="", bg=CARD, fg=SUBTLE, font=(FONT, 8), anchor="w")
        self.meta.pack(side="bottom", fill="x", pady=(8, 0))

        tf = tk.Frame(inner, bg=CARD)
        tf.pack(fill="both", expand=True)
        from .richtext import RichText
        self.text = RichText(tf, readonly=True, wrap="word", relief="flat", bg=FIELD, fg=TEXT, font=(FONT, 11),
                            highlightthickness=1, highlightbackground=BORDER, padx=12, pady=10, height=6,
                            cursor="arrow", spacing1=2, spacing3=2)
        sb = ttk.Scrollbar(tf, orient="vertical", command=self.text.yview)
        self.text.configure(yscrollcommand=sb.set)
        self.text.pack(side="left", fill="both", expand=True)
        sb.pack(side="left", fill="y")
        self.text.tag_configure("empty", foreground=SUBTLE, font=(FONT, 10, "italic"))
        # Salt okunur ama seçilip kopyalanabilir
        self.text.bind("<Key>", lambda e: None if (e.state & 0x4 and e.keysym.lower() in ("c", "a")) else "break")
        self.text.bind("<<Paste>>", lambda e: "break")
        self.text.bind("<<Cut>>", lambda e: "break")

    def _chip(self, text, fg=None, bg=None, bold=False):
        fg = fg or MUTED
        lbl = tk.Label(self.info, text=text, bg=bg or CARD, fg=fg, font=(FONT, 9, "bold" if bold else "normal"),
                       padx=6 if bg else 0)
        lbl.pack(side="left", padx=(0, 12))

    def show(self, note, now=None):
        now = now or datetime.now()
        self.note_id = note["id"]
        color = core.PRIORITY_COLOR.get(note.get("priority"), ACCENT)
        self.pill.configure(text=core.PRIORITY_NAME.get(note.get("priority"), "Normal"), fg=tone(color),
                            bg=mix(color, CARD, 0.86))
        done = bool(note.get("done"))
        self.title.configure(text=note.get("title") or "(Başlıksız)", fg=SUBTLE if done else TEXT)

        for w in self.info.winfo_children():
            w.destroy()
        nxt = core.from_iso(note.get("next_at"))
        if done:
            self._chip("✓ Tamamlandı", fg=tone(DONE_GREEN), bold=True)
        elif nxt:
            self._chip("⏰ " + core.fmt_dt(nxt), fg=TEXT)
            text, level = core.remaining(nxt, now)
            c = core.REMAIN_COLORS[level]
            self._chip(text, fg=tone(c), bg=mix(c, CARD, 0.87), bold=True)
        else:
            self._chip("Hatırlatma yok")
        rep = core.describe_repeat(note.get("repeat"))
        if rep and not done:
            self._chip("↻ " + rep)

        body = (note.get("body") or "").strip("\n")
        self.text.clear()
        if note.get("rich"):
            self.text.set_rich(note["rich"], body)  # biçimli not: renkler, yazı tipleri, tablolar
        elif body:
            self.text.insert("1.0", body)
        else:
            self.text.insert("1.0", "(Bu notta başlık dışında içerik yok)", "empty")
        lines = int(self.text.index("end-1c").split(".")[0])
        lines += sum(len(t.rows) + t.total for t in self.text.tables.values())  # tablolar birden çok satır
        self.text.configure(height=max(3, min(lines + 1, 14)))  # kısa notta alan da küçük olsun

        meta = []
        if note.get("created"):
            meta.append("Oluşturulma: " + core.fmt_dt(core.from_iso(note["created"])))
        if note.get("updated"):
            meta.append("Son değişiklik: " + core.fmt_dt(core.from_iso(note["updated"])))
        self.meta.configure(text="   ·   ".join(meta))

        repeating = core.is_repeating(note) and note.get("next_at") and not done
        self.done_btn.set_text("↺  Geri al (aktif yap)" if done else ("Tekrarı bitir" if repeating else "✓  Tamamlandı"))
        if repeating:
            self.skip_btn.pack(side="left", before=self.done_btn, padx=(8, 0))
        else:
            self.skip_btn.pack_forget()
