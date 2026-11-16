# Test Plan Document

Rencana strategi pengujian kualitas sistem (*Quality Assurance*) untuk Etherna Story.

---

## 1. Lingkup Pengujian
- **Unit Testing:** Pengujian fungsi controller dan utilitas backend.
- **Integration Testing:** Pengujian endpoint REST API dan koneksi database MySQL.
- **System / E2E Testing:** Pengujian alur dari antarmuka React hingga data tersimpan di database.

## 2. Lingkungan Pengujian (Test Environment)
- **OS:** Windows / Linux
- **Database:** MySQL Local (Database terpisah untuk testing: `etherna_story_test`)
- **Tools Pengujian:** Postman / Vitest / Playwright
