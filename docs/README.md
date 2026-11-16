# Dokumentasi Proyek Etherna Story (SDLC Documentation)

Repositori berkas dokumentasi rekayasa perangkat lunak sistem **Etherna Story** yang disusun berdasarkan fase-fase standar *Software Development Life Cycle* (SDLC).

---

## 🗂️ Daftar Isi & Struktur Folder

```text
docs/
├── 01-requirements/                  # Fase Analisis & Spesifikasi Kebutuhan
│   ├── BRD.md                        # Business Requirements Document
│   ├── PRD.md                        # Product Requirements Document
│   ├── SRS.md                        # Software Requirements Specification (IEEE 830)
│   ├── user-stories/                 # Daftar User Story & Acceptance Criteria
│   └── use-cases/                    # Deskripsi Skenario Use Case
│
├── 02-architecture-and-design/       # Fase Desain & Arsitektur Perangkat Lunak
│   ├── architecture-overview.md      # Arsitektur Global (Frontend, Backend, DB)
│   ├── diagrams/                     # Seluruh Diagram Perancangan Sistem
│   │   ├── use-case-diagram.md       # Diagram Use Case
│   │   ├── activity-diagram.md       # Activity Diagram
│   │   ├── sequence-diagram.md       # Sequence Diagram
│   │   ├── class-diagram.md          # Class Diagram
│   │   ├── state-diagram.md          # State Machine Diagram
│   │   ├── bpmn.md                   # Business Process Model and Notation
│   │   ├── erd.md                    # Entity Relationship Diagram (ERD)
│   │   └── data-model.md             # Model & Struktur Data Logikal/Fisikal
│   ├── database/                     # Skrip SQL & Kamus Data
│   │   ├── schema.sql                # DDL Database MySQL
│   │   └── data-dictionary.md        # Kamus Data (Tipe data, relasi, constraint)
│   ├── api/                          # Spesifikasi RESTful API
│   │   └── api-specification.md      # Dokumentasi Endpoint & Payload
│   └── ui-ux/                        # Desain Antarmuka
│       └── wireframes.md             # Wireframe & Panduan Desain
│
├── 03-testing/                       # Fase Pengujian & Quality Assurance
│   ├── test-plan.md                  # Rencana Strategi Pengujian
│   ├── test-cases.md                 # Matriks Skenario Test Case
│   └── uat-checklist.md              # Lembar Pengujian Pengguna (UAT)
│
└── 04-deployment/                    # Fase Rilis & Operasional
    ├── environment-setup.md          # Panduan Setup Development & Server
    ├── deployment-guide.md           # Prosedur Deployment
    └── changelog.md                  # Catatan Versi Rilis
```

---

## 📌 Cara Menggunakan Diagram
Diagram di folder `02-architecture-and-design/diagrams/` menggunakan format teks **[Mermaid.js](https://mermaid.js.org/)** yang otomatis ter-render menjadi gambar visual di GitHub, VS Code (dengan Markdown Preview Mermaid Support), atau platform dokumentasi seperti GitBook/Notion.
