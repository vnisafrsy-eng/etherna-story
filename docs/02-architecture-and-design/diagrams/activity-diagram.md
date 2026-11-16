# Activity Diagram

Diagram aktivitas menggambarkan alur kerja (*workflow*) atau proses bisnis sistem dari status awal hingga status akhir.

---

## 1. Alur Aktivitas: Pembuatan Cerita Baru (Create Story)

```mermaid
flowchart TD
    Start([Mulai]) --> BukaForm[Pengguna Membuka Halaman Buat Cerita]
    BukaForm --> InputData[Isi Form: Judul, Konten, Kategori]
    InputData --> KlikSubmit[Klik Tombol Simpan Cerita]
    KlikSubmit --> Validasi{Validasi Input Sesuai?}

    Validasi -- Tidak --> TampilPesanError[Tampilkan Pesan Peringatan Input]
    TampilPesanError --> InputData

    Validasi -- Ya --> KirimAPI[Kirim Request POST /api/stories ke Backend]
    KirimAPI --> SimpanDB[(Simpan ke MySQL)]
    SimpanDB --> CekSimpan{Berhasil Simpan?}

    CekSimpan -- Gagal --> ErrorDB[Kembalikan Respon HTTP 500 / Error]
    ErrorDB --> NotifGagal[Tampilkan Notifikasi Gagal Menyimpan]
    NotifGagal --> Selesai([Selesai])

    CekSimpan -- Berhasil --> ResponSukses[Kembalikan Respon HTTP 201 Created]
    ResponSukses --> NotifSukses[Tampilkan Notifikasi Sukses]
    NotifSukses --> Redirect[Arahkan ke Halaman Detail Cerita]
    Redirect --> Selesai
```

---

## 2. Deskripsi Tahapan Aktivitas
1. **Titik Awal (Start):** Pengguna masuk ke halaman pembuatan cerita.
2. **Pengambilan Keputusan (Decision Node):**
   - Validasi Frontend: Memastikan kolom judul dan konten tidak kosong.
   - Eksekusi Backend & MySQL: Menjalankan transaksi penyimpanan data.
3. **Titik Akhir (End):** Cerita berhasil disimpan dan pengguna diarahkan ke tampilan cerita.
