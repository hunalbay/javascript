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


def system_dpi():
    """Windows'un ana (sistem) ekran ölçeği. Program yazıları her monitörde bu boyutta gösterir."""
    if not IS_WIN:
        return None
    import ctypes
    try:  # Windows 10 1607+
        d = ctypes.windll.user32.GetDpiForSystem()
        if d:
            return int(d)
    except (AttributeError, OSError):
        pass
    try:
        hdc = ctypes.windll.user32.GetDC(None)
        d = ctypes.windll.gdi32.GetDeviceCaps(hdc, 88)  # LOGPIXELSX
        ctypes.windll.user32.ReleaseDC(None, hdc)
        return int(d) or None
    except (AttributeError, OSError):
        return None


def mouse_down():
    """Sol fare tuşu basılı mı (pencere sürükleniyor olabilir)."""
    if not IS_WIN:
        return False
    try:
        import ctypes
        return bool(ctypes.windll.user32.GetAsyncKeyState(0x01) & 0x8000)
    except Exception:
        return False


def _raw_dpi_of_monitor(mon):
    import ctypes
    x, y = ctypes.c_uint(), ctypes.c_uint()
    try:
        if ctypes.windll.shcore.GetDpiForMonitor(mon, 2, ctypes.byref(x), ctypes.byref(y)) == 0:  # MDT_RAW_DPI
            return int(x.value) or None
    except (AttributeError, OSError):
        pass
    return None


def raw_dpi(win):
    """Pencerenin bulunduğu monitörün GERÇEK (fiziksel) piksel yoğunluğu: inç başına piksel.
    Küçük laptop ekranında yüksek (ör. 141), büyük monitörde düşük (ör. 92). Bilinmiyorsa None."""
    if not IS_WIN:
        return None
    import ctypes
    from ctypes import wintypes
    try:
        hwnd = ctypes.windll.user32.GetParent(win.winfo_id()) or win.winfo_id()
        mon = ctypes.windll.user32.MonitorFromWindow(wintypes.HWND(hwnd), 2)
        return _raw_dpi_of_monitor(mon)
    except Exception:
        return None


def primary_raw_dpi():
    """Ana ekranın gerçek piksel yoğunluğu."""
    if not IS_WIN:
        return None
    import ctypes
    from ctypes import wintypes
    try:
        mon = ctypes.windll.user32.MonitorFromPoint(wintypes.POINT(0, 0), 1)  # MONITOR_DEFAULTTOPRIMARY
        return _raw_dpi_of_monitor(mon)
    except Exception:
        return None


def physical_ratio(win, base_dpi):
    """Yazının bu monitörde ana ekrandakiyle GÖZLE AYNI boyutta görünmesi için piksel çarpanı.
    Monitörlerin gerçek ölçüsü biliniyorsa ona göre (büyük ekranın pikselleri iri: yazı piksel olarak küçülür);
    bilinmiyorsa Windows'un o monitör için seçtiği ölçeğe göre."""
    raw, raw0 = raw_dpi(win), primary_raw_dpi()
    if raw and raw0 and 50 <= raw <= 400 and 50 <= raw0 <= 400:
        return min(2.0, max(0.5, raw / float(raw0)))
    d = window_dpi(win)
    if d and base_dpi:
        return min(2.0, max(0.5, d / float(base_dpi)))
    return 1.0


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


def work_area(win):
    """Pencerenin bulunduğu monitörün görev çubuğu hariç kullanılabilir alanı: (sol, üst, sağ, alt)."""
    if IS_WIN:
        try:
            import ctypes
            from ctypes import wintypes

            class MONITORINFO(ctypes.Structure):
                _fields_ = [("cbSize", wintypes.DWORD), ("rcMonitor", wintypes.RECT),
                            ("rcWork", wintypes.RECT), ("dwFlags", wintypes.DWORD)]
            hwnd = ctypes.windll.user32.GetParent(win.winfo_id()) or win.winfo_id()
            mon = ctypes.windll.user32.MonitorFromWindow(wintypes.HWND(hwnd), 2)  # en yakın monitör
            mi = MONITORINFO()
            mi.cbSize = ctypes.sizeof(MONITORINFO)
            if ctypes.windll.user32.GetMonitorInfoW(mon, ctypes.byref(mi)):
                r = mi.rcWork
                if r.right > r.left and r.bottom > r.top:
                    return r.left, r.top, r.right, r.bottom
        except Exception:
            pass
    return 0, 0, win.winfo_screenwidth(), win.winfo_screenheight()


def frame_size(win):
    """Başlık çubuğu ve kenarların kapladığı yer: (yatay toplam, dikey toplam)."""
    try:
        win.update_idletasks()
        top = win.winfo_rooty() - win.winfo_y()
        side = win.winfo_rootx() - win.winfo_x()
        if 0 <= top < 200 and 0 <= side < 50 and top:
            return 2 * side, top + side
    except Exception:
        pass
    k = current(win) / 96.0
    return int(16 * k), int(40 * k)


def is_inside(win):
    """Pencere (başlık çubuğu dahil) bulunduğu monitörün görev çubuğu hariç alanında mı."""
    l, t, r, b = work_area(win)
    fw, fh = frame_size(win)
    x, y, w, h = win.winfo_x(), win.winfo_y(), win.winfo_width(), win.winfo_height()
    return x >= l and y >= t and x + w + fw <= r and y + h + fh <= b


def fit(win, w=None, h=None, x=None, y=None):
    """Pencereyi (başlık çubuğu dahil) görev çubuğunun üstünde, monitörün içinde kalacak şekilde yerleştirir."""
    l, t, r, b = work_area(win)
    fw, fh = frame_size(win)
    w = win.winfo_width() if w is None else w
    h = win.winfo_height() if h is None else h
    x = win.winfo_x() if x is None else x
    y = win.winfo_y() if y is None else y
    w = max(200, min(int(w), r - l - fw))
    h = max(200, min(int(h), b - t - fh))
    x = max(l, min(int(x), r - w - fw))
    y = max(t, min(int(y), b - h - fh))
    try:  # en küçük boyut sınırı ekrandan büyükse küçült (yoksa pencere taşar)
        mw, mh = win.minsize()
        if mw > w or mh > h:
            win.minsize(min(mw, w), min(mh, h))
    except Exception:
        pass
    win.geometry("%dx%d+%d+%d" % (w, h, x, y))
    return w, h, x, y
