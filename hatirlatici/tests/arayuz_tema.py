"""Tema testi: varsayılan Pastel mavi, tema değiştirme, kaydedilmemiş notta sorma, koyu temada renkli yazı.
Çalıştırma: xvfb-run -a python3 tests/arayuz_tema.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import app as A, core, tema, widgets
errors = []
answer = ["discard"]
A.ask = lambda *a, **k: answer[0]
st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
n = core.new_note(); n.update(title="Renkli")
n["rich"] = {"v": 1, "items": [{"t": "siyah ", "s": ["fg:#1f2430"]}, {"t": "boyalı", "s": ["bg:#ffe066"]}]}
n["body"] = "siyah boyalı"; core.schedule_on_save(n); st.upsert(n)
R = []
def chk(name, cond, info=""): R.append((bool(cond), name, info))

chk("varsayılan tema Pastel mavi", tema.name_of(st.settings) == "Pastel mavi")
chk("bilinmeyen tema adı Pastel mavi'ye döner", tema.name_of({"theme": "Yok"}) == "Pastel mavi")
st.settings["theme"] = "Koyu"   # koyu tema denetimleri
tema.apply(tema.name_of(st.settings))
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1100x720+0+0"); root.update()
chk("koyu: pencere zemini", root.cget("bg") == tema.THEMES["Koyu"]["BG"], root.cget("bg"))
chk("koyu: liste zemini", a.list.cget("bg") == tema.THEMES["Koyu"]["CARD"])
chk("koyu: modüllere yazıldı", widgets.CARD == A.CARD == tema.THEMES["Koyu"]["CARD"])
a.open_detail(n["id"]); root.update()
t = a.detail.text
chk("koyu: siyah yazı temanın yazı rengiyle", t.tag_cget("fg:#1f2430", "foreground") == tema.THEMES["Koyu"]["TEXT"])
chk("koyu: boyalı yazı koyu renkte", t.tag_cget("bg:#ffe066", "foreground") == "#1f2328")
a.close_detail()

for name in tema.THEMES:
    if name == "Koyu":
        continue
    a.set_theme(name); root.update()
    chk("%s uygulandı" % name, tema.current == name and st.settings.get("theme") == name)
    chk("%s: liste zemini" % name, a.list.cget("bg") == tema.THEMES[name]["CARD"])
    chk("%s: ayarlar Görünüm'de açık" % name, a.settings_page.current == "gorunum" and a.settings_page.winfo_ismapped())
a.close_settings()
chk("not sayısı değişmedi", len(st.notes) == 1)

a.set_theme("Koyu"); a.close_settings()
a.open_new_note(); a.title_var.set("yarım not"); root.update()
answer[0] = None   # İptal
a.set_theme("Beyaz"); root.update()
chk("kaydedilmemiş notta İptal: tema değişmez", tema.current == "Koyu" and a.editor_shown)
answer[0] = "discard"
a.set_theme("Beyaz"); root.update()
chk("Kaydetme deyince tema değişir", tema.current == "Beyaz")
chk("yarım not kaydedilmedi", len(st.notes) == 1)
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
