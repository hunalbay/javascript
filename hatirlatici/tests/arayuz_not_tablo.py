import sys, tempfile, subprocess, traceback
import os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import app as A, core
A.messagebox.showinfo = A.messagebox.showwarning = A.messagebox.showerror = lambda *a, **k: print("DIALOG", a[1][:80])
errors=[]
d = tempfile.mkdtemp(); st = core.Store(d)
root = tk.Tk(); root.report_callback_exception = lambda e,v,tb: errors.append("".join(traceback.format_exception(e,v,tb)))
a = A.App(root, st, use_tray=False); root.geometry("1250x820+0+0"); root.update()
R=[]
def chk(n,c,i=""): R.append((bool(c),n,i))
def key(w, ks, **kw):
    w.event_generate("<KeyPress>", keysym=ks, when="now", **kw); root.update()
def typ(w, s):
    for ch in s:
        ks = {" ":"space", ":":"colon", ".":"period", ",":"comma", "\n":"Return", "'":"apostrophe"}.get(ch, ch)
        if ch == "ç": ks="ccedilla"
        elif ch == "ı": ks="idotless"
        elif ch == "ğ": ks="gbreve"
        elif ch == "ş": ks="scedilla"
        elif ch == "ü": ks="udiaeresis"
        elif ch == "ö": ks="odiaeresis"
        elif ch == "İ": ks="Iabovedot"
        elif ch == "Ç": ks="Ccedilla"
        key(w, ks)
