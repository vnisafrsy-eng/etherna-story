# Business Process Model and Notation (BPMN)

BPMN digunakan untuk memodelkan proses bisnis tingkat operasional dari awal hingga akhir (*end-to-end*), mencakup peran pengguna, sistem aplikasi, dan basis data.

---

## 1. Diagram Proses Bisnis: Publikasi dan Moderasi Cerita

```mermaid
flowchart TD
    subgraph Penulis [Pool: Penulis Konten]
        P1((Start)) --> P2[Buat & Tulis Draf Cerita]
        P2 --> P3[Review Draf Mandiri]
        P3 --> P4[Klik Submit / Publikasikan]
        P8((End))
    end

    subgraph Sistem [Pool: Sistem Etherna Story API]
        P4 --> S1[Validasi Kelengkapan Konten]
        S1 --> S2{Lolos Validasi?}
        S2 -- Tidak --> S3[Kirim Notifikasi Error ke Penulis]
        S3 --> P2
        S2 -- Ya --> S4[Cek Filter Kata Terlarang]
        S4 --> S5{Memerlukan Moderasi?}
        S5 -- Ya --> S6[Set Status: Pending Moderasi]
        S5 -- Tidak --> S7[Set Status: Published Langsung]
    end

    subgraph Database [Pool: MySQL Database]
        S6 --> D1[(Simpan Data Cerita)]
        S7 --> D1
    end

    subgraph Admin [Pool: Administrator / Moderator]
        S6 -.-> M1[Tinjau Cerita di Antrean Moderasi]
        M1 --> M2{Persetujuan?}
        M2 -- Disetujui --> M3[Ubah Status Menjadi Published]
        M2 -- Ditolak --> M4[Kirim Catatan Penolakan]
        M3 --> D1
        M4 -.-> P2
    end

    S7 --> P8
    M3 --> P8
```

---

## 2. Elemen Proses Bisnis
1. **Swimlane / Pool:**
   - **Penulis Konten:** Pelaku yang menginisiasi proses bisnis.
   - **Sistem API:** Sistem otomatis yang menjalankan logika validasi dan filtering.
   - **Database:** Media persistensi status transaksi.
   - **Administrator:** Penilai moderasi jika cerita memicu aturan tertentu.
