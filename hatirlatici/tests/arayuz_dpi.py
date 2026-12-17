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
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
root.tk.call("tk", "scaling", 96 / 72.0)
a = A.App(root, st, use_tray=False); root.geometry("1100x760+0+0"); root.update()
a._dpi = 96
chk("enable Windows dışında sessiz", ekran_dpi.enable() is None)
def px(): return tkfont.Font(family=A.FONT, size=10).metrics("linespace")
base_font = px(); base_w = root.winfo_width()
a.check_dpi(); root.update()
chk("DPI bilinmiyorsa hiçbir şey değişmez", a._dpi == 96 and ekran_dpi.current(root) == 96)
monitor[0] = 96; a.check_dpi(); root.update()
chk("aynı ölçek: yeniden kurulmaz", a._dpi == 96)
old_list = a.list
monitor[0] = 144; a.check_dpi(); root.update()
chk("%150 monitöre geçince ölçek 144", a._dpi == 144 and ekran_dpi.current(root) == 144)
chk("yazılar büyüdü", px() > base_font * 1.3, (base_font, px()))
chk("TkDefaultFont da yenilendi", tkfont.nametofont("TkDefaultFont").metrics("linespace") > 0)
chk("pencere içi yeniden kuruldu", a.list is not old_list and a.list.winfo_exists())
chk("pencere büyüdü", root.winfo_width() > base_w * 1.2 or root.winfo_width() >= root.winfo_screenwidth() - 20, root.winfo_width())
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
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
