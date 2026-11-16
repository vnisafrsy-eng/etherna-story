# Kamus Data (Data Dictionary)

Dokumen ini mendokumentasikan setiap atribut, tipe data, serta aturan integritas data pada basis data **Etherna Story**.

---

## 1. Konvensi Penamaan
- Nama tabel menggunakan format jamak (*plural*), huruf kecil, dipisahkan garis bawah (*snake_case*). Contoh: `users`, `stories`.
- Primary key menggunakan nama seragam: `id` (integer auto increment).
- Foreign key menggunakan format: `[nama_tabel_tunggal]_id`. Contoh: `user_id`, `category_id`.
- Kolom timestamp menggunakan format `created_at` dan `updated_at`.
