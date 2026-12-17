"""Kısayol: pencere tam ekrandayken de arka plana alır; nasıl alındıysa (tam ekran / pencere) öyle açar.
(Pencere durumu taklit edilir: Xvfb'de pencere yöneticisi yok.)
Çalıştırma: xvfb-run -a python3 tests/arayuz_kisayol_tamekran.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import app as A, core, tema
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
tema.apply(tema.name_of(st.settings))
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1100x760+0+0"); root.update()

state = ["zoomed"]; calls = []
def fake_state(v=None):
    if v is None:
        return state[0]
    calls.append(v); state[0] = v
root.state = fake_state
root.iconify = lambda: (calls.append("iconify"), state.__setitem__(0, "iconic"))
root.deiconify = lambda: calls.append("deiconify")
root.winfo_viewable = lambda: state[0] in ("normal", "zoomed")
front = [True]
root.focus_get = lambda: root if front[0] else None

chk("tam ekran ve öndeyken 'önde' sayılır", a._is_front())
a.hotkey_toggle()
chk("tam ekranda kısayol: arka plana alır (pencere moduna geçmez)", state[0] == "iconic" and "normal" not in calls, calls)
calls.clear(); front[0] = False
a.hotkey_toggle(); front[0] = True
chk("tekrar kısayol: tam ekran açılır", state[0] == "zoomed" and "normal" not in calls, calls)

state[0] = "normal"; calls.clear()
a.hotkey_toggle()
chk("pencere modunda kısayol: arka plana alır", state[0] == "iconic", calls)
calls.clear(); front[0] = False
a.hotkey_toggle(); front[0] = True
chk("tekrar kısayol: pencere modunda açılır", state[0] == "normal" and "zoomed" not in calls, calls)

state[0] = "zoomed"; a.hide(quiet=True); calls.clear(); a.show()
chk("simgeden açınca da tam ekran korunur", state[0] == "zoomed", calls)
state[0] = "normal"; calls.clear(); a.show()
chk("sonra pencere moduna alındıysa öyle kalır", state[0] == "normal", calls)
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
