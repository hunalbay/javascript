"""Listedeki "⏰ Ertele" kutucuğu, Ertele penceresi, nota ekran görüntüsü yapıştırma ve varsayılan tema.
Çalıştırma: xvfb-run -a python3 tests/arayuz_ertele_resim.py"""
import sys, tempfile, traceback, os, struct
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from datetime import datetime, timedelta
import tkinter as tk
from notdefteri import app as A, core, resim, tema
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
A.ask = lambda *a, **k: k.get("default") or "yes"
msgs = []
A.messagebox.showerror = lambda *a, **k: msgs.append(a[0])

st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
chk("varsayılan tema Pastel mavi", tema.DEFAULT == "Pastel mavi" and tema.name_of(st.settings) == "Pastel mavi")
chk("kayıtlı tema korunur", tema.name_of({"theme": "Koyu"}) == "Koyu")
tema.apply(tema.name_of(st.settings))
now = datetime.now().replace(second=0, microsecond=0)
ids = []
for t, m in (("GECİKEN", -20), ("YAKIN", 33)):
    n = core.new_note(); n.update(title=t, remind=True, remind_at=core.to_iso(now + timedelta(minutes=m)))
    core.schedule_on_save(n); st.upsert(n); ids.append(n["id"])
plain = core.new_note(); plain.update(title="HATIRLATMASIZ"); st.upsert(plain)

root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1100x760+0+0"); root.update()

# ---------------------------------------------------------------- Ertele
P = a.list.parts
chk("geciken notta Ertele kutucuğu", P[ids[0]]["snooze"] is not None and P[ids[0]]["snooze"].winfo_manager() == "pack")
chk("yaklaşan notta Ertele kutucuğu", P[ids[1]]["snooze"] is not None)
chk("hatırlatmasız notta yok", plain["id"] not in P or P[plain["id"]].get("snooze") is None)
P[ids[0]]["snooze"].event_generate("<Button-1>"); root.update()
d = a.snooze_dlg
chk("tıklayınca Ertele penceresi açılır", d is not None and d.winfo_exists())
chk("şu anki saat görünür", d.now_lbl.cget("text") == core.fmt_dt(datetime.now()), d.now_lbl.cget("text"))
chk("hatırlatma ve geçen süre görünür", "geçti" in d.due_lbl.cget("text"), d.due_lbl.cget("text"))
chk("not alanı açılmadı", not a.editor_shown)
d.quick(60); root.update()
nx = core.from_iso(st.get(ids[0])["next_at"])
chk("1 saat erteleme", abs((nx - datetime.now()).total_seconds() - 3600) < 120 and a.snooze_dlg is None)
chk("ertelenince kırmızı zemin kalkar", not a.list.parts[ids[0]].get("late"))
a.open_snooze(ids[1]); a.snooze_dlg.quick(None)
nx = core.from_iso(st.get(ids[1])["next_at"])
chk("Yarın 09:00", nx.date() == (datetime.now() + timedelta(days=1)).date() and nx.strftime("%H:%M") == "09:00")
a.open_snooze(ids[1]); d = a.snooze_dlg
d.date_var.set("01.01.2020"); d.time_var.set("10:00"); d.confirm()
chk("geçmiş zaman reddedilir", msgs and msgs[-1] == "Geçmiş zaman" and a.snooze_dlg is d)
A.Popup.set_day(d, None); d.time_var.set("10:30"); d.confirm()
nx = core.from_iso(st.get(ids[1])["next_at"])
chk("Pazartesi 10:30", nx.weekday() == 0 and nx.strftime("%H:%M") == "10:30" and nx > datetime.now())
a.open_snooze(ids[1]); a.snooze_dlg.event_generate("<Escape>"); root.update()
chk("Esc ile vazgeç", a.snooze_dlg is None and core.from_iso(st.get(ids[1])["next_at"]) == nx)
a.open_snooze(ids[0]); first = a.snooze_dlg; a.open_snooze(ids[1]); root.update()
chk("aynı anda tek pencere", not first.winfo_exists() and a.snooze_dlg.note_id == ids[1])
a.snooze_dlg.cancel()

