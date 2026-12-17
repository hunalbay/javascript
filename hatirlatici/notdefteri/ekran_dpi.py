"""Her monitörde net görüntü (Windows ekran ölçeği / DPI).

Eskiden program Windows'a "sistem DPI'ı" kipinde tanıtılıyordu: yalnızca ana ekranın ölçeğine göre
çiziliyordu, ölçeği farklı ikinci monitörde Windows pencereyi resim gibi büyütüp küçülttüğü için
bulanık görünüyordu. Artık "her monitöre ayrı" (Per-Monitor v2) kipindeyiz: Windows dokunmaz, pencere
bir monitöre geçtiğinde yazı boyutunu (tk scaling) o monitörün ölçeğine göre biz ayarlarız.
"""

import sys

IS_WIN = sys.platform == "win32"


def enable():
    """Tk penceresi açılmadan ÖNCE çağrılmalı. Hangi kipin açıldığını döner."""
    if not IS_WIN:
        return None
    import ctypes
    try:  # Windows 10 1703+: her monitöre ayrı, v2 (en iyisi)
        if ctypes.windll.user32.SetProcessDpiAwarenessContext(ctypes.c_void_p(-4)):
            return "per_monitor_v2"
    except (AttributeError, OSError):
        pass
    try:  # Windows 8.1+: her monitöre ayrı
        if ctypes.windll.shcore.SetProcessDpiAwareness(2) == 0:
            return "per_monitor"
    except (AttributeError, OSError):
        pass
    try:  # en azından sistem DPI'ı (eski davranış)
        if ctypes.windll.shcore.SetProcessDpiAwareness(1) == 0:
            return "system"
    except (AttributeError, OSError):
        pass
    try:
        ctypes.windll.user32.SetProcessDPIAware()
        return "system"
    except (AttributeError, OSError):
        return None


def window_dpi(win):
    """Pencerenin şu an bulunduğu monitörün DPI'ı (96 = %100, 144 = %150). Bilinmiyorsa None."""
    if not IS_WIN:
        return None
    import ctypes
    from ctypes import wintypes
    try:
        hwnd = ctypes.windll.user32.GetParent(win.winfo_id()) or win.winfo_id()
    except Exception:
        return None
    try:  # Windows 10 1607+
        dpi = ctypes.windll.user32.GetDpiForWindow(wintypes.HWND(hwnd))
        if dpi:
            return int(dpi)
    except (AttributeError, OSError):
        pass
    try:  # Windows 8.1+
        mon = ctypes.windll.user32.MonitorFromWindow(wintypes.HWND(hwnd), 2)  # MONITOR_DEFAULTTONEAREST
        x, y = ctypes.c_uint(), ctypes.c_uint()
        if ctypes.windll.shcore.GetDpiForMonitor(mon, 0, ctypes.byref(x), ctypes.byref(y)) == 0 and x.value:
            return int(x.value)
    except (AttributeError, OSError):
        pass
    return None


def current(root):
    """Tk'nın şu an kullandığı DPI."""
    try:
        return int(round(float(root.tk.call("tk", "scaling")) * 72))
    except Exception:
        return 96


def set_scaling(root, dpi):
    """Yazı boyutlarını yeni DPI'a göre ayarlar; adlı yazı tipleri (TkDefaultFont vb.) de yenilenir."""
    from tkinter import font as tkfont
    root.tk.call("tk", "scaling", dpi / 72.0)
    for name in tkfont.names(root):
        try:
            f = tkfont.nametofont(name, root=root)
            size = int(f.cget("size"))
            if size > 0:  # punto cinsinden olanlar yeniden hesaplanır (piksel olanlar değişmez)
                f.configure(size=size)
        except Exception:
            pass
