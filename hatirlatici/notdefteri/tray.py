"""Windows bildirim alanı (saatin yanı) simgesi.

Ek paket gerektirmez; Windows'un kendi işlevleri ctypes ile çağrılır.
Simge ayrı bir iş parçacığında çalışır; olayları `on_event("show" | "new" | "quit")`
ile bildirir. Bu geri çağrı tkinter'e doğrudan dokunmamalı (kuyruğa yazmalı).
"""

import ctypes
import sys
import threading

if sys.platform.startswith("win"):
    from ctypes import wintypes

    user32 = ctypes.WinDLL("user32", use_last_error=True)
    shell32 = ctypes.WinDLL("shell32", use_last_error=True)
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)

    LRESULT = ctypes.c_ssize_t
    WPARAM = ctypes.c_size_t
    LPARAM = ctypes.c_ssize_t
    WNDPROC = ctypes.WINFUNCTYPE(LRESULT, wintypes.HWND, wintypes.UINT, WPARAM, LPARAM)

    class WNDCLASSW(ctypes.Structure):
        _fields_ = [("style", wintypes.UINT), ("lpfnWndProc", WNDPROC), ("cbClsExtra", ctypes.c_int),
                    ("cbWndExtra", ctypes.c_int), ("hInstance", wintypes.HINSTANCE), ("hIcon", wintypes.HICON),
                    ("hCursor", wintypes.HANDLE), ("hbrBackground", wintypes.HBRUSH),
                    ("lpszMenuName", wintypes.LPCWSTR), ("lpszClassName", wintypes.LPCWSTR)]

    class GUID(ctypes.Structure):
        _fields_ = [("Data1", wintypes.DWORD), ("Data2", wintypes.WORD), ("Data3", wintypes.WORD),
                    ("Data4", ctypes.c_ubyte * 8)]

    class NOTIFYICONDATAW(ctypes.Structure):
        _fields_ = [("cbSize", wintypes.DWORD), ("hWnd", wintypes.HWND), ("uID", wintypes.UINT),
                    ("uFlags", wintypes.UINT), ("uCallbackMessage", wintypes.UINT), ("hIcon", wintypes.HICON),
                    ("szTip", wintypes.WCHAR * 128), ("dwState", wintypes.DWORD), ("dwStateMask", wintypes.DWORD),
                    ("szInfo", wintypes.WCHAR * 256), ("uVersion", wintypes.UINT),
                    ("szInfoTitle", wintypes.WCHAR * 64), ("dwInfoFlags", wintypes.DWORD),
                    ("guidItem", GUID), ("hBalloonIcon", wintypes.HICON)]

    def _sig(fn, res, *args):
        fn.restype = res
        fn.argtypes = list(args)

    _sig(user32.DefWindowProcW, LRESULT, wintypes.HWND, wintypes.UINT, WPARAM, LPARAM)
    _sig(user32.RegisterClassW, wintypes.ATOM, ctypes.POINTER(WNDCLASSW))
    _sig(user32.CreateWindowExW, wintypes.HWND, wintypes.DWORD, wintypes.LPCWSTR, wintypes.LPCWSTR,
         wintypes.DWORD, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, wintypes.HWND,
         wintypes.HMENU, wintypes.HINSTANCE, wintypes.LPVOID)
    _sig(user32.GetMessageW, wintypes.BOOL, ctypes.POINTER(wintypes.MSG), wintypes.HWND, wintypes.UINT, wintypes.UINT)
    _sig(user32.TranslateMessage, wintypes.BOOL, ctypes.POINTER(wintypes.MSG))
    _sig(user32.DispatchMessageW, LRESULT, ctypes.POINTER(wintypes.MSG))
    _sig(user32.PostMessageW, wintypes.BOOL, wintypes.HWND, wintypes.UINT, WPARAM, LPARAM)
    _sig(user32.DestroyWindow, wintypes.BOOL, wintypes.HWND)
    _sig(user32.PostQuitMessage, None, ctypes.c_int)
    _sig(user32.LoadImageW, wintypes.HANDLE, wintypes.HINSTANCE, wintypes.LPCWSTR, wintypes.UINT,
         ctypes.c_int, ctypes.c_int, wintypes.UINT)
    _sig(user32.LoadIconW, wintypes.HICON, wintypes.HINSTANCE, wintypes.LPVOID)
    _sig(user32.CreatePopupMenu, wintypes.HMENU)
    _sig(user32.AppendMenuW, wintypes.BOOL, wintypes.HMENU, wintypes.UINT, WPARAM, wintypes.LPCWSTR)
    _sig(user32.SetMenuDefaultItem, wintypes.BOOL, wintypes.HMENU, wintypes.UINT, wintypes.UINT)
    _sig(user32.TrackPopupMenu, ctypes.c_int, wintypes.HMENU, wintypes.UINT, ctypes.c_int, ctypes.c_int,
         ctypes.c_int, wintypes.HWND, wintypes.LPVOID)
    _sig(user32.DestroyMenu, wintypes.BOOL, wintypes.HMENU)
    _sig(user32.GetCursorPos, wintypes.BOOL, ctypes.POINTER(wintypes.POINT))
    _sig(user32.SetForegroundWindow, wintypes.BOOL, wintypes.HWND)
    _sig(user32.RegisterWindowMessageW, wintypes.UINT, wintypes.LPCWSTR)
    _sig(kernel32.GetModuleHandleW, wintypes.HMODULE, wintypes.LPCWSTR)
    _sig(shell32.Shell_NotifyIconW, wintypes.BOOL, wintypes.DWORD, ctypes.POINTER(NOTIFYICONDATAW))

