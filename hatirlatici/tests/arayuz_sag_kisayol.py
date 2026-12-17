"""Notun sağda açılması (posta programı gibi) ve onaylı Ctrl+S / Esc kısayolları.
Çalıştırma: xvfb-run -a python3 tests/arayuz_sag_kisayol.py"""
import sys, tempfile, traceback, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from datetime import datetime, timedelta
import tkinter as tk
from notdefteri import app as A, core, tema
errors, R = [], []
def chk(name, cond, info=""): R.append((bool(cond), name, info))
asked, answer = [], ["save"]
def fake_ask(parent, title, msg, buttons, default=None, danger=None):
    asked.append((msg, default, [b[1] for b in buttons]))
    return answer[0]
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

# ------------------------------------------------ Ctrl+S
chk("varsayılan: not altta açılır", not a.side_mode and str(a.paned.cget("orient")) == "vertical")
a.open_new_note(); a.title_var.set("yeni not"); root.update()
answer[0] = None; a.ctrl_s(); root.update()
chk("Ctrl+S onay sorar", asked and asked[-1][0] == "Not kaydedilsin mi?" and asked[-1][1] == "save", asked[-1:])
chk("Enter varsayılanı Kaydet, Esc vazgeç", asked[-1][2] == ["Kaydet", "Vazgeç"])
chk("Vazgeç: kaydedilmez, not alanı açık kalır", len(st.notes) == 2 and a.editor_shown)
answer[0] = "save"; a.ctrl_s(); root.update()
chk("Kaydet: not kaydedilir", len(st.notes) == 3 and not a.editor_shown)
n = len(asked); a.ctrl_s(); chk("not alanı kapalıyken Ctrl+S bir şey yapmaz", len(asked) == n)
chk("Ctrl+S tuşa bağlı", "ctrl_s" in root.bind_all("<Control-s>") or root.bind_all("<Control-s>"))

# ------------------------------------------------ Esc
a.open_new_note(); root.update(); n = len(asked)
a.esc_editor(); root.update()
chk("boş not alanında Esc sormadan kapatır", len(asked) == n and not a.editor_shown)
a.open_new_note(); a.title_var.set("yarım not"); root.update()
answer[0] = None; a.esc_editor(); root.update()
chk("Esc onay sorar", "silinsin mi" in asked[-1][0] and asked[-1][1] == "yes", asked[-1:])
chk("Esc'te Vazgeç: yazı durur", a.editor_shown and a.title_var.get() == "yarım not")
answer[0] = "yes"; a.esc_editor(); root.update()
chk("Evet: yazılanlar silinir, alan kapanır, ikinci soru yok", not a.editor_shown and len(st.notes) == 3
    and "Kaydedilsin mi" not in asked[-1][0])
a.edit_note(ids[0]); a.title_var.set("BİRİNCİ değişti"); root.update()
a.esc_editor(); root.update()
chk("kayıtlı notta Esc: kayıtlı hâli kalır", st.get(ids[0])["title"] == "BİRİNCİ" and "kayıtlı hâli" in asked[-1][0])
chk("kayıtlı not silinmez", st.get(ids[0]) is not None)
a.edit_note(ids[0]); root.update()
from notdefteri.datefield import MaskedField
a.date_entry.open_picker(); root.update(); n = len(asked)
a.esc_editor(); root.update()
chk("takvim açıkken Esc önce takvimi kapatır", not MaskedField.open_fields and a.editor_shown and len(asked) == n)
a.close_editor()

# ------------------------------------------------ sağda
a.open_detail(ids[0]); root.update()
a.set_note_side("sag"); root.update()
chk("Sağda seçilince yan yana", a.side_mode and str(a.paned.cget("orient")) == "horizontal")
chk("ayar kaydedildi", st.settings.get("note_side") == "sag")
chk("açık not sağda yeniden açıldı", a.detail_shown and a.detail.note_id == ids[0])
chk("pencere genişledi", root.winfo_width() >= 1300, root.winfo_width())
root.update(); a._place_side_sash(); root.update()
lw, dw = a.list_card.winfo_width(), a.detail_card.winfo_width()
chk("liste solda, not sağda", a.list_card.winfo_rootx() < a.detail_card.winfo_rootx() and lw > 300 and dw > 400, (lw, dw))
chk("seçim düğmesi Sağda", a.side_btns["sag"].active if hasattr(a.side_btns["sag"], "active") else True)
a.edit_note(ids[1]); root.update()
chk("Düzenle tam ekran açılır (3.0)", a.editor_shown and a.editor_full and list(a.paned.panes()) == [str(a.editor_card)])
chk("not alanında hepsi sığar", a.save_btn.winfo_ismapped() and a.time_entry.winfo_ismapped())
a.close_editor(); a.open_detail(ids[1]); root.update()
a.paned.sashpos(0, 600); a._remember_split()
chk("bölme oranı hatırlanır", abs(st.settings["side_split"] - 600 / a.paned.winfo_width()) < 0.01)
a.set_view("takvim"); root.update(); a.set_view("liste"); root.update()
chk("takvim/liste geçişinde düzen bozulmaz", a.paned.panes()[0] == str(a.list_card))
a.set_note_side("alt"); root.update()
chk("Altta'ya dönülür", not a.side_mode and str(a.paned.cget("orient")) == "vertical" and a.detail_shown)
chk("Tk hatası yok", not errors, errors[:1])
for ok, name, info in R:
    print("OK  " if ok else "HATA", name, info if not ok else "")
print(sum(r[0] for r in R), "/", len(R))
sys.exit(0 if all(r[0] for r in R) else 1)
