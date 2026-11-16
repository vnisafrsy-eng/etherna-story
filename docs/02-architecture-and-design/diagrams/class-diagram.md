# Class Diagram

Class diagram menunjukkan struktur sistem dengan memodelkan kelas, atribut, metode, serta hubungan antar kelas (asosiasi, agregasi, inheritance).

---

## Visualisasi Class Diagram (Mermaid)

```mermaid
classDiagram
    class User {
        +int id
        +string username
        +string email
        +string password_hash
        +string role
        +datetime created_at
        +register() bool
        +login(email, password) string
        +getProfile() User
    }

    class Story {
        +int id
        +string title
        +string content
        +string author
        +int user_id
        +string status
        +datetime created_at
        +datetime updated_at
        +create() Story
        +update(data) Story
        +delete() bool
        +publish() bool
    }

    class Comment {
        +int id
        +int story_id
        +int user_id
        +string content
        +datetime created_at
        +postComment() Comment
        +deleteComment() bool
    }

    class Category {
        +int id
        +string name
        +string slug
        +getStories() List~Story~
    }

    User "1" --> "0..*" Story : menulis
    User "1" --> "0..*" Comment : membuat
    Story "1" --> "0..*" Comment : memiliki
    Category "1" --> "0..*" Story : mengelompokkan
```

---

## Rincian Relasi Kelas
1. **User ke Story (1 to many):** Satu pengguna dapat menulis banyak cerita (`1` ke `0..*`).
2. **Story ke Comment (1 to many):** Satu cerita dapat memiliki banyak komentar (`1` ke `0..*`).
3. **Category ke Story (1 to many):** Satu kategori menampung banyak cerita (`1` ke `0..*`).
