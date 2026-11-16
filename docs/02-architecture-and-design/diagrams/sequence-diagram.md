# Sequence Diagram

Diagram sekuens menggambarkan interaksi berurutan antar objek/komponen sistem berdasarkan urutan waktu.

---

## 1. Sequence Diagram: Mengambil Daftar Cerita (Fetch Stories)

```mermaid
sequenceDiagram
    autonumber
    actor User as Pengguna (Browser)
    participant React as React Frontend
    participant Service as apiService (api.js)
    participant Express as Express Server (API)
    participant Controller as storyController
    participant Model as StoryModel
    participant MySQL as Database MySQL

    User->>React: Buka Halaman Utama
    React->>Service: panggil getStories()
    Service->>Express: HTTP GET /api/stories
    Express->>Controller: getStories(req, res, next)
    Controller->>Model: getAll()
    Model->>MySQL: SELECT * FROM stories ORDER BY created_at DESC
    MySQL-->>Model: Hasil data baris cerita (Rows)
    Model-->>Controller: Return Array of Stories
    Controller-->>Express: JSON { success: true, data: [...] }
    Express-->>Service: HTTP 200 OK (JSON Response)
    Service-->>React: Return data cerita
    React->>User: Render daftar cerita pada UI
```

---

## 2. Sequence Diagram: Menambahkan Cerita Baru (Create Story)

```mermaid
sequenceDiagram
    autonumber
    actor Author as Penulis
    participant UI as Form Buat Cerita
    participant API as Express /api/stories
    participant DB as MySQL DB

    Author->>UI: Input data cerita & klik Submit
    UI->>UI: Validasi data lokal
    UI->>API: HTTP POST /api/stories (JSON body)
    API->>API: Validasi body request
    API->>DB: INSERT INTO stories (title, content, author)
    DB-->>API: result.insertId (ID baru)
    API-->>UI: HTTP 201 Created { id, title, content }
    UI-->>Author: Tampilkan pesan sukses & update state
```
