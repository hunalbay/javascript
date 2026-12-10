# Hatırlatıcı Not Defteri - çift tıklayarak başlatın.
# Konsol penceresi açmadan arka planda çalışır (pythonw).
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def _hata_bildir():
    """Program açılırken çökerse sessizce kapanmasın: kaydet ve ekrana yaz."""
    import traceback
    from datetime import datetime
    text = traceback.format_exc()
    log = os.path.join(HERE, "veriler", "hata_kaydi.txt")
    try:
        os.makedirs(os.path.dirname(log), exist_ok=True)
        with open(log, "a", encoding="utf-8") as f:
            f.write("\n[%s] AÇILIŞ HATASI\n%s" % (datetime.now().isoformat(" ", "seconds"), text))
    except OSError:
        pass
    msg = ("Program açılamadı.\n\n%s\n\nAyrıntı şu dosyaya yazıldı:\n%s"
           % (text.strip().splitlines()[-1], log))
    try:
        import ctypes
        ctypes.windll.user32.MessageBoxW(None, msg, "Hatırlatıcı Not Defteri", 0x10)
    except Exception:
        if sys.stderr:
            print(msg, file=sys.stderr)


try:
    from notdefteri.app import main
    main()
except SystemExit:
    raise
except BaseException:
    _hata_bildir()