# ---------------------------------------------------------------- ekran görüntüsü
def make_dib(w, h, bpp, comp=0, top_down=False):
    stride = ((w * bpp + 31) // 32) * 4
    hdr = struct.pack("<IiiHHIIiiII", 40, w, -h if top_down else h, 1, bpp, comp, 0, 0, 0, 0, 0)
    masks = struct.pack("<III", 0xff0000, 0xff00, 0xff) if comp == 3 else b""
    rows = []
    for y in range(h):               # üst yarı kırmızı, alt yarı mavi
        ry = y if top_down else h - 1 - y
        px = (b"\x00\x00\xff" if ry < h // 2 else b"\xff\x00\x00") + (b"\x00" if bpp == 32 else b"")
        row = px * w
        rows.append(row + b"\x00" * (stride - len(row)))
    return hdr + masks + b"".join(rows)

for bpp, comp, td in ((32, 0, False), (24, 0, False), (32, 3, True)):
    ppm = resim.dib_to_ppm(make_dib(7, 4, bpp, comp, td))
    img = tk.PhotoImage(data=ppm, format="ppm")
    chk("DIB %d bit%s%s çevrilir" % (bpp, " maskeli" if comp else "", " yukarıdan" if td else ""),
        img.width() == 7 and img.get(0, 0) == (255, 0, 0) and img.get(6, 3) == (0, 0, 255), (img.get(0, 0), img.get(6, 3)))
chk("bozuk veri güvenli", resim.dib_to_ppm(b"abc") is None and resim.dib_to_ppm(make_dib(3, 3, 8)) is None)

resim.clipboard_dib = lambda: make_dib(1400, 700, 32)
a.edit_note(ids[1]); root.update()
T = a.rich_editor.text
T.delete("1.0", "end"); T.insert("end", "Ekstre farkı:\n"); T.mark_set("insert", "end-1c")
T.event_generate("<<Paste>>"); root.update()
chk("Ctrl+V ile resim eklendi", len(T.images) == 1)
box = next(iter(T.images.values()))
chk("resim veriler\\resimler klasöründe", os.path.isfile(os.path.join(st.dir, "resimler", box.info["file"])), box.info)
chk("küçültülerek gösterilir", box.thumb.width() <= box.MAX_W and box.info["w"] == 1400, box.thumb.width())
caps = [w.cget("text") for f in box.winfo_children() for w in [f] + list(f.winfo_children()) if isinstance(w, tk.Label) and w.cget("text")]
chk("açıklama satırı", any("Ekran görüntüsü · 1400×700" in c for c in caps), caps)
T.insert("end", "\nKontrol edildi.")
a.save(); root.update()
n = st.get(ids[1])
chk("notta resim kaydı", any("image" in it for it in n["rich"]["items"]))
chk("düz metinde [Ekran görüntüsü]", "[Ekran görüntüsü]" in n["body"], n["body"])
a.close_editor(); a.open_detail(ids[1]); root.update()
chk("ayrıntı görünümünde resim", len(a.detail.text.images) == 1)
dbox = next(iter(a.detail.text.images.values()))
dbox.open(); root.update()
chk("çift tıklayınca büyük açılır", dbox.viewer.winfo_exists()); dbox.viewer.destroy()
a.close_detail(); a.edit_note(ids[1]); root.update()
T = a.rich_editor.text
chk("yeniden açınca resim duruyor", len(T.images) == 1)
next(iter(T.images.values())).remove(); a.save(); root.update()
chk("resim nottan kaldırılır", not any("image" in it for it in (st.get(ids[1]).get("rich") or {}).get("items", [])))
resim.clipboard_dib = lambda: None
T.delete("1.0", "end"); root.clipboard_clear(); root.clipboard_append("düz yazı"); T.event_generate("<<Paste>>"); root.update()
chk("resim yoksa yazı yapıştırılır", "düz yazı" in T.get("1.0", "end"))
gone = {"file": "yok.png"}
T.insert_image(gone); root.update()
chk("dosyası olmayan resim hata vermez", True)

chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
