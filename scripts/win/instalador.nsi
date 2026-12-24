; Instalador do Zeus para Windows: só para este utilizador, sem pedir administrador.
; Com /S instala em silêncio; é assim que o Zeus se atualiza (com /ABRIR volta a abri-lo no fim).
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!define CHAVE "Software\Microsoft\Windows\CurrentVersion\Uninstall\Zeus"

Name "Zeus"
OutFile "${SAIDA}"
InstallDir "$LOCALAPPDATA\Programs\Zeus"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
VIProductVersion "${VERSAO}.0"
VIAddVersionKey "ProductName" "Zeus"
VIAddVersionKey "FileDescription" "Instalador do Zeus"
VIAddVersionKey "FileVersion" "${VERSAO}"
VIAddVersionKey "ProductVersion" "${VERSAO}"
VIAddVersionKey "LegalCopyright" "João"

!define MUI_ICON "${ICONE}"
!define MUI_UNICON "${ICONE}"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Zeus.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Zeus"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Portuguese"

Var ABRIR

Function .onInit
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/ABRIR" $1
  ${IfNot} ${Errors}
    StrCpy $ABRIR "1"
  ${EndIf}
FunctionEnd

; espera que o Zeus feche: enquanto está aberto, o Zeus.exe não se deixa escrever
!macro ESPERAR
  StrCpy $R0 0
  ${DoWhile} ${FileExists} "$INSTDIR\Zeus.exe"
    ClearErrors
    FileOpen $R1 "$INSTDIR\Zeus.exe" a
    ${IfNot} ${Errors}
      FileClose $R1
      ${ExitDo}
    ${EndIf}
    IntOp $R0 $R0 + 1
    ${If} $R0 > 120
      ${If} ${Silent}
        SetErrorLevel 3
        Abort
      ${EndIf}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "O Zeus está aberto. Fecha-o e carrega em Repetir." IDRETRY +2
      Abort
      StrCpy $R0 0
    ${EndIf}
    Sleep 500
  ${Loop}
!macroend

Section "Zeus"
  !insertmacro ESPERAR
  ; a versão nova extrai-se para o lado e só depois troca com a antiga: uma instalação a meio não estraga o Zeus
  RMDir /r "$INSTDIR.novo"
  RMDir /r "$INSTDIR.antigo"
  SetOutPath "$INSTDIR.novo"
  ClearErrors
  File /r "${ORIGEM}/*"
  ${If} ${Errors}
    SetOutPath "$TEMP"
    RMDir /r "$INSTDIR.novo"
    SetErrorLevel 4
    Abort "Não foi possível copiar os ficheiros (há espaço no disco?)."
  ${EndIf}
  WriteUninstaller "$INSTDIR.novo\Desinstalar.exe"
  SetOutPath "$TEMP"
  ${If} ${FileExists} "$INSTDIR\*.*"
    ClearErrors
    Rename "$INSTDIR" "$INSTDIR.antigo"
    ${If} ${Errors}
      RMDir /r "$INSTDIR.novo"
      SetErrorLevel 5
      Abort "Não foi possível trocar a versão antiga. Fecha o Zeus e tenta outra vez."
    ${EndIf}
  ${EndIf}
  ClearErrors
  Rename "$INSTDIR.novo" "$INSTDIR"
  ${If} ${Errors}
    Rename "$INSTDIR.antigo" "$INSTDIR"
    SetErrorLevel 6
    Abort "Não foi possível instalar a versão nova; ficou a anterior."
  ${EndIf}
  RMDir /r "$INSTDIR.antigo"

  SetOutPath "$INSTDIR"
  ; o Zeus acrescenta a identidade das notificações ao atalho do menu Iniciar quando abre
  ${IfNot} ${FileExists} "$SMPROGRAMS\Zeus.lnk"
    CreateShortcut "$SMPROGRAMS\Zeus.lnk" "$INSTDIR\Zeus.exe"
    CreateShortcut "$DESKTOP\Zeus.lnk" "$INSTDIR\Zeus.exe"
  ${EndIf}
  WriteRegStr HKCU "${CHAVE}" "DisplayName" "Zeus"
  WriteRegStr HKCU "${CHAVE}" "DisplayVersion" "${VERSAO}"
  WriteRegStr HKCU "${CHAVE}" "Publisher" "João"
  WriteRegStr HKCU "${CHAVE}" "DisplayIcon" "$INSTDIR\Zeus.exe"
  WriteRegStr HKCU "${CHAVE}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${CHAVE}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${CHAVE}" "NoModify" 1
  WriteRegDWORD HKCU "${CHAVE}" "NoRepair" 1
  ; "Abrir com > Zeus" para áudio e vídeo (abre no Player); não passa a ser a app por omissão
  WriteRegStr HKCU "Software\Classes\Applications\Zeus.exe" "FriendlyAppName" "Zeus"
  WriteRegStr HKCU "Software\Classes\Applications\Zeus.exe\shell\open\command" "" '"$INSTDIR\Zeus.exe" "%1"'
  !macro TIPO ext
    WriteRegStr HKCU "Software\Classes\Applications\Zeus.exe\SupportedTypes" "${ext}" ""
    WriteRegStr HKCU "Software\Classes\${ext}\OpenWithList\Zeus.exe" "" ""
  !macroend
  !insertmacro TIPO ".mp3"
  !insertmacro TIPO ".m4a"
  !insertmacro TIPO ".wav"
  !insertmacro TIPO ".flac"
  !insertmacro TIPO ".ogg"
  !insertmacro TIPO ".opus"
  !insertmacro TIPO ".mp4"
  !insertmacro TIPO ".mov"
  !insertmacro TIPO ".mkv"
  !insertmacro TIPO ".webm"
  !insertmacro TIPO ".avi"
  !insertmacro TIPO ".wmv"
  ${If} $ABRIR == "1"
    Exec '"$INSTDIR\Zeus.exe"'
  ${EndIf}
SectionEnd

; Desinstalar tira a app; os dados (sessões, notas, definições) ficam
Section "Uninstall"
  !insertmacro ESPERAR
  RMDir /r "$INSTDIR"
  Delete "$SMPROGRAMS\Zeus.lnk"
  Delete "$DESKTOP\Zeus.lnk"
  DeleteRegKey HKCU "${CHAVE}"
  DeleteRegKey HKCU "Software\Classes\Applications\Zeus.exe"
SectionEnd
