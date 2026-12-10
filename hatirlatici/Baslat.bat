@echo off
rem .pyw dosyasina cift tiklama calismazsa bunu kullanin.
cd /d "%~dp0"
if exist "python\pythonw.exe" (start "" "python\pythonw.exe" NotDefteri.pyw %* & exit /b)
where pyw >nul 2>nul && (start "" pyw NotDefteri.pyw %* & exit /b)
where pythonw >nul 2>nul && (start "" pythonw NotDefteri.pyw %* & exit /b)
where python >nul 2>nul && (start "" python NotDefteri.pyw %* & exit /b)
echo Python bulunamadi. Lutfen bilgi islem ile gorusun.
pause
