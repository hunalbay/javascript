"""Hızlı not kısayolu testi (Windows'un kısayol kaydı taklit edilir).
Çalıştırma: xvfb-run -a python3 tests/arayuz_kisayol.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import app as A, core, kisayol_tusu as K, widgets
errors = []
A.ask = lambda *a, **k: k.get("default") or "yes"
K.supported = lambda: True
BUSY = {"B"}           # bu tuşu "başka bir program" kullanıyor
started = []
def fake_start(self, hk):
    hk = K.normalize(hk); started.append(hk)
    ok = hk["key"] not in BUSY
    self.current = hk if ok else None
    return ok
K.GlobalHotkey.start = fake_start
K.GlobalHotkey.stop = lambda self: setattr(self, "current", None)

st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1100x760+0+0"); root.update()
R = []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
class Ev:
    def __init__(self, keysym, state=0): self.keysym, self.state = keysym, state

chk("varsayılan Win+Shift+N", K.text(a.hotkey_setting()) == "⊞ Win + Shift + N", K.text(a.hotkey_setting()))
chk("açılışta kaydedildi", a.hotkey_status == "ok" and started[-1] == {"mods": ["win", "shift"], "key": "N"})
chk("bozuk ayar varsayılana döner", K.normalize({"mods": [], "key": "?"}) == K.DEFAULT)
chk("F tuşu", K.vk_of("F5") == 0x74 and K.key_from_keysym("Shift_L") is None)

class Simge:  # saatin yanındaki simge (Windows'ta gerçek); gizleyince pencere tamamen kaybolur
    def balloon(self, *a): pass
    def stop(self): pass
    def set_tooltip(self, *a): pass
a.tray = Simge()
# arka plandayken basınca: öne gelir, yeni not açılır
a.hide(quiet=True); root.update()
a.requests.put("hotkey"); a.poll_requests(); root.update()
chk("basınca pencere açılır", root.state() == "normal")
chk("basınca not alanı açılmaz, notlar görünür", not a.editor_shown)
a.open_new_note(); a.title_var.set("yarım kalan not"); root.update()
a._is_front = lambda: True
a.hotkey_toggle(); root.update()
chk("tekrar basınca arka plana gider", root.state() == "withdrawn", root.state())
a._is_front = lambda: False
a.hotkey_toggle(); root.update()
chk("yeniden açınca yarım not duruyor", a.editor_shown and a.title_var.get() == "yarım kalan not")
chk("not kaydedilmedi", len(st.notes) == 0)
a.open_settings(); a.settings_page.show("genel"); root.update()
a.hotkey_toggle(); root.update()   # ayarlar açıkken basınca nota döner
chk("ayarlar açıkken basınca notlara döner (yarım not korunur)", not a.settings_page.winfo_ismapped() and a.editor_shown)
a.close_editor(); a.open_new_note(); root.update(); a.hide(quiet=True); root.update()
a.hotkey_toggle(); root.update()
chk("boş not alanı açıksa kapanır", not a.editor_shown and root.state() == "normal")

# ayarlardan değiştirme
a.open_settings(); a.settings_page.show("genel"); root.update()
sv = a.settings_page
box = sv._hk_holder.master
sv._hk_record(box); root.update()
sv._hk_key(box, Ev("k", 0)); root.update()
chk("yardımcı tuşsuz kabul edilmez", a.hotkey_setting()["key"] == "N")
sv._hk_key(box, Ev("Control_L", 0x4)); root.update()
chk("sadece Ctrl'e basınca beklenir", a.hotkey_setting()["key"] == "N")
sv._hk_key(box, Ev("k", 0x4 | 0x8)); root.update()
chk("Ctrl+Alt+K kaydedildi", st.settings.get("hotkey") == {"mods": ["ctrl", "alt"], "key": "K"}, st.settings.get("hotkey"))
chk("yeni kısayol çalışıyor", a.hotkey_status == "ok" and a.hotkey.current["key"] == "K")
sv._hk_record(box); sv._hk_key(box, Ev("b", 0x4)); root.update()
chk("dolu kısayol: eskisi korunur", st.settings.get("hotkey")["key"] == "K" and a.hotkey_status == "ok")
labels = [w.cget("text") for w in sv._hk_holder.winfo_children() if isinstance(w, tk.Label)]
chk("dolu kısayol uyarısı", any("başka bir program" in t for t in labels), labels)
sv._hk_record(box); sv._hk_key(box, Ev("Escape")); root.update()
chk("Esc ile vazgeç", st.settings.get("hotkey")["key"] == "K" and a.hotkey_status == "ok")
sv._hk_save(box, dict(K.DEFAULT)); root.update()
chk("Varsayılan'a dönüş", a.hotkey_setting() == K.DEFAULT)
sv.hk_var.set(False); sv._hk_enable(box); root.update()
chk("kısayol kapatılınca kaydı kalkar", a.hotkey_status == "kapali" and a.hotkey.current is None)
sv.hk_var.set(True); sv._hk_enable(box); root.update()
chk("yeniden açılır", a.hotkey_status == "ok")
chk("anahtar parlak yeşil", widgets.Switch.ON == "#22c55e")
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
