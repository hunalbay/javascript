"""İkinci monitör / ekran ölçeği testi (Windows'un DPI bilgisi taklit edilir).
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
monitor = [None]
ekran_dpi.window_dpi = lambda win: monitor[0]
area = [(0, 0, 1366, 728)]          # küçük ekran, alttaki 40 px görev çubuğu
ekran_dpi.work_area = lambda win: area[0]
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
root.tk.call("tk", "scaling", 96 / 72.0)
a = A.App(root, st, use_tray=False); root.update()
def inside(ar):
    root.update(); fw, fh = ekran_dpi.frame_size(root)
    return (root.winfo_x() >= ar[0] and root.winfo_y() >= ar[1] and
            root.winfo_x() + root.winfo_width() + fw <= ar[2] and root.winfo_y() + root.winfo_height() + fh <= ar[3])
chk("açılışta görev çubuğunun altına taşmaz", inside(area[0]),
    (root.winfo_x(), root.winfo_y(), root.winfo_width(), root.winfo_height()))
area[0] = (0, 0, 1800, 1060)
root.geometry("1100x760+0+0"); root.update()
a._dpi = 96; a._area = area[0]
chk("enable Windows dışında sessiz", ekran_dpi.enable() is None)
def px(): return tkfont.Font(family=A.FONT, size=10).metrics("linespace")
base_font = px(); base_w = root.winfo_width()
a.check_dpi(); root.update()
chk("DPI bilinmiyorsa hiçbir şey değişmez", a._dpi == 96 and ekran_dpi.current(root) == 96)
monitor[0] = 96; a.check_dpi(); root.update()
chk("aynı ölçek: yeniden kurulmaz", a._dpi == 96)
old_list = a.list
area[0] = (0, 0, 1800, 1060)  # aynı monitör boyutu: ölçek oranında büyür
monitor[0] = 144; a.check_dpi(); root.update()
chk("%150 monitöre geçince ölçek 144", a._dpi == 144 and ekran_dpi.current(root) == 144)
chk("yazılar büyüdü", px() > base_font * 1.3, (base_font, px()))
chk("TkDefaultFont da yenilendi", tkfont.nametofont("TkDefaultFont").metrics("linespace") > 0)
chk("pencere içi yeniden kuruldu", a.list is not old_list and a.list.winfo_exists())
chk("aynı çözünürlükte monitör: pencere aynı boyutta kalır (ekranı doldurmaz)",
    abs(root.winfo_width() - base_w) <= 2 and inside(area[0]), (base_w, root.winfo_width()))
a.open_detail(n["id"]); root.update()
monitor[0] = 96; a.check_dpi(); root.update()
chk("%100 monitöre dönünce eski hâl", a._dpi == 96 and abs(px() - base_font) <= 1)
chk("açık not yeniden açıldı", a.detail_shown and a.detail.note_id == n["id"])
a.close_detail(); a.open_new_note(); a.title_var.set("yarım kalan yazı"); root.update()
monitor[0] = 120; a.check_dpi(); root.update()
chk("kaydedilmemiş yazı varken beklenir", a._dpi == 96 and a._dpi_pending == 120 and a.title_var.get() == "yarım kalan yazı")
a.save(); root.update(); a.check_dpi(); root.update()
chk("not kaydedilince ölçek uygulanır", a._dpi == 120 and a._dpi_pending is None)
chk("not kaydedildi", any(x["title"] == "yarım kalan yazı" for x in st.notes))
# farklı boyutta monitör: ekranın aynı oranını kaplar
monitor[0] = 96; area[0] = (0, 0, 1800, 1060); a.check_dpi(); root.update()
root.geometry("1100x700+100+50"); root.update(); a.check_dpi(); root.update()
area[0] = (0, 0, 1400, 760); monitor[0] = 120; a.check_dpi(); root.update()
chk("başka monitöre geçince ekranın aynı oranı (genişlik)", abs(root.winfo_width() / 1400 - 1100 / 1800) < 0.05,
    root.winfo_width())
chk("başka monitörde de görev çubuğunun üstünde", inside(area[0]),
    (root.winfo_x(), root.winfo_y(), root.winfo_width(), root.winfo_height()))
root.geometry("1300x900+300+400"); root.update()
a.show(); root.update()
chk("öne getirince ekrana sığdırılır", inside(area[0]))
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
