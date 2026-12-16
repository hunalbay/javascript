"""Nota yapıştırılan ekran görüntüleri (Win+Shift+S, PrtSc, Ctrl+C ile kopyalanan resim).

Panodaki resim Windows'un CF_DIB biçiminde okunur (ek kütüphane gerekmez), PNG olarak
veriler\\resimler klasörüne kaydedilir. Notta {"image": {"file": "...png", "w": .., "h": ..}} olarak durur.
"""

import os
import struct
import sys
import uuid

IS_WIN = sys.platform == "win32"
CF_DIB = 8

folder = None   # program açılırken ayarlanır: <veri klasörü>/resimler


def set_folder(data_dir):
    global folder
    folder = os.path.join(data_dir, "resimler")


def path_of(name):
    return os.path.join(folder or "resimler", os.path.basename(name or ""))


def clipboard_dib():
    """Panoda resim varsa ham DIB baytları, yoksa None (yalnız Windows)."""
    if not IS_WIN:
        return None
    import ctypes
    from ctypes import wintypes
    user32, kernel32 = ctypes.windll.user32, ctypes.windll.kernel32
    user32.GetClipboardData.restype = wintypes.HANDLE
    kernel32.GlobalLock.restype = ctypes.c_void_p
    kernel32.GlobalLock.argtypes = [wintypes.HANDLE]
    kernel32.GlobalUnlock.argtypes = [wintypes.HANDLE]
    kernel32.GlobalSize.restype = ctypes.c_size_t
    kernel32.GlobalSize.argtypes = [wintypes.HANDLE]
    if not user32.IsClipboardFormatAvailable(CF_DIB):
        return None
    for _ in range(5):            # pano başka bir program tarafından kısa süre kilitli olabilir
        if user32.OpenClipboard(None):
            break
        kernel32.Sleep(40)
    else:
        return None
    try:
        h = user32.GetClipboardData(CF_DIB)
        if not h:
            return None
        size = kernel32.GlobalSize(h)
        p = kernel32.GlobalLock(h)
        if not p:
            return None
        try:
            return ctypes.string_at(p, size)
        finally:
            kernel32.GlobalUnlock(h)
    finally:
        user32.CloseClipboard()


def dib_to_ppm(dib):
    """24/32 bit (BI_RGB / BI_BITFIELDS) DIB -> PPM (P6) baytları. Desteklenmeyen biçimde None."""
    if not dib or len(dib) < 40:
        return None
    hsize, w, h, _planes, bpp, comp = struct.unpack_from("<IiiHHI", dib, 0)
    clr_used = struct.unpack_from("<I", dib, 32)[0]
    if bpp not in (24, 32) or comp not in (0, 3) or w <= 0 or h == 0:
        return None
    off = hsize + clr_used * 4
    if comp == 3 and hsize == 40:
        off += 12                      # renk maskeleri başlığın hemen arkasında
    top_down = h < 0
    h = abs(h)
    stride = ((w * bpp + 31) // 32) * 4
    if len(dib) < off + stride * h:
        return None
    step = bpp // 8
    out = bytearray(b"P6 %d %d 255\n" % (w, h))
    rgb = bytearray(w * 3)
    rows = range(h) if top_down else range(h - 1, -1, -1)
    for y in rows:
        start = off + y * stride
        row = dib[start:start + w * step]
        rgb[0::3] = row[2::step]
        rgb[1::3] = row[1::step]
        rgb[2::3] = row[0::step]
        out += rgb
    return bytes(out)


def clipboard_photo(master):
    """Panodaki resmi tk.PhotoImage olarak döner; resim yoksa None."""
    import tkinter as tk
    try:
        ppm = dib_to_ppm(clipboard_dib())
    except Exception:
        return None
    if not ppm:
        return None
    try:
        return tk.PhotoImage(master=master, data=ppm, format="ppm")
    except tk.TclError:
        return None


def save_photo(photo):
    """Resmi veriler\\resimler klasörüne PNG olarak kaydeder, dosya adını döner."""
    os.makedirs(folder or "resimler", exist_ok=True)
    name = "ekran_%s.png" % uuid.uuid4().hex[:12]
    photo.write(path_of(name), format="png")
    return name
