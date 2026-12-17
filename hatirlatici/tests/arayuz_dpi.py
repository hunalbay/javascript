"""İki monitör testi (Windows'un monitör bilgisi taklit edilir): yazılar her ekranda aynı boyutta,
pencere ekran dışına / görev çubuğunun altına taşmaz, başka ekrana geçince aynı oranı kaplar.
Çalıştırma: xvfb-run -a python3 tests/arayuz_dpi.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from tkinter import font as tkfont
from notdefteri import app as A, core, tema, ekran_dpi
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
A.ask = lambda *a, **k: k.get("default") or "yes"
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
n = core.new_note(); n.update(title="Deneme"); st.upsert(n)
tema.apply(tema.name_of(st.settings))
area = [(0, 0, 1366, 728)]          # küçük ekran, alttaki 40 px görev çubuğu
ekran_dpi.work_area = lambda win: area[0]
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
root.tk.call("tk", "scaling", 96 / 72.0)
a = A.App(root, st, use_tray=False); root.update(); a.check_dpi(); root.update()
def inside(ar):
    root.update(); fw, fh = ekran_dpi.frame_size(root)
    return (root.winfo_x() >= ar[0] and root.winfo_y() >= ar[1] and
            root.winfo_x() + root.winfo_width() + fw <= ar[2] and root.winfo_y() + root.winfo_height() + fh <= ar[3])
def geo(): return (root.winfo_x(), root.winfo_y(), root.winfo_width(), root.winfo_height())
chk("açılışta görev çubuğunun altına taşmaz", inside(area[0]), geo())
chk("Windows dışında sessiz", ekran_dpi.enable() is None and ekran_dpi.system_dpi() is None and not ekran_dpi.mouse_down())
def px(): return tkfont.Font(family=A.FONT, size=10).metrics("linespace")
font0, list0 = px(), a.list

# büyük ekran (sağda), ölçek farklı olsa da yazılar aynı
area[0] = (0, 0, 1800, 1060); a._area = area[0]
root.geometry("1100x700+100+50"); root.update(); a.check_dpi(); root.update()
area[0] = (0, 0, 1400, 760)   # laptop ekranına geçti
a.check_dpi(); root.update()
chk("başka ekrana geçince yazılar aynı boyutta", px() == font0 and ekran_dpi.current(root) == 96)
chk("pencere içi yeniden kurulmaz (yarım not kaybolmaz)", a.list is list0)
chk("başka ekranda aynı oran (genişlik)", abs(root.winfo_width() / 1400 - 1100 / 1800) < 0.05, geo())
chk("başka ekranda görev çubuğunun üstünde", inside(area[0]), geo())
area[0] = (0, 0, 1800, 1060); a.check_dpi(); root.update()
chk("geri dönünce eski boyut", abs(root.winfo_width() - 1100) < 20, geo())

# ekran dışına sürükleme
root.geometry("900x660+1500+700"); root.update(); a.check_dpi(); root.update()
chk("sağdan / alttan taşan pencere içeri alınır", inside(area[0]), geo())
chk("boyutu korunur", (root.winfo_width(), root.winfo_height()) == (900, 660), geo())
root.geometry("900x660+-300+-50"); root.update(); a.check_dpi(); root.update()
chk("soldan / üstten taşan pencere içeri alınır", inside(area[0]) and root.winfo_x() >= 0 and root.winfo_y() >= 0, geo())
ekran_dpi.mouse_down = lambda: True
root.geometry("900x660+1500+700"); root.update(); a.check_dpi(); root.update()
chk("sürüklerken dokunulmaz", root.winfo_x() == 1500, geo())
ekran_dpi.mouse_down = lambda: False
root.after_cancel(a._dpi_job); a.check_dpi(); root.update()
chk("bırakınca içeri alınır", inside(area[0]), geo())
root.geometry("2500x1400+0+0"); root.update(); a.check_dpi(); root.update()
chk("ekrandan büyük pencere küçültülür", inside(area[0]), geo())
root.geometry("1300x900+300+400"); root.update()
a.show(); root.update()
chk("öne getirince ekrana sığdırılır", inside(area[0]))
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
