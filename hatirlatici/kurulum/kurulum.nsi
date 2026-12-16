; Hatırlatıcı Not Defteri - Windows kurulum dosyası (NSIS)
; Oluşturmak için: python3 kurulum/exe_olustur.py   (makensis gerekir)
Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "Sections.nsh"

!define APPNAME "Hatırlatıcı Not Defteri"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\HatirlaticiNotDefteri"
!define LNKNAME "Hatırlatıcı Not Defteri.lnk"
; VERSION, SRC, OUT ve KURULUM oluşturma betiğinden gelir.
; GUNCELLEME tanımlıysa (exe_olustur.py --guncelleme) paket Python içermez: bilgisayarda kurulu olan
; sürümün python klasörü kullanılır; kurulu sürüm yoksa kurulum durur.

Name "${APPNAME}"
OutFile "${OUT}"
InstallDir "C:\HatirlaticiNotDefteri"
BrandingText "Onur Gülçiçek  ·  Sürüm ${VERSION}"
VIProductVersion "${VERSION}.0.0"
VIAddVersionKey /LANG=1055 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1055 "CompanyName" "Onur Gülçiçek"
VIAddVersionKey /LANG=1055 "FileDescription" "${APPNAME} Kurulumu"
VIAddVersionKey /LANG=1055 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1055 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1055 "LegalCopyright" "Onur Gülçiçek"

!define MUI_ICON "${SRC}\assets\icon.ico"
!define MUI_UNICON "${SRC}\assets\icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${KURULUM}\kenar.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${KURULUM}\kenar.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${KURULUM}\baslik.bmp"
!define MUI_ABORTWARNING

!define MUI_WELCOMEPAGE_TITLE "${APPNAME} Kurulumu"
!define MUI_WELCOMEPAGE_TEXT "Arka planda çalışan, önem dereceli ve tekrarlanabilir hatırlatıcılı not defteri.$\r$\n$\r$\n• Yönetici izni gerekmez.$\r$\n• Bilgisayarınızda Python olmasa da çalışır (programla birlikte gelir).$\r$\n• Notlarınız sadece bu bilgisayarda saklanır.$\r$\n$\r$\nDevam etmek için İleri'ye tıklayın.$\r$\n$\r$\n$\r$\nBu program Onur Gülçiçek tarafından geliştirilmiştir.  ·  Sürüm ${VERSION}"
!insertmacro MUI_PAGE_WELCOME

!define MUI_DIRECTORYPAGE_TEXT_TOP "Program aşağıdaki klasöre kurulacak. Başka bir yer seçmek için Gözat'a tıklayın.$\r$\n$\r$\nBu klasörde daha önceden kurulmuş bir sürüm varsa güncellenir; notlarınız korunur."
!insertmacro MUI_PAGE_DIRECTORY

!define MUI_COMPONENTSPAGE_TEXT_TOP "İstediğiniz seçenekleri işaretleyin."
!define MUI_COMPONENTSPAGE_NODESC
!insertmacro MUI_PAGE_COMPONENTS

!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "Kurulum tamamlandı"
!define MUI_FINISHPAGE_TEXT_LARGE
!define MUI_FINISHPAGE_TEXT "${APPNAME} bilgisayarınıza kuruldu.$\r$\n$\r$\nProgram saatin yanındaki mavi not simgesiyle arka planda çalışır. Kaldırmak için: Ayarlar > Uygulamalar.$\r$\n$\r$\nBu program Onur Gülçiçek tarafından geliştirilmiştir."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchApp
!define MUI_FINISHPAGE_RUN_TEXT "Programı şimdi aç"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "Turkish"

Var Masaustu
Var OtoBaslat

; ---------------------------------------------------------------- kurulum
Function LaunchApp
  Exec '"$INSTDIR\python\pythonw.exe" "$INSTDIR\NotDefteri.pyw"'
FunctionEnd

Function .onInit
  SetShellVarContext current
  ; Daha önce kurulduysa aynı klasör kullanılır
  ReadRegStr $0 HKCU "${REGKEY}" "InstallLocation"
  ${If} $0 != ""
  ${AndIf} ${FileExists} "$0\NotDefteri.pyw"
    StrCpy $INSTDIR $0
  ${EndIf}
!ifdef GUNCELLEME
  ${IfNot} ${FileExists} "$INSTDIR\python\pythonw.exe"
    ${IfNot} ${FileExists} "$PROFILE\HatirlaticiNotDefteri\python\pythonw.exe"
      MessageBox MB_OK|MB_ICONEXCLAMATION "Bu bir güncelleme kurulumudur; bilgisayarınızda ${APPNAME} kurulu bulunamadı.$\r$\n$\r$\nÖnce tam kurulum dosyasıyla programı kurun."
      Abort
    ${EndIf}
    StrCpy $INSTDIR "$PROFILE\HatirlaticiNotDefteri"
  ${EndIf}
  StrCpy $Masaustu "0"
  StrCpy $OtoBaslat "0"
  Return
