"""Windows'ta Türkçe klavye harflerini düzeltir.

Bazı Windows kurulumlarında (sistem dili İngilizce, klavye Türkçe Q) Tk,
tuşlara basılınca Türkçe harfleri Batı Avrupa kod sayfasıyla çözer:
Ş yerine Þ, İ yerine Ý, ğ yerine ð gibi. Çözüm: bu harfleri, yazıldıkları
anda doğru Türkçe harfle değiştirmek. Ç, Ö, Ü iki kod sayfasında da aynıdır.
"""
import tkinter as tk
from tkinter import ttk

TR = {"Ð": "Ğ", "ð": "ğ", "Ý": "İ", "ý": "ı", "Þ": "Ş", "þ": "ş"}
TAG = "TrKlavye"
_bound = set()


def fix(text):
    """Metindeki bozuk harfleri Türkçe karşılığıyla değiştirir."""
    if not text:
        return text
    return "".join(TR.get(c, c) for c in text)


def _editable(w):
    try:
        if isinstance(w, ttk.Widget):
            return not (w.instate(["readonly"]) or w.instate(["disabled"]))
        return str(w.cget("state")) not in ("readonly", "disabled")
    except tk.TclError:
        return False


def _on_key(e):
    ch = TR.get(e.char)
    w = e.widget
    if not ch or getattr(w, "_tr_skip", False) or not _editable(w):
        return None
    if e.state & 0x4 and not e.state & 0x20000 and not e.state & 0x8:
        return None  # Ctrl kısayolu
    hook = getattr(w, "_tr_insert", None)
    if hook:  # biçimli not alanı: harf seçili yazı stiliyle eklensin
        return hook(ch)
    try:
        if isinstance(w, tk.Text):
            if w.tag_ranges("sel"):
                w.delete("sel.first", "sel.last")
        elif w.selection_present():
            w.delete("sel.first", "sel.last")
        w.insert("insert", ch)
        if isinstance(w, tk.Text):
            w.see("insert")
    except tk.TclError:
        return None
    return "break"


def attach(w):
    """Bir giriş alanına düzeltmeyi bağlar (programdaki tüm alanlara kendiliğinden bağlanır)."""
    interp = str(w.tk)
    if interp not in _bound:
        w.bind_class(TAG, "<KeyPress>", _on_key)
        _bound.add(interp)
    tags = w.bindtags()
    if TAG not in tags:
        w.bindtags((TAG,) + tags)


def install():
    """Bundan sonra oluşturulan her Entry, Combobox ve Text alanına düzeltmeyi ekler."""
    for cls in (tk.Entry, ttk.Entry, tk.Text):
        if getattr(cls.__init__, "_tr", False):
            continue
        orig = cls.__init__

        def init(self, *a, _orig=orig, **kw):
            _orig(self, *a, **kw)
            attach(self)
        init._tr = True
        cls.__init__ = init
