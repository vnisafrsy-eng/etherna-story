# Use Case Diagram

Diagram ini memvisualisasikan interaksi antara aktor (pengguna/sistem eksternal) dengan fungsionalitas sistem pada aplikasi **Etherna Story**.

---

## Visualisasi Diagram (Mermaid)

```mermaid
flowchart LR
    Guest((Tamu / Guest))
    User((Pengguna Terdaftar))
    Admin((Administrator))

    subgraph Etherna_Story_System [Sistem Etherna Story]
        UC1([Melihat Daftar Cerita])
        UC2([Mencari Cerita])
        UC3([Registrasi Akun])
        UC4([Login Sistem])
        UC5([Membuat Cerita Baru])
        UC6([Mengedit Cerita])
        UC7([Menghapus Cerita])
        UC8([Memberikan Komentar])
        UC9([Moderasi Konten & Pengguna])
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4

    User --> UC1
    User --> UC2
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8

    Admin --> UC9
    Admin --> UC7
```

---

## Penjelasan Aktor & Use Case

| Aktor | Hak Akses & Use Case |
| :--- | :--- |
| **Guest (Tamu)** | Dapat membaca cerita, mencari konten, dan melakukan pendaftaran akun baru. |
| **Pengguna Terdaftar** | Memiliki akses menulis cerita baru, mengedit/menghapus ceritanya sendiri, dan berinteraksi. |
| **Administrator** | Memiliki akses moderasi penuh atas seluruh konten cerita dan data pengguna. |
