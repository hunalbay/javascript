"""Tek dosyalık Windows kurulumu (.exe) oluşturur: python3 kurulum/exe_olustur.py [--runtime ESKI_KURULUM.exe]
Güncelleme kurulumu (Python'suz, kurulu sürümün üzerine): python3 kurulum/exe_olustur.py --guncelleme

Python çalışma ortamı (python klasörü) dist/onbellek/python içinde aranır. Yoksa eski bir kurulum
dosyası verilerek içinden çıkarılır (7z gerekir). Kurulum için makensis gerekir.
"""
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
CACHE = os.path.join(DIST, "onbellek", "python")


def runtime(old_exe=None):
    if os.path.exists(os.path.join(CACHE, "pythonw.exe")):
        return CACHE
    if not old_exe:
        sys.exit("Python çalışma ortamı yok. Eski kurulum dosyasını verin: --runtime HatirlaticiNotDefteri_Kurulum.exe")
    tmp = os.path.join(DIST, "onbellek", "cikar")
    shutil.rmtree(tmp, ignore_errors=True)
    subprocess.run(["7z", "x", "-y", "-o" + tmp, old_exe], check=True, stdout=subprocess.DEVNULL)
    shutil.move(os.path.join(tmp, "python"), CACHE)
    shutil.rmtree(tmp, ignore_errors=True)
    return CACHE


def main(argv):
    old = argv[argv.index("--runtime") + 1] if "--runtime" in argv else None
    with open(os.path.join(ROOT, "notdefteri", "app.py"), encoding="utf-8") as f:
        version = re.search(r'APP_VERSION = "([^"]+)"', f.read()).group(1)
    stage = os.path.join(DIST, "paket")
    shutil.rmtree(stage, ignore_errors=True)
    os.makedirs(stage)
    ignore = shutil.ignore_patterns("__pycache__", "*.pyc")
    shutil.copytree(os.path.join(ROOT, "notdefteri"), os.path.join(stage, "notdefteri"), ignore=ignore)
    shutil.copytree(os.path.join(ROOT, "assets"), os.path.join(stage, "assets"))
    for name in ("NotDefteri.pyw", "Baslat.bat", "README.md"):
        shutil.copy2(os.path.join(ROOT, name), stage)
    guncelleme = "--guncelleme" in argv
    if not guncelleme:
        shutil.copytree(runtime(old), os.path.join(stage, "python"), ignore=ignore)
    out = os.path.join(DIST, "HatirlaticiNotDefteri_%s_Guncelleme.exe" % version if guncelleme
                       else "HatirlaticiNotDefteri_Kurulum.exe")
    cmd = ["makensis", "-V2", "-DVERSION=%s" % version, "-DSRC=%s" % stage, "-DOUT=%s" % out] \
        + (["-DGUNCELLEME=1"] if guncelleme else []) + [
           "-DKURULUM=%s" % os.path.join(ROOT, "kurulum"), os.path.join(ROOT, "kurulum", "kurulum.nsi")]
    subprocess.run(cmd, check=True)
    shutil.rmtree(stage, ignore_errors=True)
    print("%s  (%.1f MB, sürüm %s)" % (out, os.path.getsize(out) / 1e6, version))


if __name__ == "__main__":
    main(sys.argv)
