# State Machine Diagram

State diagram menggambarkan siklus hidup (*lifecycle*) dan transisi status dari suatu entitas sistem saat menerima *event* tertentu.

---

## Siklus Status Cerita (Story Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> Draft : Penulis membuat draft baru
    
    Draft --> Draft : Edit konten draft
    Draft --> Review : Penulis submit untuk review (opsional)
    Review --> Draft : Ditolak / Perlu revisi
    Review --> Published : Disetujui
    Draft --> Published : Publikasikan langsung
    
    Published --> Archived : Penulis/Admin mengarsipkan cerita
    Archived --> Published : Mengaktifkan kembali
    
    Draft --> Deleted : Dihapus
    Published --> Deleted : Dihapus
    Archived --> Deleted : Dihapus
    
    Deleted --> [*]
```

---

## Penjelasan State & Trigger

| State (Status) | Deskripsi | Event / Trigger Transisi |
| :--- | :--- | :--- |
| **Draft** | Cerita baru disimpan tapi belum terlihat oleh publik. | Dibuat pertama kali oleh penulis. |
| **Published** | Cerita aktif dan dapat dibaca oleh seluruh pengguna. | Aksi tombol 'Publish' atau persetujuan review. |
| **Archived** | Cerita disembunyikan sementara tanpa menghapus datanya. | Aksi 'Arsipkan cerita'. |
| **Deleted** | Data cerita dihapus dari tampilan aktif (soft delete/hard delete). | Aksi 'Hapus cerita'. |
