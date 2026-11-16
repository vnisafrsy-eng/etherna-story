# Entity Relationship Diagram (ERD)

Dokumen ini mendefinisikan Entity Relationship Diagram (ERD) sistem **Etherna Story** yang diekstrak langsung secara presisi dari model `erd.xml` (Enterprise Architect XML/XMI).

---

## 1. Visualisasi ERD (Mermaid)

```mermaid
erDiagram
    users ||--o{ photographer : "has_profile"
    users ||--o{ booking : "places"
    photographer ||--o{ schedule : "sets"
    service ||--o{ booking : "provides"
    booking ||--o{ booking_schedule : "contains"
    schedule ||--o{ booking_schedule : "assigned_to"
    booking ||--o{ payment : "bills"
    booking ||--o{ transaction : "generates"
    payment ||--o{ transaction : "settles"

    users {
        int user_id PK
        string name
        string email
        string password
        string phone
        string role
    }

    photographer {
        int photographer_id PK
        int user_id FK
        string photographer_name
        string phone
        string status
    }

    service {
        int service_id PK
        string service_name
        string description
        decimal price_per_hour
        string status
    }

    schedule {
        int schedule_id PK
        int photographer_id FK
        date schedule_date
        time start_time
        time end_time
        string status
    }

    booking {
        int booking_id PK
        int user_id FK
        int service_id FK
        string booking_code
        date booking_date
        string event_type
        time start_time
        time end_time
        int duration
        decimal price_per_hour
        decimal total_price
        string booking_status
        string notes
    }

    booking_schedule {
        int booking_schedule_id PK
        int booking_id FK
        int schedule_id FK
    }

    payment {
        int payment_id PK
        int booking_id FK
        string order_id
        string payment_methode
        decimal amount
        string transaction_status
        timestamp paid_at
        timestamp expired_at
    }

    transaction {
        int transaction_id PK
        int booking_id FK
        int payment_id FK
        datetime transaction_date
        decimal amount
        string description
    }
```

---

## 2. Rincian Entitas & Atribut (Sesuai `erd.xml`)

Total entitas: **8 entitas** (`ERD_Entity`) dan seluruh atribut pemetaan (`ERD_Attribute` & `ERD_Connector`).

### 2.1 `users`
Tabel pengguna sistem (klien/pelanggan, fotografer, admin).
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `user_id` | **PK** | ID unik pengguna |
| `name` | Normal | Nama lengkap pengguna |
| `email` | Normal | Alamat surel pengguna |
| `password` | Normal | Kata sandi pengguna (terenkripsi) |
| `phone` | Normal | Nomor telepon pengguna |
| `role` | Normal | Peran pengguna (misal: client, photographer, admin) |

### 2.2 `photographer`
Profil dan entitas spesifik mitra fotografer.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `photographer_id` | **PK** | ID unik fotografer |
| `user_id` | **FK** | Referensi ke entitas `users.user_id` |
| `photographer_name` | Normal | Nama fotografer / nama panggung |
| `phone` | Normal | Kontak telepon fotografer |
| `status` | Normal | Status ketersediaan / status aktif fotografer |

### 2.3 `service`
Katalog paket atau jenis layanan fotografi yang ditawarkan.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `service_id` | **PK** | ID unik layanan |
| `service_name` | Normal | Nama paket atau jenis layanan (e.g., Wedding, Graduation) |
| `description` | Normal | Deskripsi detail layanan |
| `price_per_hour` | Normal | Tarif layanan per jam |
| `status` | Normal | Status keaktifan paket layanan (e.g., active, inactive) |

### 2.4 `schedule`
Jadwal waktu operasional atau slot kerja yang ditentukan fotografer.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `schedule_id` | **PK** | ID unik jadwal |
| `photographer_id` | **FK** | Referensi ke `photographer.photographer_id` |
| `schedule_date` | Normal | Tanggal jadwal |
| `start_time` | Normal | Waktu mulai ketersediaan |
| `end_time` | Normal | Waktu berakhir ketersediaan |
| `status` | Normal | Status jadwal (e.g., available, booked) |

