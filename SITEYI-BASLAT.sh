#!/bin/bash

echo "========================================"
echo "  TEKNOLOJI BLOG - SUNUCULAR BASLATILIYOR"
echo "========================================"
echo ""

# Web sunucusu kontrolü
if lsof -Pi :5500 -sTCP:LISTEN -t >/dev/null ; then
    echo "[UYARI] Port 5500 zaten kullanılıyor!"
    echo "Web sunucusu zaten çalışıyor olabilir."
    echo ""
else
    echo "[1/2] Web sunucusu başlatılıyor..."
    python3 -m http.server 5500 > /dev/null 2>&1 &
    WEB_PID=$!
    sleep 2
    echo "[OK] Web sunucusu başlatıldı: http://localhost:5500"
    echo ""
fi

# Backend sunucusu kontrolü
if lsof -Pi :4000 -sTCP:LISTEN -t >/dev/null ; then
    echo "[UYARI] Port 4000 zaten kullanılıyor!"
    echo "Backend sunucusu zaten çalışıyor olabilir."
    echo ""
else
    echo "[2/2] Backend sunucusu başlatılıyor..."
    cd server
    if [ ! -d "node_modules" ]; then
        echo "Node modülleri yükleniyor, lütfen bekleyin..."
        npm install
    fi
    npm start > /dev/null 2>&1 &
    BACKEND_PID=$!
    sleep 3
    echo "[OK] Backend sunucusu başlatıldı: http://localhost:4000"
    echo ""
    cd ..
fi

echo "========================================"
echo "  BAŞARILI! SUNUCULAR ÇALIŞIYOR"
echo "========================================"
echo ""
echo "Web sunucusu: http://localhost:5500"
echo "Backend sunucusu: http://localhost:4000"
echo ""
echo "Tarayıcıda http://localhost:5500/giris.html adresini açın"
echo ""
echo "Sunucuları durdurmak için Ctrl+C tuşlarına basın"
echo ""



