# Hatırlatıcı Not Defteri - çift tıklayarak başlatın.
# Konsol penceresi açmadan arka planda çalışır (pythonw).
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from notdefteri.app import main  # noqa: E402

main()
