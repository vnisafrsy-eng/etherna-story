# Spesifikasi RESTful API Etherna Story

**Base URL Development:** `http://localhost:5000/api`  
**Format Payload:** JSON (`application/json`)

---

## 1. Health Check
- **Endpoint:** `GET /health`
- **Deskripsi:** Memeriksa ketersediaan backend dan status koneksi database MySQL.
- **Respon Sukses (200 OK):**
```json
{
  "status": "ok",
  "message": "Backend Etherna Story API berjalan dengan baik",
  "database": "Connected",
  "timestamp": "2026-11-06T14:50:00.000Z"
}
```

---

## 2. Stories Endpoints

### 2.1 Mengambil Semua Cerita
- **Endpoint:** `GET /stories`
- **Respon Sukses (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Petualangan di Hutan Etherna",
      "content": "Pada suatu hari...",
      "author": "Aldi",
      "created_at": "2026-11-06T14:00:00.000Z"
    }
  ]
}
```

### 2.2 Membuat Cerita Baru
- **Endpoint:** `POST /stories`
- **Request Body:**
```json
{
  "title": "Judul Cerita",
  "content": "Isi lengkap cerita...",
  "author": "Nama Penulis"
}
```
- **Respon Sukses (201 Created):**
```json
{
  "success": true,
  "message": "Cerita berhasil dibuat",
  "data": {
    "id": 2,
    "title": "Judul Cerita",
    "content": "Isi lengkap cerita...",
    "author": "Nama Penulis"
  }
}
```

### 2.3 Mengambil Cerita Berdasarkan ID
- **Endpoint:** `GET /stories/:id`

### 2.4 Memperbarui Cerita
- **Endpoint:** `PUT /stories/:id`

### 2.5 Menghapus Cerita
- **Endpoint:** `DELETE /stories/:id`