NIM_ADD, NIM_MODIFY, NIM_DELETE = 0, 1, 2
NIF_MESSAGE, NIF_ICON, NIF_TIP, NIF_INFO = 0x1, 0x2, 0x4, 0x10
WM_DESTROY, WM_CLOSE, WM_COMMAND = 0x0002, 0x0010, 0x0111
WM_LBUTTONDBLCLK, WM_RBUTTONUP = 0x0203, 0x0205
WM_TRAY = 0x8000 + 1  # WM_APP + 1
IMAGE_ICON, LR_LOADFROMFILE = 1, 0x10
TPM_RIGHTBUTTON, TPM_RETURNCMD = 0x2, 0x100
MF_STRING, MF_SEPARATOR = 0x0, 0x800
CMD_OPEN, CMD_NEW, CMD_QUIT, CMD_STICKY = 1, 2, 3, 4


class TrayIcon:
    def __init__(self, icon_path, tooltip, on_event):
        self.icon_path = icon_path
        self.tooltip = tooltip
        self.on_event = on_event
        self.hwnd = None
        self.hicon = None
        self.ready = threading.Event()
        self.ok = False

    @staticmethod
    def supported():
        return sys.platform.startswith("win")

    def start(self, timeout=5):
        """Simgeyi ekler. Başarılıysa True döner."""
        if not self.supported():
            return False
        threading.Thread(target=self._run, name="tray", daemon=True).start()
        self.ready.wait(timeout)
        return self.ok

    # ---------------------------------------------------- iş parçacığı
    def _run(self):
        try:
            hinst = kernel32.GetModuleHandleW(None)
            self._proc = WNDPROC(self._wndproc)  # çöpe gitmesin diye saklanır
            wc = WNDCLASSW()
            wc.lpfnWndProc = self._proc
            wc.hInstance = hinst
            wc.lpszClassName = "HatirlaticiNotDefteriTray"
            user32.RegisterClassW(ctypes.byref(wc))
            self.taskbar_created = user32.RegisterWindowMessageW("TaskbarCreated")
            self.hwnd = user32.CreateWindowExW(0, wc.lpszClassName, "HatirlaticiNotDefteri", 0,
                                               0, 0, 0, 0, None, None, hinst, None)
            self.hicon = user32.LoadImageW(None, self.icon_path, IMAGE_ICON, 0, 0, LR_LOADFROMFILE) \
                or user32.LoadIconW(None, ctypes.c_void_p(32512))  # IDI_APPLICATION
            self.ok = bool(self.hwnd) and self._notify(NIM_ADD)
        except Exception:
            self.ok = False
        finally:
            self.ready.set()
        if not self.ok:
            return
        msg = wintypes.MSG()
        while user32.GetMessageW(ctypes.byref(msg), None, 0, 0) > 0:
            user32.TranslateMessage(ctypes.byref(msg))
            user32.DispatchMessageW(ctypes.byref(msg))

    def _data(self, flags):
        d = NOTIFYICONDATAW()
        d.cbSize = ctypes.sizeof(NOTIFYICONDATAW)
        d.hWnd = self.hwnd
        d.uID = 1
        d.uFlags = flags
        d.uCallbackMessage = WM_TRAY
        d.hIcon = self.hicon
        d.szTip = self.tooltip[:127]
        return d

    def _notify(self, action, flags=NIF_MESSAGE | NIF_ICON | NIF_TIP, data=None):
        return bool(shell32.Shell_NotifyIconW(action, ctypes.byref(data or self._data(flags))))

    def _wndproc(self, hwnd, msg, wparam, lparam):
        try:
            if msg == WM_TRAY:
                event = lparam & 0xFFFF
                if event == WM_LBUTTONDBLCLK:
                    self.on_event("show")
                elif event == WM_RBUTTONUP:
                    self._menu()
                return 0
            if msg == WM_CLOSE:
                self._notify(NIM_DELETE)
                user32.DestroyWindow(hwnd)
                return 0
            if msg == WM_DESTROY:
                user32.PostQuitMessage(0)
                return 0
            if msg == self.taskbar_created:  # Gezgin yeniden başladıysa simgeyi geri ekle
                self._notify(NIM_ADD)
                return 0
        except Exception:
            pass
        return user32.DefWindowProcW(hwnd, msg, wparam, lparam)

    def _menu(self):
        menu = user32.CreatePopupMenu()
        user32.AppendMenuW(menu, MF_STRING, CMD_OPEN, "Aç")
        user32.AppendMenuW(menu, MF_STRING, CMD_NEW, "Yeni not")
        user32.AppendMenuW(menu, MF_STRING, CMD_STICKY, "Yapışkan notu aç / kapat")
        user32.AppendMenuW(menu, MF_SEPARATOR, 0, None)
        user32.AppendMenuW(menu, MF_STRING, CMD_QUIT, "Tamamen kapat")
        user32.SetMenuDefaultItem(menu, CMD_OPEN, 0)
        pt = wintypes.POINT()
        user32.GetCursorPos(ctypes.byref(pt))
        user32.SetForegroundWindow(self.hwnd)  # menü dışına tıklanınca kapanması için gerekli
        cmd = user32.TrackPopupMenu(menu, TPM_RIGHTBUTTON | TPM_RETURNCMD, pt.x, pt.y, 0, self.hwnd, None)
        user32.DestroyMenu(menu)
        user32.PostMessageW(self.hwnd, 0, 0, 0)  # WM_NULL: Microsoft'un önerdiği, menünün düzgün kapanması için
        if cmd:
            self.on_event({CMD_OPEN: "show", CMD_NEW: "new", CMD_QUIT: "quit", CMD_STICKY: "sticky"}.get(cmd, "show"))

    # ------------------------------------------------- dışarıdan çağrılar
    def set_tooltip(self, text):
        self.tooltip = text
        if self.ok:
            self._notify(NIM_MODIFY, NIF_TIP)

    def balloon(self, title, text):
        """Windows bildirimi olarak kısa bir bilgi gösterir."""
        if not self.ok:
            return
        d = self._data(NIF_INFO)
        d.szInfoTitle = title[:63]
        d.szInfo = text[:255]
        # Bildirimde programın kendi simgesi büyük gösterilsin ki hangi simge olduğu anlaşılsın.
        big = user32.LoadImageW(None, self.icon_path, IMAGE_ICON, 48, 48, LR_LOADFROMFILE)
        if big:
            d.hBalloonIcon = big
            d.dwInfoFlags = 0x4 | 0x20  # NIIF_USER | NIIF_LARGE_ICON
        else:
            d.dwInfoFlags = 0x1  # NIIF_INFO
        self._notify(NIM_MODIFY, data=d)

    def stop(self):
        if self.ok and self.hwnd:
            self._notify(NIM_DELETE)
            user32.PostMessageW(self.hwnd, WM_CLOSE, 0, 0)
            self.ok = False
