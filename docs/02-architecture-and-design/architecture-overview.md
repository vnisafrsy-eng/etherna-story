# Arsitektur Global Sistem Etherna Story

Dokumen ini menjelaskan gambaran arsitektur tingkat tinggi dari sistem Etherna Story.

---

## 1. Diagram Arsitektur Tiga Tingkat (3-Tier Architecture)

```mermaid
graph TD
    subgraph Client_Tier [Client Tier - Frontend]
        Browser[Web Browser]
        ReactApp[React 19 + Vite + TailwindCSS]
        Browser --> ReactApp
    end

    subgraph Application_Tier [Application Tier - Backend REST API]
        Express[Node.js + Express.js API Server]
        Router[API Routes /api/*]
        Controller[Controllers & Business Logic]
        Model[Models & Data Layer]
        
        Express --> Router
        Router --> Controller
        Controller --> Model
    end

    subgraph Database_Tier [Data Tier - Persistence]
        MySQL[(MySQL Database)]
        Model -->|mysql2 connection pool| MySQL
    end

    ReactApp -->|HTTP REST JSON Requests| Express
```

---

## 2. Komponen Utama
1. **Frontend (Presentation Tier):** Berjalan di sisi client browser menggunakan React, Vite sebagai bundler performa tinggi, dan TailwindCSS untuk styling.
2. **Backend (Application Logic Tier):** RESTful API berbasis Node.js dan Express.js yang memproses autentikasi, validasi data, dan logika bisnis.
3. **Database (Data Storage Tier):** MySQL sebagai media penyimpanan relasional untuk data pengguna, cerita, dan entitas lainnya.
