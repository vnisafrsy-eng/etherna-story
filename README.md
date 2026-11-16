# Etherna Story - Fullstack Application

Proyek fullstack modern yang dibangun menggunakan **React (Vite)**, **TailwindCSS**, **Node.js (Express)**, dan **MySQL**.

---

## 🏗️ Struktur Project

```text
etherna-story/
├── frontend/                     # Client-side (React + Vite + TailwindCSS)
│   ├── src/
│   │   ├── assets/              # Gambar, ikon, & file statis
│   │   ├── components/          # Komponen UI reusable (Navbar, dll.)
│   │   ├── context/             # React Context / Global State
│   │   ├── hooks/               # Custom React Hooks
│   │   ├── pages/               # Halaman aplikasi (Home, dll.)
│   │   ├── services/            # Client penghubung API (Fetch / Axios)
│   │   ├── App.jsx              # Root Component
│   │   ├── index.css            # Tailwind CSS styling
│   │   └── main.jsx             # Entry point React
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
│
├── backend/                      # Server-side (Node.js + Express + MySQL)
│   ├── config/                  # Konfigurasi database MySQL (Connection Pool)
│   │   └── db.js
│   ├── controllers/             # Handler logika bisnis per endpoint
│   │   ├── healthController.js
│   │   └── storyController.js
│   ├── models/                  # Abstraksi query data & skema SQL
│   │   └── storyModel.js
│   ├── routes/                  # Definisi rute REST API
│   │   └── api.js
│   ├── middlewares/             # Error handling & middleware lainnya
│   │   └── errorHandler.js
│   ├── server.js                # Entry point server Express
│   ├── .env.example
│   └── package.json
│
├── package.json                 # Skrip otomasi root (menjalankan frontend & backend)
└── README.md
```

---

## 🚀 Cara Menjalankan Project

### 1. Prasyarat
- **Node.js** (v18+)
- **MySQL** (XAMPP, Laragon, Docker, atau MySQL Server standalone)

### 2. Konfigurasi Database
1. Buat database baru di MySQL dengan nama `etherna_story_db` (atau sesuai keinginan).
2. Periksa file `backend/.env` dan sesuaikan kredensial:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=etherna_story_db
```
*(Tabel `stories` akan otomatis diinisialisasi saat server pertama kali dijalankan)*

### 3. Jalankan Aplikasi
Di root folder project, jalankan:

```bash
# Menjalankan frontend dan backend sekaligus
npm run dev

# Atau jalankan secara terpisah:
npm run dev:frontend  # http://localhost:5173
npm run dev:backend   # http://localhost:5000
```
