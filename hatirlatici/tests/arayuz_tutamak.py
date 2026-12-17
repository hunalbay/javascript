"""Sağ alt köşedeki boyutlandırma tutamağı.
Çalıştırma: xvfb-run -a python3 tests/arayuz_tutamak.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import app as A, core, tema, ekran_dpi
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
A.ask = lambda *a, **k: k.get("default") or "yes"
ekran_dpi.work_area = lambda win: (0, 0, 1700, 1000)
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
tema.apply(tema.name_of(st.settings))
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.minsize(500, 400); root.geometry("1000x700+0+0"); root.update()
g = a.grip
chk("tutamak sağ alt köşede", g.winfo_manager() == "place" and
    abs(g.winfo_rootx() + g.winfo_width() - (root.winfo_rootx() + root.winfo_width())) <= 5 and
    abs(g.winfo_rooty() + g.winfo_height() - (root.winfo_rooty() + root.winfo_height())) <= 5)
chk("tutma alanı en az 16 px", g.winfo_width() >= 16 and g.winfo_height() >= 16)
chk("üstünde boyutlandırma imleci", g.cget("cursor") in ("size_nw_se", "bottom_right_corner"))
chk("sürüm yazısıyla çakışmaz", a.status.master.winfo_rootx() + a.status.master.winfo_width() <= g.winfo_rootx())
class E:
    def __init__(s, x, y): s.x_root, s.y_root = x, y
a._grip_press(E(500, 500)); a._grip_drag(E(650, 580)); root.update()
chk("sürükleyince büyür", (root.winfo_width(), root.winfo_height()) == (1150, 780), (root.winfo_width(), root.winfo_height()))
a._grip_drag(E(-900, -900)); root.update()
chk("en küçük boyutun altına inmez", (root.winfo_width(), root.winfo_height()) == (500, 400))
a._grip_drag(E(5000, 5000)); root.update()
chk("ekrandan / görev çubuğundan taşmaz", root.winfo_width() <= 1700 and root.winfo_height() <= 1000, (root.winfo_width(), root.winfo_height()))
a.set_note_side("sag"); root.update()
chk("yeniden kurulunca tutamak yine var", a.grip.winfo_exists() and a.grip.winfo_manager() == "place")
a.open_settings(); root.update()
w = root.winfo_containing(a.grip.winfo_rootx() + 8, a.grip.winfo_rooty() + 8)
chk("ayarlar açıkken de tutamak görünür", w is a.grip, w)
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
