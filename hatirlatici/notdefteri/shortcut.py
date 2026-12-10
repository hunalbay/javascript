"""Windows kısayolu (.lnk) oluşturma - PowerShell gerektirmez.

Windows'un kendi kısayol nesnesi (IShellLink) ctypes ile doğrudan kullanılır.
Şirket bilgisayarlarında PowerShell kısıtlı olsa bile çalışır.
"""

import ctypes
import sys
import uuid

IS_WIN = sys.platform.startswith("win")

CLSID_SHELL_LINK = "00021401-0000-0000-C000-000000000046"
IID_ISHELL_LINK_W = "000214F9-0000-0000-C000-000000000046"
IID_IPERSIST_FILE = "0000010B-0000-0000-C000-000000000046"

# Sanal tablo sıraları (Windows SDK'daki tanım sırası)
QUERY_INTERFACE, RELEASE = 0, 2
SL_SET_DESCRIPTION, SL_SET_WORKING_DIR, SL_SET_ARGUMENTS = 7, 9, 11
SL_SET_ICON_LOCATION, SL_SET_PATH = 17, 20
PF_SAVE = 6


class GUID(ctypes.Structure):
    _fields_ = [("Data1", ctypes.c_ulong), ("Data2", ctypes.c_ushort), ("Data3", ctypes.c_ushort),
                ("Data4", ctypes.c_ubyte * 8)]

    def __init__(self, text):
        super().__init__()
        ctypes.memmove(ctypes.byref(self), uuid.UUID(text).bytes_le, 16)


def _method(obj, index, *argtypes, restype=None):
    vtbl = ctypes.cast(obj, ctypes.POINTER(ctypes.POINTER(ctypes.c_void_p)))[0]
    proto = ctypes.WINFUNCTYPE(restype or ctypes.HRESULT, ctypes.c_void_p, *argtypes)
    fn = proto(vtbl[index])
    return lambda *args: fn(obj, *args)


def create_lnk(lnk_path, target, arguments="", workdir="", icon="", description=""):
    """Kısayolu oluşturur. Başarısız olursa OSError fırlatır."""
    if not IS_WIN:
        raise OSError("Kısayol sadece Windows'ta oluşturulabilir.")
    from ctypes import wintypes
    ole32 = ctypes.windll.ole32
    initialized = ole32.CoInitializeEx(None, 0x2) in (0, 1)  # S_OK / S_FALSE
    link = ctypes.c_void_p()
    persist = ctypes.c_void_p()
    try:
        clsid, iid = GUID(CLSID_SHELL_LINK), GUID(IID_ISHELL_LINK_W)
        hr = ole32.CoCreateInstance(ctypes.byref(clsid), None, 1, ctypes.byref(iid), ctypes.byref(link))
        if hr != 0 or not link:
            raise OSError("Kısayol nesnesi oluşturulamadı (hata 0x%08X)" % (hr & 0xFFFFFFFF))
        _method(link, SL_SET_PATH, wintypes.LPCWSTR)(target)
        if arguments:
            _method(link, SL_SET_ARGUMENTS, wintypes.LPCWSTR)(arguments)
        if workdir:
            _method(link, SL_SET_WORKING_DIR, wintypes.LPCWSTR)(workdir)
        if icon:
            _method(link, SL_SET_ICON_LOCATION, wintypes.LPCWSTR, ctypes.c_int)(icon, 0)
        if description:
            _method(link, SL_SET_DESCRIPTION, wintypes.LPCWSTR)(description)
        pf_iid = GUID(IID_IPERSIST_FILE)
        _method(link, QUERY_INTERFACE, ctypes.c_void_p, ctypes.c_void_p)(ctypes.byref(pf_iid), ctypes.byref(persist))
        _method(persist, PF_SAVE, wintypes.LPCWSTR, wintypes.BOOL)(lnk_path, True)
    finally:
        for obj in (persist, link):
            if obj:
                _method(obj, RELEASE, restype=ctypes.c_ulong)()
        if initialized:
            ole32.CoUninitialize()
