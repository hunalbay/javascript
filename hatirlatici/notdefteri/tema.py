"""Program temaları (Koyu, Beyaz, Metalik ve pastel renkler).

Renkler widgets.py'deki adlarla (BG, CARD, TEXT...) tutulur. apply() seçilen temanın renklerini
programın bütün modüllerine yazar; pencere ondan sonra çizilirse yeni renklerle çizilir.
Windows'ta pencerenin başlık çubuğu ve kenar çizgisi de temaya boyanır (Windows 11).
"""

import sys
import tkinter as tk

DEFAULT = "Pastel mavi"


def _mix(color, other, t):
    a = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(other[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x + (y - x) * t) for x, y in zip(a, b))


# Açık temaların ortak renkleri (Beyaz tema = programın eski görünümü)
_LIGHT = dict(
    DARK=False,
    BG="#f4f5f7", CARD="#ffffff", BORDER="#e3e6ea", TEXT="#1f2328", MUTED="#6b7280", SUBTLE="#9aa1ab",
    ACCENT="#3b5bdb", ACCENT_HOVER="#2f4ac0", ACCENT_SOFT="#edf1ff", SELECTED="#e2e8ff", HOVER="#f6f7f9",
    DANGER="#e03131",
    HEAD="#ffffff",            # üst bölüm (başlık çubuğu da bu renge boyanır)
    FIELD="#fafbfc",           # yazı alanları
    LINE="#eef0f2",            # ince ayırıcı çizgiler
    GHOST_HOVER="#eceef1",     # zeminsiz düğmenin üstüne gelince
    DANGER_SOFT="#fff0f0", BAD_FIELD="#fff5f5",
    OFF="#cfd4da", OFF_ACTIVE="#b5bcc4",   # kapalı anahtar, kaydırma çubuğu
    CIRCLE="#b8bec6",          # listedeki "tamamlandı" yuvarlağı
    OTHER_MONTH="#f7f8fa", HOLIDAY_BG="#fff0f0", HALF_BG="#fff7ef", HOLIDAY_FG="#c92a2a",
    WARN_BG="#fff8e6", WARN_BORDER="#f5d58a", WARN_FG="#7a5a00",
    TABLE_LINE="#c9ced6", HEAD_BG="#eef1f6", TOTAL_BG="#fff8e6",
    MAIL_BG="#eef3ff", MAIL_BORDER="#c9d6fb", MAIL_HOVER="#e1e9ff",
    TIP_BG="#2b2f36", OK_FG="#2b8a3e",
    FRAME="#c4c9d0", TITLE_FG="#3d434c",
)


def _light(head, bg, card, border, hover, accent, soft, **extra):
    t = dict(_LIGHT)
    t.update(HEAD=head, BG=bg, CARD=card, BORDER=border, HOVER=hover, ACCENT=accent, ACCENT_SOFT=soft,
             ACCENT_HOVER=_mix(accent, "#000000", 0.15), SELECTED=_mix(accent, card, 0.84),
             FIELD=_mix(card, bg, 0.35), LINE=_mix(border, card, 0.45), GHOST_HOVER=_mix(border, bg, 0.35),
             OTHER_MONTH=_mix(card, bg, 0.6), HEAD_BG=_mix(border, card, 0.5), OFF=_mix(border, "#7d8590", 0.25),
             FRAME=_mix(border, "#5a6270", 0.3))
    t.update(extra)
    return t


THEMES = {
    "Koyu": dict(
        DARK=True,
        BG="#12151b", CARD="#191d24", BORDER="#2b303a", TEXT="#e8eaee", MUTED="#a3aab6", SUBTLE="#717988",
        ACCENT="#5c7cfa", ACCENT_HOVER="#4c6ef5", ACCENT_SOFT="#232a3d", SELECTED="#222b42", HOVER="#20252e",
        DANGER="#ff6b6b",
        HEAD="#1b1f27", FIELD="#15181e", LINE="#232831", GHOST_HOVER="#272c36",
        DANGER_SOFT="#3a1f24", BAD_FIELD="#3a1f24",
        OFF="#3a404c", OFF_ACTIVE="#4b5262", CIRCLE="#5a6170",
        OTHER_MONTH="#15181e", HOLIDAY_BG="#2f1c20", HALF_BG="#2f251a", HOLIDAY_FG="#ff8787",
        WARN_BG="#2c2717", WARN_BORDER="#5c4a1c", WARN_FG="#f0c869",
        TABLE_LINE="#3a404c", HEAD_BG="#232934", TOTAL_BG="#2c2717",
        MAIL_BG="#1f2638", MAIL_BORDER="#34406a", MAIL_HOVER="#27304a",
        TIP_BG="#0b0d11", OK_FG="#69db7c",
        FRAME="#3a404e", TITLE_FG="#c3c9d4",
    ),
    "Beyaz": dict(_LIGHT),
    "Metalik": _light("#dde1e6", "#e8ebee", "#f7f8f9", "#cbd1d8", "#eef0f2", "#4a5a6c", "#d6dce3",
                      MUTED="#56606b", SUBTLE="#87909a"),
    "Pastel mavi": _light("#dcebf9", "#eef5fc", "#fbfdff", "#d2e3f3", "#f0f6fd", "#3f74b8", "#d9e8f8"),
    "Pastel nane": _light("#d9efe3", "#eef8f2", "#fbfefc", "#cde7d8", "#f0f9f4", "#2f8a5e", "#d3ecdf"),
    "Pastel lavanta": _light("#e7dff6", "#f4f0fb", "#fdfcff", "#dcd2ef", "#f5f1fc", "#7357b5", "#e5dcf6"),
    "Pastel şeftali": _light("#fbe4d8", "#fdf3ee", "#fffdfb", "#f2d8ca", "#fdf4ef", "#c4622f", "#f9e0d2"),
    "Pastel vanilya": _light("#f8efc9", "#fdf9e9", "#fffefa", "#ece0b4", "#fdf9ea", "#a5780a", "#f5eac2"),
}

