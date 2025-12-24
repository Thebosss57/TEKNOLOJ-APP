@echo off
echo Backend sunucusu baslatiliyor...
cd server
if not exist node_modules (
    echo Node modulleri yukleniyor...
    call npm install
)
echo Backend sunucusu baslatildi!
echo Tarayicida http://localhost:4000 adresini kontrol edebilirsiniz.
call npm start
