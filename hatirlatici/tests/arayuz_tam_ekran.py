"""'+ Yeni not' basınca not alanı bütün pencereyi kaplar; kapanınca liste geri gelir.
Çalıştırma: xvfb-run -a python3 tests/arayuz_tam_ekran.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from datetime import datetime, timedelta
import tkinter as tk
from notdefteri import app as A, core, tema
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
asked, answer = [], ["save"]
def fake_ask(parent, title, msg, buttons, default=None, danger=None):
    asked.append(msg); return answer[0]
A.ask = fake_ask

st = core.Store(tempfile.mkdtemp()); st.settings.update(summary_daily=False)
tema.apply(tema.name_of(st.settings))
now = datetime.now().replace(second=0, microsecond=0)
ids = []
for t, m in (("BİRİNCİ", 30), ("İKİNCİ", 90)):
    n = core.new_note(); n.update(title=t, body="içerik " + t, remind=True, remind_at=core.to_iso(now + timedelta(minutes=m)))
    core.schedule_on_save(n); st.upsert(n); ids.append(n["id"])
root = tk.Tk(); root.report_callback_exception = lambda e, v, tb: errors.append("".join(traceback.format_exception(e, v, tb)))
a = A.App(root, st, use_tray=False); root.geometry("1100x800+0+0"); root.update()

def panes(): return list(a.paned.panes())
def wide(): return a._ed_side.pack_info().get("side") == "right"

# ------------------------------------------------ Altta
a.open_new_note(); root.update()
chk("yeni not: liste gizlenir, tek alan not", panes() == [str(a.editor_card)], panes())
chk("tam ekran işaretli", a.editor_full and "TAM EKRAN" in a.edit_badge.cget("text"))
chk("not alanı pencerenin neredeyse tamamı", a.editor_card.winfo_height() > a.paned.winfo_height() - 5,
    (a.editor_card.winfo_height(), a.paned.winfo_height()))
chk("önem/hatırlatıcı sağda (geniş)", wide())
chk("not yazı alanı büyük", a.body.winfo_height() > 350 if hasattr(a, "body") else True,
    a.body.winfo_height() if hasattr(a, "body") else "")
chk("Kaydet görünür", a.save_btn.winfo_ismapped())
a.title_var.set("tam ekran not"); answer[0] = "save"; a.ctrl_s(); root.update()
chk("Ctrl+S kaydeder, liste geri gelir", len(st.notes) == 3 and panes() == [str(a.list_card)] and not a.editor_full, panes())
a.open_new_note(); a.title_var.set("yarım"); root.update()
answer[0] = None; a.esc_editor(); root.update()
chk("Esc'te Vazgeç: tam ekran sürer", a.editor_full and a.title_var.get() == "yarım")
answer[0] = "yes"; a.esc_editor(); root.update()
chk("Esc Evet: liste geri gelir", panes() == [str(a.list_card)] and not a.editor_shown)
a.open_new_note(); root.update(); a.close_editor(); root.update()
chk("✕ / kapat: liste geri gelir", panes() == [str(a.list_card)])
a.edit_note(ids[0]); root.update()
chk("Düzenle de tam ekran", panes() == [str(a.editor_card)] and a.editor_full and wide(), panes())
chk("Düzenle rozeti", a.edit_badge.cget("text").startswith("DÜZENLENİYOR · TAM EKRAN"), a.edit_badge.cget("text"))
chk("düzenlenen not yüklendi", a.title_var.get() == "BİRİNCİ")
a.close_editor(); root.update()
chk("Düzenle kapanınca liste geri gelir", panes() == [str(a.list_card)])
a.open_detail(ids[1]); root.update(); a._edit_from_detail(ids[1]); root.update()
chk("not görünümündeki Düzenle de tam ekran", panes() == [str(a.editor_card)] and not a.detail_shown)
a.close_editor(); root.update()

# ------------------------------------------------ Takvim
a.set_view("takvim"); root.update()
a.open_new_note(); root.update()
chk("takvimde de tam ekran", panes() == [str(a.editor_card)])
a.close_editor(); root.update()
chk("kapanınca takvim geri gelir", panes() == [str(a.calendar_card)], panes())
a.open_new_note(); a.title_var.set("x"); root.update()
answer[0] = None; a.set_view("liste"); root.update()
chk("tam ekrandayken görünüm değiştirmek önce sorar", a.editor_full and a.view == "takvim")
answer[0] = "yes"; a.set_view("liste"); root.update()
chk("onaylayınca liste açılır", a.view == "liste" and panes()[0] == str(a.list_card) and not a.editor_shown, panes())

# ------------------------------------------------ Sağda
a.set_note_side("sag"); root.update()
a.edit_note(ids[1]); root.update()
chk("Sağda Düzenle: tam ekran, geniş yerleşim", wide() and panes() == [str(a.editor_card)])
a.close_editor(); root.update()
a.open_new_note(); root.update()
chk("Sağda yeni not: tam ekran ve geniş yerleşim", panes() == [str(a.editor_card)] and wide())
a.close_editor(); root.update()
chk("Sağda kapanınca liste ve dar yerleşim", panes() == [str(a.list_card)] and not wide())
a.open_new_note(); root.update()
a.open_note_by_id(ids[0]); root.update()
chk("tam ekrandayken nota geçiş: normal düzene döner", panes() == [str(a.list_card), str(a.editor_card)] and not a.editor_full, panes())
a.close_editor(); a.set_note_side("alt"); root.update()
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
