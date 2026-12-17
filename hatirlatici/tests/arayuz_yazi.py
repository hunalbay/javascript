"""Yazı tipi / boyutu ayarı ve iki ekranda yazı boyutu (Windows ekran ölçekleri taklit edilir).
Çalıştırma: xvfb-run -a python3 tests/arayuz_yazi.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from tkinter import font as tkfont
from notdefteri import app as A, core, tema, ekran_dpi, yazi, widgets
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
A.ask = lambda *a, **k: k.get("default") or "yes"
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
n = core.new_note(); n.update(title="Deneme"); st.upsert(n)
tema.apply(tema.name_of(st.settings))
area = [(0, 0, 1800, 1060)]
ekran_dpi.work_area = lambda win: area[0]
# Windows ölçeği: laptop %125 (120), büyük ekran %100 (96)
scale = {"laptop": 120, "buyuk": 96, "bilinmiyor": None}; where = ["laptop"]
ekran_dpi.window_dpi = lambda win: scale[where[0]]
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
root.tk.call("tk", "scaling", 120 / 72.0)            # Windows ana ekran ölçeği %125
a = A.App(root, st, use_tray=False); root.geometry("1100x760+0+0"); root.update(); a.check_dpi(); root.update()
def px(): return tkfont.Font(family=widgets.FONT, size=10).metrics("linespace")
def dpi(): return ekran_dpi.current(root)
chk("açılış: ana ekran ölçeği", dpi() == 120, dpi())
chk("varsayılan yazı tipi", widgets.FONT == yazi.DEFAULT_FAMILY and A.FONT == yazi.DEFAULT_FAMILY)

# ---- iki ekran: gözle aynı boyut
where[0] = "buyuk"; area[0] = (0, 0, 1800, 1060)
a.check_dpi(); root.update()
chk("büyük ekranda Windows'un o ekran ölçeği", dpi() == 96, dpi())
chk("pencere içi yeniden kuruldu", a.list.winfo_exists())
where[0] = "laptop"; a.check_dpi(); root.update()
chk("laptopa dönünce eski boyut", dpi() == 120, dpi())
chk("ölçek bilinmezse ana ekran ölçeği", ekran_dpi.monitor_dpi(root, 120) == 120 and
    (where.__setitem__(0, "bilinmiyor") or ekran_dpi.monitor_dpi(root, 120) == 120))
where[0] = "laptop"
a.open_new_note(); a.title_var.set("yarım not"); root.update()
where[0] = "buyuk"; a.check_dpi(); root.update()
chk("kaydedilmemiş yazı varken beklenir", dpi() == 120 and a._text_pending and a.title_var.get() == "yarım not")
a.save(); root.update(); a.check_dpi(); root.update()
chk("kaydedince uygulanır", dpi() == 96 and a._text_pending is None, dpi())
where[0] = "laptop"; a.check_dpi(); root.update()

# ---- ayarlar: yazı boyutu
a.open_settings(); a.settings_page.show("gorunum"); root.update()
sv = a.settings_page
chk("Görünüm'de Yazı bölümü", hasattr(sv, "font_var") and set(sv.size_btns) == {"Küçük", "Normal", "Büyük", "Çok büyük"})
chk("varsayılan Normal seçili", sv.size_btns["Normal"].active if hasattr(sv.size_btns["Normal"], "active") else True)
p0 = px()
a.set_font(scale=1.15); root.update()
chk("Büyük: yazılar büyür", px() > p0 and abs(dpi() - 120 * 1.15) <= 1, (p0, px(), dpi()))
chk("ayar kaydedildi", st.settings["font_scale"] == 1.15)
chk("ayarlar açık kalır", a.settings_page.winfo_ismapped())
where[0] = "buyuk"; a.check_dpi(); root.update()
chk("büyük ekranda da seçilen boyut", abs(dpi() - 96 * 1.15) <= 1, dpi())
where[0] = "laptop"; a.check_dpi(); root.update()
# boyut düğmeleri ile ekran kontrolü aynı değeri verir (birbirini bozmaz)
for sc in (0.9, 1.0, 1.15, 1.0):
    a.set_font(scale=sc); root.update(); d1 = dpi(); a.check_dpi(); root.update()
    chk("boyut %d%%: düğme ve ekran kontrolü aynı" % round(sc * 100), d1 == dpi() == round(120 * sc), (d1, dpi()))
a.set_font(scale=1.15); root.update()

# ---- yazı tipi
fams = yazi.available(root)
chk("yazı tipi listesi: varsayılan ilk", fams[0] == yazi.DEFAULT_FAMILY and yazi.label(fams[0]).endswith("(varsayılan)"))
other = "DejaVu Serif" if "DejaVu Serif" in tkfont.families(root) else fams[-1]
a.set_font(family=other); root.update()
chk("yazı tipi değişti", widgets.FONT == other and A.FONT == other and st.settings.get("font_family") == other)
chk("liste yeni yazı tipiyle", a.list.title_font.actual("family") == tkfont.Font(family=other).actual("family"))
a.open_new_note(); a.title_var.set("yarım"); root.update()
A.ask = lambda *x, **k: None                         # "İptal": değişmez
a.set_font(scale=1.3); root.update()
chk("kaydedilmemiş notta İptal: değişmez", st.settings["font_scale"] == 1.15 and a.title_var.get() == "yarım")
A.ask = lambda *x, **k: "discard"
a.set_font(family=yazi.DEFAULT_FAMILY, scale=1.0); root.update()
chk("Varsayılana dön", widgets.FONT == yazi.DEFAULT_FAMILY and "font_family" not in st.settings and dpi() == 120)
st2 = core.Store(st.dir)
chk("yeniden açılışta ayar korunur", yazi.scale_of(st2.settings) == 1.0 and yazi.family_of(st2.settings) == yazi.DEFAULT_FAMILY)
chk("bozuk ayar güvenli", yazi.scale_of({"font_scale": "x"}) == 1.0 and yazi.scale_of({"font_scale": 9}) == 1.6)
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