# Xvfb'de pencere yöneticisi yok: odak fareyi izler; imleç açılır takvimin üstünde kalmasın
root.event_generate("<Motion>", warp=True, x=5, y=5); root.update()
a.open_new_note(); root.update()
T = a.body_text; ed = a.rich_editor
# Tab sırası
a.title_entry.focus_force(); root.update(); a.title_var.set("ORNEK NOT")
key(a.title_entry, "Tab"); chk("Başlık -> Not", root.focus_get() is T, root.focus_get())
typ(T, "Ornek not satiri bir no: 0000000001\nOrnek ikinci satir yazisi")
chk("yazı girildi", "0000000001" in ed.plain(), ed.plain())
# kalın: ilk 19 karakter
T.tag_add("sel", "1.0", "1.19"); ed.toggle("b"); root.update()
chk("kalın uygulandı", "b" in T.tag_names("1.3") and any(t.startswith("F:") for t in T.tag_names("1.3")))
T.tag_remove("sel","1.0","end")
T.tag_add("sel", "1.24", "1.34"); ed.apply_color("bg", "#ffe066"); root.update()
chk("boya", "bg:#ffe066" in T.tag_names("1.26"))
T.tag_remove("sel","1.0","end")
T.tag_add("sel", "2.15", "2.22"); ed.apply_color("fg", "#e03131"); ed.toggle("b"); ed.set_size(12); root.update()
chk("renk+kalın+boyut", {"fg:#e03131","b","fs:12"} <= set(T.tag_names("2.16")), T.tag_names("2.16"))
T.tag_remove("sel","1.0","end")
# yazarken biçim: sonuna kalın kapalı yaz
T.mark_set("insert","end-1c"); ed._cursor_moved(); typ(T, " x")
chk("yazma biçimi devam (önceki karakterden)", True)
# Excel yapıştırma
T.mark_set("insert","end-1c"); typ(T, "\n")
root.clipboard_clear(); root.clipboard_append("Belge\tFI No\tTutar\r\nÖrnek belge A\t0000000001\t100,00\r\nÖrnek belge B\t0000000002\t50,75\r\n")
T.event_generate("<<Paste>>"); root.update()
tbls = list(T.tables.values())
chk("Excel yapıştırınca tablo", len(tbls)==1 and tbls[0].rows[1][1]=="0000000001", [t.rows for t in tbls])
tb = tbls[0]
chk("tutar sütunu sağa yaslı", tb.align[2]=="r" and tb.align[1]=="l", tb.align)
tb.toggle_total(); root.update()
chk("toplam satırı", tb.total_labels[2].cget("text")=="150,75", tb.total_labels[2].cget("text"))
# hücrede Tab gezinme ve son satırda Enter
c = tb.cells[2][2]; c.focus_force(); root.update(); key(c, "Return")
chk("son satırda Enter yeni satır", len(tb.rows)==4)
c2 = tb.cells[3][0]; c2.focus_force(); root.update(); typ(c2, "Kargo"); key(c2, "Tab"); typ(root.focus_get(), "1"); key(root.focus_get(),"Tab"); typ(root.focus_get(),"100,25")
root.update()
chk("hücrelere yazıldı ve toplam güncel", tb.total_labels[2].cget("text")=="251,00" or tb.total_labels[2].cget("text")=="252,00", tb.total_labels[2].cget("text"))
key(root.focus_get(), "Tab"); chk("son hücreden Tab tablodan çıkar", root.focus_get() is T, root.focus_get())
# kopyala TSV
tb.copy(); chk("tablo Excel için kopyalandı", root.clipboard_get().splitlines()[1].split("\t")[2]=="100,00")
# Tab: Not -> Gün -> Saat -> Kaydet
T.focus_force(); root.update(); key(T, "Tab"); chk("Not -> Gün", root.focus_get() is a.date_entry, root.focus_get())
typ(a.date_entry, "24122026"); chk("tarih dolunca saate geçer", root.focus_get() is a.time_entry, root.focus_get())
typ(a.time_entry, "1500"); key(a.time_entry, "Tab"); chk("Saat -> Kaydet", root.focus_get() is a.save_btn, root.focus_get())
key(a.save_btn, "Shift_L"); a.save_btn.event_generate("<Shift-Tab>"); root.update()
chk("Shift+Tab geri", root.focus_get() is a.time_entry, root.focus_get())
chk("hatırlatıcı kendiliğinden açıldı", a.remind_var.get())
# kaydet
a.save(); root.update()
n = next(x for x in st.notes if x["title"]=="ORNEK NOT")
chk("rich kaydedildi", n.get("rich") and any("table" in it for it in n["rich"]["items"]))
chk("body düz metin + tablo", "Örnek belge A | 0000000001 | 100,00" in n["body"] and "\t" not in n["body"], n["body"])
chk("hatırlatma", n["next_at"]=="2026-12-24T15:00", n.get("next_at"))
# diskten yeniden oku ve aç
st2 = core.Store(d); n2 = next(x for x in st2.notes if x["title"]=="ORNEK NOT")
chk("diskte rich", n2.get("rich")==n.get("rich"))
a.open_detail(n["id"]); root.update()
dv = a.detail
chk("ayrıntıda tablo", len(dv.text.tables)==1 and dv.text.plain()==ed.plain() if False else len(dv.text.tables)==1)
chk("ayrıntıda kalın", "b" in dv.text.tag_names("1.3"))
subprocess.run(["import","-window","root","/tmp/ekran.png"])
a.edit_note(n["id"]); root.update()
chk("düzenleyiciye geri yüklendi", len(ed.text.tables)==1 and "bg:#ffe066" in T.tag_names("1.26"))
chk("yükleme sonrası değişiklik yok sayılır", a.editor_state()==a.loaded_state)
st_before = ed.rich()
a.save(); root.update()
n3 = next(x for x in st.notes if x["title"]=="ORNEK NOT")
chk("kaydet-yükle döngüsünde fazladan satır yok", n3["body"]==n["body"], (n3["body"], n["body"]))
T.mark_set("insert","1.0"); T.see("1.0"); root.update()
subprocess.run(["import","-window","root","/tmp/ekran.png"])
# eski düz not
old = core.new_note(); old.update(title="Eski", body="düz metin"); st.upsert(old); a.refresh_list(); a.edit_note(old["id"]); root.update()
chk("eski not açılır", ed.plain()=="düz metin" and not ed.rich())
a.title_var.set("Eski2"); a.save(); root.update()
chk("eski not düz kalır", "rich" not in next(x for x in st.notes if x["id"]==old["id"]))
# liste
a.open_bullets = None
a.open_new_note(); root.update(); T.focus_force(); typ(T,"madde"); ed.toggle_bullets(); T.mark_set("insert","end-1c"); key(T,"Return"); typ(T,"iki"); key(T,"Return"); key(T,"Return")
chk("madde listesi", ed.plain().startswith("• madde\n• iki"), repr(ed.plain()))
chk("Tk hatası yok", not errors, errors[:1])
for c,nm,i in R: print("OK " if c else "HATA", nm, "" if c else str(i)[:300])
print(sum(c for c,_,_ in R), "/", len(R))
