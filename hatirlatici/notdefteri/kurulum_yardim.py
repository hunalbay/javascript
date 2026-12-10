"""Kurulum dosyasının (.exe) kullandığı küçük yardımcı.

    pythonw kurulum_yardim.py kapat
        Açık programdan kaydedip kapanmasını ister. Çıkış kodu: 0 kapandı/zaten kapalı, 2 hâlâ açık.
    pythonw kurulum_yardim.py ayar <masaustu 0|1> <otobaslat 0|1>
        Kurulumda seçilenleri programın ayar dosyasına yazar (notlara dokunmaz).
"""

import json
import os
import socket
import sys
import time

PORT = 47613
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def running():
    try:
        with socket.create_connection(("127.0.0.1", PORT), timeout=1):
            return True
    except OSError:
        return False


def close_app(timeout=8.0):
    if not running():
        return 0
    try:
        with socket.create_connection(("127.0.0.1", PORT), timeout=1) as c:
            c.sendall(b"QUIT")
    except OSError:
        return 0
    end = time.time() + timeout
    while time.time() < end:
        if not running():
            time.sleep(0.5)
            return 0
        time.sleep(0.3)
    return 2


def write_settings(desktop, autostart):
    path = os.path.join(HERE, "veriler", "notlar.json")
    data = {"version": 1, "notes": [], "settings": {}}
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
        except (OSError, ValueError):
            return 1  # bozuk dosyaya dokunma; program açılınca kendisi kurtarır
    s = data.setdefault("settings", {})
    s["autostart_default_done"] = True  # kurulumdaki seçim geçerli olsun
    s["desktop_shortcut"] = bool(desktop)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)
    return 0


def main(argv):
    if len(argv) >= 2 and argv[1] == "kapat":
        return close_app()
    if len(argv) >= 4 and argv[1] == "ayar":
        return write_settings(argv[2] == "1", argv[3] == "1")
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
