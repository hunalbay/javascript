"""Programın yazı tipi ve yazı boyutu (Ayarlar › Görünüm › Yazı).

Yazı tipi: bütün modüllerdeki FONT değeri değiştirilir (tema renkleri gibi), pencere içi yeniden kurulur.
Boyut: tk scaling ile çarpılır (Küçük %90 ... Çok büyük %130). Notların içindeki biçimli yazılar değişmez.
"""

import sys

IS_WIN = sys.platform == "win32"
DEFAULT_FAMILY = "Segoe UI" if IS_WIN else "DejaVu Sans"
CHOICES = ["Segoe UI", "Calibri", "Arial", "Tahoma", "Verdana", "Trebuchet MS"]
SIZES = [("Küçük", 0.9), ("Normal", 1.0), ("Büyük", 1.15), ("Çok büyük", 1.3)]


def family_of(settings):
    f = (settings or {}).get("font_family")
    return f if isinstance(f, str) and f.strip() else DEFAULT_FAMILY


def scale_of(settings):
    try:
        k = float((settings or {}).get("font_scale", 1.0))
    except (TypeError, ValueError):
        return 1.0
    return min(1.6, max(0.7, k))


def available(root):
    """Bu bilgisayarda yüklü olan seçenekler (varsayılan hep ilk sırada)."""
    from tkinter import font as tkfont
    try:
        have = set(tkfont.families(root))
    except Exception:
        have = set()
    out = [DEFAULT_FAMILY] + [f for f in CHOICES if f != DEFAULT_FAMILY and f in have]
    return out


def label(name):
    return name + " (varsayılan)" if name == DEFAULT_FAMILY else name


def apply_family(name):
    """Yazı tipini programın bütün modüllerine yazar."""
    name = name or DEFAULT_FAMILY
    for mod_name, mod in list(sys.modules.items()):
        if mod_name.startswith("notdefteri") and mod is not None and "FONT" in vars(mod):
            setattr(mod, "FONT", name)
    return name