### 2.5 `booking`
Pemesanan jasa fotografi oleh pengguna.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `booking_id` | **PK** | ID unik pemesanan |
| `user_id` | **FK** | Referensi ke pemesan `users.user_id` |
| `service_id` | **FK** | Referensi ke paket layanan `service.service_id` |
| `booking_code` | Normal | Kode unik referensi booking |
| `booking_date` | Normal | Tanggal pelaksanaan booking |
| `event_type` | Normal | Jenis acara / event |
| `start_time` | Normal | Jam mulai sesi foto |
| `end_time` | Normal | Jam selesai sesi foto |
| `duration` | Normal | Total durasi pemotretan |
| `price_per_hour` | Normal | Tarif per jam saat pemesanan |
| `total_price` | Normal | Total biaya pemesanan |
| `booking_status` | Normal | Status booking (e.g., pending, confirmed, cancelled) |
| `notes` | Normal | Catatan khusus dari klien |

### 2.6 `booking_schedule`
Tabel relasi (junction/pivot) yang menghubungkan pemesanan dengan slot jadwal fotografer.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `booking_schedule_id` | **PK** | ID unik entitas relasi booking-schedule |
| `booking_id` | **FK** | Referensi ke `booking.booking_id` |
| `schedule_id` | **FK** | Referensi ke `schedule.schedule_id` |

### 2.7 `payment`
Informasi dan penagihan pembayaran atas booking yang dibuat.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `payment_id` | **PK** | ID unik pembayaran |
| `booking_id` | **FK** | Referensi ke `booking.booking_id` |
| `order-id` (`order_id`) | Normal | ID pesanan / order invoice dari payment gateway |
| `payment_methode` | Normal | Metode pembayaran (e.g., transfer_bank, qris, ewallet) |
| `amount` | Normal | Jumlah tagihan pembayaran |
| `transaction_status` | Normal | Status pembayaran (e.g., unpaid, paid, expired) |
| `paid_at` | Normal | Waktu pembayaran berhasil dilakukan |
| `expired_at` | Normal | Batas waktu pembayaran sebelum kedaluwarsa |

### 2.8 `transaction`
Pencatatan mutasi transaksi keuangan sistem.
| Atribut | Kategori | Keterangan |
| :--- | :--- | :--- |
| `transaction_id` | **PK** | ID unik transaksi |
| `booking_id` | **FK** | Referensi ke `booking.booking_id` |
| `payment_id` | **FK** | Referensi ke `payment.payment_id` |
| `transaction_date` | Normal | Tanggal dan waktu pencatatan transaksi |
| `amount` | Normal | Nominal transaksi |
| `description` | Normal | Uraian transaksi |

---

## 3. Relasi & Kardinalitas (Connectors pada `erd.xml`)

| Hubungan | Dari | Ke | Kardinalitas | Penjelasan |
| :--- | :--- | :--- | :---: | :--- |
| `photographer <---> users` | `users` | `photographer` | `1 : 0..1` | Seorang pengguna bertindak sebagai profil fotografer. |
| `booking <---> users` | `users` | `booking` | `1 : 0..*` | Satu pengguna dapat melakukan banyak pemesanan jasa. |
| `booking <---> service` | `service` | `booking` | `1 : 0..*` | Satu paket layanan dipilih dalam banyak pemesanan. |
| `schedule <---> photographer` | `photographer` | `schedule` | `1 : 0..*` | Fotografer mengelola banyak jadwal/slot ketersediaan. |
| `booking <---> booking_schedule` | `booking` | `booking_schedule` | `1 : 0..*` | Satu pemesanan mengalokasikan satu atau lebih slot jadwal. |
| `schedule <---> booking_schedule` | `schedule` | `booking_schedule` | `1 : 0..*` | Suatu slot jadwal terikat pada pemesanan melalui tabel perantara. |
| `booking <---> payment` | `booking` | `payment` | `1 : 0..*` | Satu pemesanan memicu pembuatan data tagihan pembayaran. |
| `booking <---> transaction` | `booking` | `transaction` | `1 : 0..*` | Satu pemesanan tercatat pada riwayat transaksi. |
| `payment <---> transaction` | `payment` | `transaction` | `1 : 0..*` | Pembayaran yang terverifikasi dicatat dalam mutasi transaksi. |
