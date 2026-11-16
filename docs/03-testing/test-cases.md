# Test Cases Matrix

Matriks skenario pengujian fungsionalitas sistem Etherna Story.

---

## 1. Modul Cerita (Stories API)

| ID Test | Deskripsi Skenario | Langkah Pengujian | Data Input | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Mengambil seluruh cerita | Request GET `/api/stories` | - | Respon HTTP 200, mengembalikan array data | Pass / Pending |
| **TC-02** | Membuat cerita dengan input valid | Request POST `/api/stories` | `{ title: "A", content: "B" }` | Respon HTTP 201, data tersimpan di DB | Pass / Pending |
| **TC-03** | Membuat cerita tanpa judul | Request POST `/api/stories` | `{ title: "", content: "B" }` | Respon HTTP 400 Bad Request | Pass / Pending |
| **TC-04** | Membaca cerita ID tidak ditemukan | Request GET `/api/stories/9999` | ID = 9999 | Respon HTTP 404 Not Found | Pass / Pending |