!endif
  ; C:\ altına yazılamıyorsa (şirket kısıtlaması) kullanıcı klasörüne kur
  ClearErrors
  CreateDirectory "$INSTDIR"
  FileOpen $0 "$INSTDIR\.yazma_testi" w
  ${If} ${Errors}
    StrCpy $INSTDIR "$PROFILE\HatirlaticiNotDefteri"
  ${Else}
    FileClose $0
    Delete "$INSTDIR\.yazma_testi"
  ${EndIf}
  StrCpy $Masaustu "0"
  StrCpy $OtoBaslat "0"
FunctionEnd

Section "Program dosyaları (gerekli)" SecProgram
  SectionIn RO
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  ; Güncelleme: açık programı kaydedip kapat
  ${If} ${FileExists} "$INSTDIR\python\pythonw.exe"
  ${AndIf} ${FileExists} "$INSTDIR\notdefteri\kurulum_yardim.py"
    DetailPrint "Açık program kapatılıyor..."
    ExecWait '"$INSTDIR\python\pythonw.exe" "$INSTDIR\notdefteri\kurulum_yardim.py" kapat'
  ${EndIf}
  ; Eski program dosyalarını sil (veriler klasörüne dokunma)
  RMDir /r "$INSTDIR\notdefteri"
!ifndef GUNCELLEME
  RMDir /r "$INSTDIR\python"
!endif
  RMDir /r "$INSTDIR\assets"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Kaldir.exe"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REGKEY}" "Publisher" "Onur Gülçiçek"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\assets\icon.ico"
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegStr HKCU "${REGKEY}" "QuietUninstallString" '"$INSTDIR\Kaldir.exe" /S'
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${REGKEY}" "EstimatedSize" 40000
SectionEnd

Section "Masaüstüne kısayol oluştur" SecDesktop
  SetShellVarContext current
  StrCpy $Masaustu "1"
  CreateShortCut "$DESKTOP\${LNKNAME}" "$INSTDIR\python\pythonw.exe" '"$INSTDIR\NotDefteri.pyw"' "$INSTDIR\assets\icon.ico" 0
SectionEnd

Section "Başlat menüsüne ekle" SecStart
  SetShellVarContext current
  CreateShortCut "$SMPROGRAMS\${LNKNAME}" "$INSTDIR\python\pythonw.exe" '"$INSTDIR\NotDefteri.pyw"' "$INSTDIR\assets\icon.ico" 0
SectionEnd

Section "Windows açılınca otomatik başlat" SecAuto
  SetShellVarContext current
  StrCpy $OtoBaslat "1"
  CreateShortCut "$SMSTARTUP\HatirlaticiNotDefteri.lnk" "$INSTDIR\python\pythonw.exe" '"$INSTDIR\NotDefteri.pyw" --otomatik' "$INSTDIR\assets\icon.ico" 0
SectionEnd

Section "-ayarlar"
  SetShellVarContext current
  ${If} $Masaustu == "0"
    Delete "$DESKTOP\${LNKNAME}"
  ${EndIf}
  ${If} $OtoBaslat == "0"
    Delete "$SMSTARTUP\HatirlaticiNotDefteri.lnk"
    Delete "$SMSTARTUP\HatirlaticiNotDefteri.cmd"
  ${EndIf}
  ; Seçimleri programın ayar dosyasına yaz (notlara dokunmaz)
  ExecWait '"$INSTDIR\python\pythonw.exe" "$INSTDIR\notdefteri\kurulum_yardim.py" ayar $Masaustu $OtoBaslat'
SectionEnd

; ---------------------------------------------------------------- kaldırma
Function un.onInit
  SetShellVarContext current
FunctionEnd

Section "Uninstall"
  SetShellVarContext current
  ${If} ${FileExists} "$INSTDIR\python\pythonw.exe"
    ExecWait '"$INSTDIR\python\pythonw.exe" "$INSTDIR\notdefteri\kurulum_yardim.py" kapat'
  ${EndIf}
  RMDir /r "$INSTDIR\notdefteri"
  RMDir /r "$INSTDIR\python"
  RMDir /r "$INSTDIR\assets"
  Delete "$INSTDIR\NotDefteri.pyw"
  Delete "$INSTDIR\Baslat.bat"
  Delete "$INSTDIR\README.md"
  Delete "$INSTDIR\Kaldir.exe"
  Delete "$DESKTOP\${LNKNAME}"
  Delete "$SMPROGRAMS\${LNKNAME}"
  Delete "$SMSTARTUP\HatirlaticiNotDefteri.lnk"
  Delete "$SMSTARTUP\HatirlaticiNotDefteri.cmd"
  DeleteRegKey HKCU "${REGKEY}"
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Notlarınız (veriler klasörü) da silinsin mi?$\r$\n$\r$\nHayır derseniz notlarınız $INSTDIR\veriler klasöründe kalır; programı yeniden kurunca geri gelir." /SD IDNO IDNO notlar_kalsin
    RMDir /r "$INSTDIR\veriler"
  notlar_kalsin:
  RMDir "$INSTDIR"
SectionEnd
