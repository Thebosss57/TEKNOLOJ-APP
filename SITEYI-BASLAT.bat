@echo off
title Teknoloji Blog - Sunucular Baslatiliyor
color 0A
echo.
echo ========================================
echo   TEKNOLOJI BLOG - SUNUCULAR BASLATILIYOR
echo ========================================
echo.

REM Web sunucusu portunu kontrol et
netstat -ano | findstr :5500 >nul
if %errorlevel% == 0 (
    echo [UYARI] Port 5500 zaten kullaniliyor!
    echo Web sunucusu zaten calisiyor olabilir.
    echo.
) else (
    echo [1/2] Web sunucusu baslatiliyor...
    start "Web Sunucusu" cmd /k "cd /d %~dp0 && python -m http.server 5500"
    timeout /t 2 /nobreak >nul
    echo [OK] Web sunucusu baslatildi: http://localhost:5500
    echo.
)

REM Backend sunucusu portunu kontrol et
netstat -ano | findstr :4000 >nul
if %errorlevel% == 0 (
    echo [UYARI] Port 4000 zaten kullaniliyor!
    echo Backend sunucusu zaten calisiyor olabilir.
    echo.
) else (
    echo [2/2] Backend sunucusu baslatiliyor...
    cd server
    if not exist node_modules (
        echo Node modulleri yukleniyor, lutfen bekleyin...
        call npm install
    )
    start "Backend Sunucusu" cmd /k "cd /d %~dp0server && npm start"
    timeout /t 3 /nobreak >nul
    echo [OK] Backend sunucusu baslatildi: http://localhost:4000
    echo.
    cd ..
)

echo ========================================
echo   BASARILI! SUNUCULAR CALISIYOR
echo ========================================
echo.
echo Web sunucusu: http://localhost:5500
echo Backend sunucusu: http://localhost:4000
echo.
echo Tarayicida http://localhost:5500/giris.html adresini acin
echo.
echo Sunuculari durdurmak icin pencereleri kapatin.
echo.
pause



