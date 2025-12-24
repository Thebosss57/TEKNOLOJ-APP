@echo off
title Teknoloji Blog - Otomatik Baslatma
color 0A
echo.
echo ========================================
echo   TEKNOLOJI BLOG - OTOMATIK BASLATMA
echo ========================================
echo.

REM Port kontrolü
netstat -ano | findstr :5500 >nul
if %errorlevel% == 0 (
    echo [UYARI] Port 5500 zaten kullaniliyor!
    echo Web sunucusu zaten calisiyor olabilir.
    echo.
    goto :open_browser
)

REM Python kontrolü
where python >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Python bulundu!
    echo [1/2] Web sunucusu baslatiliyor...
    start "Web Sunucusu - KAPATMAYIN!" cmd /k "cd /d %~dp0 && python -m http.server 5500"
    timeout /t 3 /nobreak >nul
    echo [OK] Web sunucusu baslatildi!
    echo.
    goto :open_browser
)

REM py komutu kontrolü
where py >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Python (py) bulundu!
    echo [1/2] Web sunucusu baslatiliyor...
    start "Web Sunucusu - KAPATMAYIN!" cmd /k "cd /d %~dp0 && py -m http.server 5500"
    timeout /t 3 /nobreak >nul
    echo [OK] Web sunucusu baslatildi!
    echo.
    goto :open_browser
)

REM Node.js kontrolü
where node >nul 2>&1
if %errorlevel% == 0 (
    echo [OK] Node.js bulundu!
    echo [1/2] Web sunucusu baslatiliyor (Node.js ile)...
    start "Web Sunucusu - KAPATMAYIN!" cmd /k "cd /d %~dp0 && npx -y http-server -p 5500 -c-1"
    timeout /t 4 /nobreak >nul
    echo [OK] Web sunucusu baslatildi!
    echo.
    goto :open_browser
)

REM Hiçbiri yoksa hata ver
echo [HATA] Python veya Node.js bulunamadi!
echo.
echo LUTFEN BIRINI YUKLEYIN:
echo.
echo 1. Python: https://www.python.org/downloads/
echo    Yukledikten sonra bu dosyayi tekrar calistirin.
echo.
echo 2. Node.js: https://nodejs.org/
echo    Yukledikten sonra bu dosyayi tekrar calistirin.
echo.
echo VEYA VS CODE LIVE SERVER KULLANIN:
echo 1. VS Code'u acin
echo 2. Proje klasorunu acin
echo 3. Sag alt kosede "Go Live" butonuna tiklayin
echo.
pause
exit /b 1

:open_browser
echo [2/2] Tarayici aciliyor...
timeout /t 2 /nobreak >nul
start http://localhost:5500/index.html

echo.
echo ========================================
echo   BASARILI!
echo ========================================
echo.
echo Tarayici otomatik olarak acildi.
echo Google ile giris yapabilirsiniz!
echo.
echo ONEMLI: "Web Sunucusu" penceresini KAPATMAYIN!
echo Sunucuyu durdurmak icin o pencereyi kapatin.
echo.
pause



