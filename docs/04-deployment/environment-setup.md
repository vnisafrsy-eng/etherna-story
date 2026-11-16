# Environment Setup Guide

Panduan instalasi dan persiapan lingkungan pengembangan (Local Development Environment).

---

## 1. Kebutuhan Perangkat Lunak
- **Node.js:** Versi 18.x atau lebih baru (Rekomendasi: LTS v20/v22)
- **NPM:** Versi 9.x atau lebih baru
- **MySQL Server:** Versi 8.0+ (atau MariaDB 10.4+)

## 2. Langkah Setup Proyek

### 2.1 Clone & Install Dependencies
```bash
# Install seluruh dependency root, frontend, dan backend
npm run install:all
```

### 2.2 Konfigurasi Environment File
1. Salin `backend/.env.example` menjadi `backend/.env`:
   - Sesuaikan `DB_USER`, `DB_PASSWORD`, dan `DB_NAME`.
2. Salin `frontend/.env.example` menjadi `frontend/.env`.

### 2.3 Menjalankan Server Lokal
```bash
npm run dev
```
- Frontend berjalan di: `http://localhost:5173`
- Backend API berjalan di: `http://localhost:5000`
