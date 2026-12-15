"""Hızlı not kısayolu (varsayılan Win+Shift+N): program arka plandayken de çalışan genel kısayol.

Windows'un RegisterHotKey işlevi kendi iş parçacığında kullanılır; tuşa basılınca verilen
fonksiyon çağrılır (Tk'ye kuyruk üzerinden iletilmeli). Başka işletim sistemlerinde çalışmaz.
"""

import sys
import threading

IS_WIN = sys.platform.startswith("win")

DEFAULT = {"mods": ["win", "shift"], "key": "N"}
MODS = {"ctrl": 0x0002, "alt": 0x0001, "shift": 0x0004, "win": 0x0008}
MOD_ORDER = ["win", "ctrl", "alt", "shift"]
MOD_NAMES = {"win": "⊞ Win", "ctrl": "Ctrl", "alt": "Alt", "shift": "Shift"}
MOD_NOREPEAT = 0x4000
WM_HOTKEY, WM_QUIT = 0x0312, 0x0012
HOTKEY_ID = 0x4E44


def supported():
    return IS_WIN


def normalize(hk):
    """Ayarda kayıtlı kısayolu denetler; bozuksa varsayılanı döner."""
    try:
        mods = [m for m in MOD_ORDER if m in (hk.get("mods") or [])]
        key = str(hk.get("key") or "").upper()
        if mods and vk_of(key):
            return {"mods": mods, "key": key}
    except AttributeError:
        pass
    return dict(DEFAULT, mods=list(DEFAULT["mods"]))


def vk_of(key):
    """Tuş adını Windows sanal tuş koduna çevirir (A-Z, 0-9, F1-F12)."""
    key = (key or "").upper()
    if len(key) == 1 and ("A" <= key <= "Z" or "0" <= key <= "9"):
        return ord(key)
    if key.startswith("F") and key[1:].isdigit() and 1 <= int(key[1:]) <= 12:
        return 0x6F + int(key[1:])
    return None


def key_from_keysym(keysym):
    """Tk tuş adından (n, N, 5, F3...) kısayol tuşu; uygun değilse None."""
    k = (keysym or "").upper()
    if k.startswith("KP_"):
        k = k[3:]
    return k if vk_of(k) else None


def parts(hk):
    """Ekranda gösterilecek parçalar: ['⊞ Win', 'Shift', 'N']"""
    hk = normalize(hk)
    return [MOD_NAMES[m] for m in hk["mods"]] + [hk["key"]]


def text(hk):
    return " + ".join(parts(hk))


def pressed_mods(event_state=0):
    """Şu an basılı olan Ctrl/Alt/Shift/Win tuşları (kısayol kaydederken)."""
    if IS_WIN:
        try:
            import ctypes
            g = ctypes.windll.user32.GetAsyncKeyState
            down = lambda vk: bool(g(vk) & 0x8000)
            mods = []
            if down(0x5B) or down(0x5C):
                mods.append("win")
            if down(0x11):
                mods.append("ctrl")
            if down(0x12):
                mods.append("alt")
            if down(0x10):
                mods.append("shift")
            return [m for m in MOD_ORDER if m in mods]
        except Exception:
            pass
    mods = []
    if event_state & 0x0004:
        mods.append("ctrl")
    if event_state & (0x0008 | 0x20000):
        mods.append("alt")
    if event_state & 0x0001:
        mods.append("shift")
    if event_state & 0x0040:  # Super / Win
        mods.append("win")
    return [m for m in MOD_ORDER if m in mods]


class GlobalHotkey:
    """Tek bir genel kısayolu kaydeder. start() başarılıysa True döner."""

    def __init__(self, on_press):
        self.on_press = on_press
        self.thread = None
        self.thread_id = None
        self.current = None

    def start(self, hk):
        self.stop()
        if not IS_WIN:
            return False
        hk = normalize(hk)
        ready = threading.Event()
        result = {"ok": False}

        def run():
            import ctypes
            from ctypes import wintypes
            user32, kernel32 = ctypes.windll.user32, ctypes.windll.kernel32
            self.thread_id = kernel32.GetCurrentThreadId()
            mods = MOD_NOREPEAT
            for m in hk["mods"]:
                mods |= MODS[m]
            ok = bool(user32.RegisterHotKey(None, HOTKEY_ID, mods, vk_of(hk["key"])))
            result["ok"] = ok
            ready.set()
            if not ok:
                return
            msg = wintypes.MSG()
            try:
                while user32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
                    if msg.message == WM_HOTKEY and msg.wParam == HOTKEY_ID:
                        try:
                            self.on_press()
                        except Exception:
                            pass
            finally:
                user32.UnregisterHotKey(None, HOTKEY_ID)

        self.thread = threading.Thread(target=run, daemon=True, name="kisayol_tusu")
        self.thread.start()
        ready.wait(3)
        if result["ok"]:
            self.current = hk
        else:
            self.thread = self.thread_id = None
        return result["ok"]

    def stop(self):
        if self.thread is not None and self.thread_id and IS_WIN:
            try:
                import ctypes
                ctypes.windll.user32.PostThreadMessageW(self.thread_id, WM_QUIT, 0, 0)
                self.thread.join(2)
            except Exception:
                pass
        self.thread = self.thread_id = self.current = None
