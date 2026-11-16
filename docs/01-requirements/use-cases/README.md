# Use Case Descriptions

Folder ini merinci deskripsi tekstual dari diagram use case yang ada di `docs/02-architecture-and-design/diagrams/use-case-diagram.md`.

---

## Template Deskripsi Use Case

| Properti | Keterangan |
| :--- | :--- |
| **ID Use Case** | UC-01 |
| **Nama Use Case** | Membuat Cerita Baru |
| **Aktor Utama** | Penulis (User terautentikasi) |
| **Pre-Condition** | Pengguna telah login ke aplikasi |
| **Post-Condition** | Cerita baru tersimpan di database MySQL dan muncul di daftar |
| **Main Flow** | 1. Pengguna membuka form buat cerita.<br>2. Pengguna mengisi judul dan isi cerita.<br>3. Pengguna menekan tombol 'Simpan'.<br>4. Sistem memvalidasi input data.<br>5. Sistem menyimpan ke MySQL dan menampilkan pesan berhasil. |
| **Alternative Flow** | **4a. Input tidak valid:** Sistem menampilkan pesan peringatan error validasi. |
