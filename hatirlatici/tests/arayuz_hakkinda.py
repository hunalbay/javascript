"""Ayarlar > Hakkında: geliştirici ile iletişim ve telif uyarısı.
Çalıştırma: xvfb-run -a python3 tests/arayuz_hakkinda.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from urllib.parse import unquote
import tkinter as tk
from notdefteri import app as A, core, tema, widgets
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
opened = []
import webbrowser; webbrowser.open = lambda url, *a, **k: opened.append(url) or True
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
tema.apply(tema.name_of(st.settings))
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1250x800+0+0"); root.update()
a.open_settings(); p = a.settings_page; p.show("hakkinda"); root.update()
def texts(w):
    out = []
    for c in w.winfo_children():
        try: out.append(c.cget("text"))
        except tk.TclError: pass
        out += texts(c)
    return out
T = " | ".join(t for t in texts(p) if isinstance(t, str))
chk("e-posta adresi görünür", A.CONTACT_EMAIL in T and p.mail_label.winfo_ismapped())
chk("iletişim başlığı", "Geliştirici ile iletişim" in T)
chk("telif başlığı", "Copyright © 2026" in T and "Tüm hakları saklıdır" in T)
chk("telif metni (FSEK)", "5846 sayılı" in T and "yasaktır" in T)
chk("yeşil: ücretsiz kullanım / paylaşım / dağıtım", "Ücretsiz kullanabilir, paylaşabilir ve dağıtabilirsiniz" in T
    and p.license_free.cget("fg") == widgets.OK_FG,
    p.license_free.cget("fg"))
chk("kırmızı: değiştirmek yasak", "Değiştirmek kesinlikle yasaktır" in T and "en ufak bir değişiklik" in T
    and p.license_deny.cget("fg").lower() == "#e03131", p.license_deny.cget("fg"))
chk("yazar adı", "Onur Gülçiçek tarafından geliştirilmiştir" in T)
chk("program dili: 'uygulama' yok", "uygulama" not in T.lower())
p.mail_btn.command() if hasattr(p.mail_btn, "command") else A.open_mail(); root.update()
if not opened: A.open_mail()
u = opened[-1] if opened else ""
chk("E-posta yaz: mailto açar", u.startswith("mailto:" + A.CONTACT_EMAIL + "?"), u)
chk("konu ve sürüm hazır", "Sürüm " + A.APP_VERSION in unquote(u) and "Öneri" in unquote(u), unquote(u))
p.copy_btn.command() if hasattr(p.copy_btn, "command") else None
p.copy_btn.event_generate("<ButtonRelease-1>") if not hasattr(p.copy_btn, "command") else None
root.update()
try: clip = root.clipboard_get()
except tk.TclError: clip = ""
chk("Kopyala: adres panoda", clip == A.CONTACT_EMAIL, clip)
lb = p.copyright_label
chk("telif yazısı kutuya tam sığar", lb.winfo_reqwidth() <= lb.master.winfo_width() + 2 and int(str(lb.cget("wraplength"))) > 700,
    (lb.winfo_reqwidth(), lb.master.winfo_width(), lb.cget("wraplength")))
a.set_theme("Koyu"); root.update(); a.settings_page.show("hakkinda"); root.update()
chk("koyu temada da açılır", a.settings_page.mail_label.winfo_ismapped())
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
