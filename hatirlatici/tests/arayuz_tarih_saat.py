import sys; import os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import tkinter as tk
from notdefteri import widgets
from notdefteri.datefield import MaskedField
root = tk.Tk(); widgets.setup_style(root); root.geometry("500x400+0+0")
v = tk.StringVar(); t = tk.StringVar()
done = []
f = MaskedField(root, v, "date", on_complete=lambda: done.append(1)); f.pack(pady=20)
g = MaskedField(root, t, "time"); g.pack()
root.update(); f.focus_force(); root.update()
def key(w, ks, ch=""):
    w.event_generate("<KeyPress>", keysym=ks, when="now"); root.update()
def typ(w, s):
    for c in s:
        ks = {".":"period",":":"colon"}.get(c, c)
        key(w, ks)
R=[]
def chk(name, cond, info=""): R.append((cond,name,info))
typ(f, "10122026"); chk("tam tarih", v.get()=="10.12.2026", v.get()); chk("dolunca çağrı", done)
chk("takvim açık", f.picker is not None)
# ortadan düzeltme: ay 12->11: imleç 5'e (2'nin sonrası) koy, backspace, 1
f.icursor(5); key(f,"BackSpace"); chk("silince kaymaz", v.get()=="10.1_.2026", v.get())
typ(f,"1"); chk("ortaya yazınca yıl yerinde", v.get()=="10.11.2026", v.get())
f.icursor(0); typ(f,"2"); chk("üstüne yazma", v.get()=="20.11.2026", v.get())
v.set(""); root.update(); f.icursor(0); typ(f,"5"); chk("5 -> 05.", v.get()=="05.", v.get())
typ(f,"3"); chk("ay 3 -> 03.", v.get()=="05.03.", v.get())
key(f,"a"); chk("harf reddedilir", v.get()=="05.03.", v.get())
v.set(""); root.update(); f.icursor(0); typ(f,"9."); chk("9. -> 09.", v.get()=="09.", v.get())
v.set("9.11.2026"); root.update(); root.update(); chk("eski biçim düzelir", v.get()=="09.11.2026", v.get())
v.set("31.02.2026"); root.update(); chk("hatalı kırmızı", str(f.cget("style"))=="Bad.TEntry" and f.problem())
v.set(""); root.update()
for i in range(10): key(f,"BackSpace")
chk("boş", v.get()=="")
# takvimden seçim
f.close_picker(); f.open_picker(); root.update(); p=f.picker
p.choose(__import__("datetime").date(2026,12,24)); root.update()
chk("takvimden seç", v.get()=="24.12.2026" and f.picker is None, v.get())
g.focus_force(); root.update(); typ(g,"1500"); chk("saat", t.get()=="15:00", t.get())
t.set(""); root.update(); g.icursor(0); typ(g,"9"); chk("9 -> 09:", t.get()=="09:", t.get())
t.set("25:00"); root.update(); chk("25:00 hatalı", g.problem())
g.close_picker(); g.open_picker(); root.update(); g.picker.field.pick("08:45"); root.update(); chk("listeden saat", t.get()=="08:45")
import subprocess
v.set("10.1"); f.focus_force(); root.update(); f.icursor(4); f.open_picker(); root.update(); root.after(300)
root.update(); subprocess.run(["import","-window","root","/tmp/ekran.png"])
for c,n,i in R: print("OK " if c else "HATA", n, i)
