#!/bin/bash
echo "Backend sunucusu başlatılıyor..."
cd server
if [ ! -d "node_modules" ]; then
    echo "Node modülleri yükleniyor..."
    npm install
fi
echo "Backend sunucusu başlatıldı!"
echo "Tarayıcıda http://localhost:4000 adresini kontrol edebilirsiniz."
npm start