current = "Beyaz"   # apply() çağrılana kadar eski (açık) görünüm
colors = dict(THEMES["Beyaz"])


def name_of(settings):
    name = (settings or {}).get("theme", DEFAULT)
    return name if name in THEMES else DEFAULT


def apply(name):
    """Seçilen temanın renklerini programın bütün modüllerine yazar."""
    global current, colors
    if name not in THEMES:
        name = DEFAULT
    current, colors = name, dict(THEMES[name])
    for mod_name, mod in list(sys.modules.items()):
        if not mod_name.startswith("notdefteri.") or mod is None or mod_name.endswith(".tema"):
            continue
        for key, value in colors.items():
            if key in vars(mod):
                setattr(mod, key, value)
        hook = vars(mod).get("_theme_changed")
        if callable(hook):
            hook()
    return colors


def is_dark():
    return bool(colors.get("DARK"))


# ------------------------------------------------------ Windows başlık çubuğu
def _colorref(hex_color):
    r, g, b = (int(hex_color[i:i + 2], 16) for i in (1, 3, 5))
    return r | (g << 8) | (b << 16)


def paint_titlebar(win):
    """Windows'ta pencerenin başlık çubuğunu, yazısını ve kenar çizgisini temaya boyar.
    Windows 11'de renk tam uygulanır; Windows 10'da sadece koyu/açık başlık olur. Hata olursa sessizce geçer."""
    if not sys.platform.startswith("win"):
        return
    try:
        if not win.winfo_exists() or win.overrideredirect() or not win.winfo_ismapped():
            return  # çerçevesiz ya da henüz ekranda olmayan pencereye dokunma
        if getattr(type(win), "_tema_skip", False):
            return
        import ctypes
        from ctypes import wintypes
        win.update_idletasks()
        hwnd = ctypes.windll.user32.GetParent(win.winfo_id()) or win.winfo_id()
        dwm = ctypes.windll.dwmapi

        def setattr_(attr, value):
            v = ctypes.c_int(value)
            return dwm.DwmSetWindowAttribute(wintypes.HWND(hwnd), ctypes.c_uint(attr), ctypes.byref(v),
                                             ctypes.sizeof(v))
        dark = 1 if is_dark() else 0
        if setattr_(20, dark) != 0:      # DWMWA_USE_IMMERSIVE_DARK_MODE (Windows 10 2004+ / 11)
            setattr_(19, dark)           # eski Windows 10 sürümleri
        setattr_(35, _colorref(colors["HEAD"]))      # başlık çubuğu rengi (Windows 11)
        setattr_(36, _colorref(colors["TITLE_FG"]))  # başlık yazısı rengi
        setattr_(34, _colorref(colors["FRAME"]))     # kenar çizgisi rengi
        setattr_(33, 2)                              # yuvarlak köşeler
        # başlık çubuğu hemen yeniden çizilsin
        ctypes.windll.user32.SetWindowPos(wintypes.HWND(hwnd), None, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0004 | 0x0020)
    except Exception:
        pass


def paint_all_titlebars(root):
    paint_titlebar(root)
    for w in root.winfo_children():
        if isinstance(w, tk.Toplevel):
            paint_titlebar(w)


def watch(win):
    """Pencere ekrana ilk geldiğinde (ve her yeniden gösterilişinde) başlık çubuğunu boyar."""
    if getattr(type(win), "_tema_skip", False):
        return

    def on_map(e):
        if e.widget is win:
            win.after(20, lambda: paint_titlebar(win))
    try:
        win.bind("<Map>", on_map, add="+")
    except Exception:
        pass


def install_titlebar_hook():
    """Sonradan açılan pencerelerin (soru, hatırlatma, mali takvim...) başlık çubuğu da boyansın.
    Yapışkan not (_tema_skip) ve çerçevesiz pencerelere dokunulmaz."""
    if not sys.platform.startswith("win") or getattr(tk.Toplevel, "_tema_hook", False):
        return
    orig = tk.Toplevel.__init__

    def init(self, *a, **kw):
        orig(self, *a, **kw)
        watch(self)
    tk.Toplevel.__init__ = init
    tk.Toplevel._tema_hook = True
