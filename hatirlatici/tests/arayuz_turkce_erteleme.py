"""Türkçe harf düzeltmesi ve ertelenmiş notu düzenleme testi.
Çalıştırma: xvfb-run -a python3 tests/arayuz_turkce_erteleme.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from datetime import datetime, timedelta
from notdefteri import trklavye
trklavye.install()
import tkinter as tk
from notdefteri import app as A, core
A.messagebox.showinfo = A.messagebox.showwarning = A.messagebox.showerror = lambda *a, **k: print("DIALOG", a[1][:80])
errors = []
A.ask = lambda *a, **k: (print("SORU", a[2][:70]) or k.get("default") or "yes")
st = core.Store(tempfile.mkdtemp())
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1250x820+0+0"); root.update()
R = []
def chk(n, c, i=""): R.append((bool(c), n, i))
def key(w, ks):
    w.event_generate("<KeyPress>", keysym=ks, when="now"); root.update()
class Ev:  # Windows'un gönderdiği tuş olayı (Xvfb'de bu harflerin tuşu yok)
    def __init__(self, w, ch): self.widget, self.char, self.state = w, ch, 0
def bozuk(w, ch):
    """Önce düzeltme bağlantısı çalışır; harf ona hiç uğramazsa normal yazılır."""
    assert "TrKlavye" in w.bindtags()
    if trklavye._on_key(Ev(w, ch)) != "break":
        w.insert("insert", ch)
    root.update()
BOZUK = list("ÞÝÐþýð")

a.open_new_note(); root.update()
a.title_entry.focus_force(); root.update()
key(a.title_entry, "K")
for ch in BOZUK: bozuk(a.title_entry, ch)
chk("başlık: Þ Ý Ð þ ý ð -> Ş İ Ğ ş ı ğ", a.title_var.get() == "KŞİĞşığ", a.title_var.get())
T = a.body_text; T.focus_force(); root.update()
a.rich_editor.toggle("b"); root.update()
for ch in BOZUK: bozuk(T, ch)
chk("not alanı düzeldi", a.rich_editor.plain().strip() == "ŞİĞşığ", a.rich_editor.plain())
chk("kalın yazı stili korundu", "b" in T.tag_names("1.2"), T.tag_names("1.2"))
a.date_entry.focus_force(); root.update()
chk("tarih alanı atlanır", trklavye._on_key(Ev(a.date_entry, "Þ")) is None)

# Ertelenmiş not
now = datetime.now().replace(second=0, microsecond=0)
ilk = now - timedelta(hours=2); ert = now + timedelta(hours=2)
n = core.new_note(); n.update(title="DOSB ve EFG ÖDEMELERI", remind=True, remind_at=core.to_iso(ilk))
core.schedule_on_save(n); core.snooze(n, ert); st.upsert(n)
a.reset_editor = lambda: True
a.refresh_list(); a.edit_note(n["id"])
a.current_id = n["id"]; root.update()
chk("düzenlede ertelenen gün", a.date_var.get() == ert.strftime("%d.%m.%Y"), a.date_var.get())
chk("düzenlede ertelenen saat", a.time_var.get() == ert.strftime("%H:%M"), a.time_var.get())
chk("ertelendi bilgisi", "Ertelendi" in a.dt_hint.cget("text"), a.dt_hint.cget("text"))
root.update(); root.after(200); root.update()
import subprocess; subprocess.run(["import", "-window", "root", "/tmp/claude-0/s/503732814786/scratchpad/ertele.png"])
a.title_var.set("DOSB ve EFG ÖDEMELERİ YAPILACAK"); a.save(); root.update()
m = st.get(n["id"])
chk("kayıtta ertelenen saat korunur", m["next_at"] == core.to_iso(ert), m["next_at"])

# Tekrarlı not ertelenmiş: saat değişmezse korunsun
r = core.new_note(); r.update(title="Günlük kontrol", remind=True, remind_at=core.to_iso(now - timedelta(days=3)))
r["repeat"] = {"type": "daily", "days": [], "every": 1, "unit": "hour"}
core.schedule_on_save(r); sn = now + timedelta(minutes=45); core.snooze(r, sn); st.upsert(r)
a.load_note(st.get(r["id"])); a.current_id = r["id"]; root.update()
a.title_var.set("Günlük kontrol (düzenlendi)"); a.save(); root.update()
chk("tekrarlıda ertelenen saat korunur", st.get(r["id"])["next_at"] == core.to_iso(sn), st.get(r["id"])["next_at"])

# Saat elle değiştirilirse yeni saat geçerli
a.load_note(st.get(n["id"])); a.current_id = n["id"]; root.update()
yeni = now + timedelta(days=1)
a.date_var.set(yeni.strftime("%d.%m.%Y")); a.time_var.set("10:30"); a.save(); root.update()
chk("saat değişince yeni saat", st.get(n["id"])["next_at"] == yeni.strftime("%Y-%m-%dT10:30"), st.get(n["id"])["next_at"])
from notdefteri import sticky
dz = core.new_note(); dz.update(title="Hatırlatmasız"); core.schedule_on_save(dz); st.upsert(dz)
ids = [x["id"] for x in sticky.upcoming(st.notes, 50, only_timed=True)]
chk("yapışkan: sadece hatırlatmalı", dz["id"] not in ids and n["id"] in ids, ids)
chk("yapışkan: kapatılınca hepsi", dz["id"] in [x["id"] for x in sticky.upcoming(st.notes, 50)])
chk("Tk hatası yok", not errors, errors[:1])
for c, nm, i in R: print("OK  " if c else "HATA", nm, "" if c else i)
print(sum(c for c, *_ in R), "/", len(R))
