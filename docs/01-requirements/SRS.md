# Software Requirements Specification (SRS)
*Berdasarkan standar IEEE 830*

---

## 1. Pendahuluan
### 1.1 Tujuan Dokumen
Dokumen ini mendefinisikan seluruh kebutuhan fungsional dan non-fungsional untuk sistem **Etherna Story**.

### 1.2 Lingkup Sistem
Sistem web fullstack dengan client React (Vite + TailwindCSS), server REST API Express.js, dan database relasional MySQL.

---

## 2. Kebutuhan Fungsional (Functional Requirements)

| Kode Kebutuhan | Deskripsi Kebutuhan | Aktor Terkait |
| :--- | :--- | :--- |
| **FR-01** | Pengguna dapat mendaftarkan akun baru dengan email dan password. | Tamu / Guest |
| **FR-02** | Pengguna dapat masuk (login) ke sistem dan menerima token sesi. | Pengguna |
| **FR-03** | Pengguna dapat melihat daftar cerita yang tersedia. | Pengguna / Tamu |
| **FR-04** | Pengguna terdaftar dapat membuat cerita baru (judul, konten, penulis). | Penulis |
| **FR-05** | Penulis dapat mengedit dan menghapus cerita miliknya. | Penulis |

---

## 3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

### 3.1 Performa (Performance)
- **NFR-P1:** Waktu respons API untuk query membaca cerita rata-rata di bawah 200ms.
- **NFR-P2:** Waktu muat awal frontend (First Contentful Paint) di bawah 1.5 detik pada koneksi standar.

### 3.2 Keamanan (Security)
- **NFR-S1:** Password pengguna harus di-hash (misal: bcrypt) sebelum disimpan ke MySQL.
- **NFR-S2:** Perlindungan terhadap injeksi SQL dengan prepared statements / parameterized query.
- **NFR-S3:** Komunikasi data diamankan melalui protokol HTTPS saat produksi.

### 3.3 Ketersediaan & Keandalan (Availability & Reliability)
- **NFR-A1:** Sistem diharapkan memiliki uptime minimal 99%.
- **NFR-A2:** Penanganan kesalahan terpusat (*Centralized Error Handling*) agar server tidak mengalami crash saat terjadi unhandled error.

### 3.4 Kompatibilitas (Compatibility)
- **NFR-C1:** Tampilan responsif pada perangkat mobile, tablet, dan desktop melalui TailwindCSS.
- **NFR-C2:** Kompatibel dengan peramban modern (Chrome, Edge, Firefox, Safari).
