# Data Model (Physical & Logical Data Model)

Dokumen ini merinci spesifikasi tipe data fisik, index, constraint, dan foreign key untuk setiap tabel pada basis data MySQL sistem **Etherna Story**, yang diturunkan langsung dari rancangan model **`erd.xml`**.

---

## 1. Definisi Entitas Fisik (Tabel-tabel Database)

### 1.1 Tabel `users`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `user_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik pengguna |
| `name` | VARCHAR(100) | NOT NULL | Nama lengkap pengguna |
| `email` | VARCHAR(100) | NOT NULL, UNIQUE | Surel login pengguna |
| `password` | VARCHAR(255) | NOT NULL | Password ter-hash |
| `phone` | VARCHAR(20) | NULL | Nomor kontak telepon |
| `role` | VARCHAR(50) | NOT NULL DEFAULT 'client' | Peran pengguna (client / photographer / admin) |

### 1.2 Tabel `photographer`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `photographer_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik fotografer |
| `user_id` | INT | NOT NULL, FOREIGN KEY (`users.user_id`) | Relasi ke akun pengguna |
| `photographer_name` | VARCHAR(100) | NOT NULL | Nama fotografer / nama profil |
| `phone` | VARCHAR(20) | NULL | Kontak fotografer |
| `status` | VARCHAR(50) | NOT NULL DEFAULT 'active' | Status ketersediaan / keaktifan |

### 1.3 Tabel `service`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `service_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik paket layanan |
| `service_name` | VARCHAR(100) | NOT NULL | Nama layanan fotografi |
| `description` | TEXT | NULL | Deskripsi layanan |
| `price_per_hour` | DECIMAL(12, 2) | NOT NULL | Harga per jam |
| `status` | VARCHAR(50) | NOT NULL DEFAULT 'active' | Status ketersediaan layanan |

### 1.4 Tabel `schedule`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `schedule_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik jadwal fotografer |
| `photographer_id` | INT | NOT NULL, FOREIGN KEY (`photographer.photographer_id`) | Relasi ke fotografer |
| `schedule_date` | DATE | NOT NULL | Tanggal ketersediaan jadwal |
| `start_time` | TIME | NOT NULL | Jam awal slot waktu |
| `end_time` | TIME | NOT NULL | Jam akhir slot waktu |
| `status` | VARCHAR(50) | NOT NULL DEFAULT 'available' | Status ketersediaan (available / booked) |

### 1.5 Tabel `booking`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `booking_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik booking |
| `user_id` | INT | NOT NULL, FOREIGN KEY (`users.user_id`) | Pemesan |
| `service_id` | INT | NOT NULL, FOREIGN KEY (`service.service_id`) | Paket layanan yang dipilih |
| `booking_code` | VARCHAR(50) | NOT NULL, UNIQUE | Kode booking referensi |
| `booking_date` | DATE | NOT NULL | Tanggal sesi booking |
| `event_type` | VARCHAR(100) | NOT NULL | Jenis acara (Wedding, Graduation, dll) |
| `start_time` | TIME | NOT NULL | Waktu mulai sesi |
| `end_time` | TIME | NOT NULL | Waktu selesai sesi |
| `duration` | INT | NOT NULL | Durasi pemotretan (dalam jam) |
| `price_per_hour` | DECIMAL(12, 2) | NOT NULL | Tarif per jam saat pemesanan |
| `total_price` | DECIMAL(12, 2) | NOT NULL | Total biaya |
| `booking_status` | VARCHAR(50) | NOT NULL DEFAULT 'pending' | Status booking |
| `notes` | TEXT | NULL | Catatan khusus dari klien |

### 1.6 Tabel `booking_schedule`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `booking_schedule_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik tabel relasi |
| `booking_id` | INT | NOT NULL, FOREIGN KEY (`booking.booking_id`) | Relasi ke booking |
| `schedule_id` | INT | NOT NULL, FOREIGN KEY (`schedule.schedule_id`) | Relasi ke slot jadwal fotografer |

### 1.7 Tabel `payment`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `payment_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik pembayaran |
| `booking_id` | INT | NOT NULL, FOREIGN KEY (`booking.booking_id`) | Relasi ke booking |
| `order_id` | VARCHAR(100) | NOT NULL, UNIQUE | Order ID dari payment gateway (`order-id`) |
| `payment_methode` | VARCHAR(50) | NOT NULL | Metode pembayaran |
| `amount` | DECIMAL(12, 2) | NOT NULL | Nominal tagihan |
| `transaction_status` | VARCHAR(50) | NOT NULL DEFAULT 'pending' | Status pembayaran |
| `paid_at` | TIMESTAMP | NULL | Waktu pembayaran diverifikasi |
| `expired_at` | TIMESTAMP | NULL | Waktu kedaluwarsa invoice |

### 1.8 Tabel `transaction`
| Kolom | Tipe Data | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `transaction_id` | INT AUTO_INCREMENT | PRIMARY KEY | ID unik transaksi |
| `booking_id` | INT | NOT NULL, FOREIGN KEY (`booking.booking_id`) | Relasi ke booking |
| `payment_id` | INT | NOT NULL, FOREIGN KEY (`payment.payment_id`) | Relasi ke payment |
| `transaction_date` | DATETIME | NOT NULL DEFAULT CURRENT_TIMESTAMP | Waktu pencatatan transaksi |
| `amount` | DECIMAL(12, 2) | NOT NULL | Nominal mutasi transaksi |
| `description` | TEXT | NULL | Keterangan transaksi |
