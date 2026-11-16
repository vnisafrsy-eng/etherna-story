# Production Deployment Guide

Prosedur rilis aplikasi ke server produksi (VPS / Cloud Server).

---

## 1. Build Frontend (React + Vite)
```bash
npm run build:frontend
```
Hasil build statis akan berada di folder `frontend/dist/`.

## 2. Reverse Proxy (Nginx)
Contoh konfigurasi Nginx untuk menyajikan file statis frontend dan reverse proxy ke port backend:

```nginx
server {
    listen 80;
    server_name example.com;

    # Frontend Static
    location / {
        root /var/www/etherna-story/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 3. Menjalankan Backend Menggunakan Process Manager (PM2)
```bash
cd backend
pm2 start server.js --name "etherna-backend"
pm2 save
```
