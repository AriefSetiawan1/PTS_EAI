## Konfigurasi SQLite

Seluruh microservice kini memakai SQLite sebagai lapisan penyimpanan
data. Secara bawaan setiap service akan membuat berkas database
masing-masing di dalam folder `data/` sesuai nama service saat proses
pertama kali dijalankan.

| Service            | Default file                                  |
|--------------------|-----------------------------------------------|
| Bus Service        | `bus-service/data/bus-service.sqlite`         |
| Route Service      | `route-service/data/route-service.sqlite`     |
| Schedule Service   | `schedule-service/data/schedule-service.sqlite` |
| Tracking Service   | `tracking-service/data/tracking-service.sqlite` |
| User Service       | `user-service/data/user-service.sqlite`       |

### Variabel Lingkungan

Setiap service mengenali variabel lingkungan `DB_PATH`. Jika diisi,
nilai tersebut akan digunakan sebagai lokasi berkas SQLite sehingga
Anda bisa menyatukan database dalam satu folder terpusat atau menaruhnya
di storage persisten lain.

Contoh `.env` untuk sebuah service:

```
PORT=3001
DB_PATH=C:\data\express-eai\bus.sqlite
JWT_SECRET=super-secret
```

### Migrasi dari MySQL

1. Ekspor data lama ke CSV atau SQL dump.
2. Buat service berjalan sekali agar struktur tabel SQLite otomatis
   dibuat.
3. Gunakan utilitas seperti `sqlite3` atau DB Browser for SQLite untuk
   mengimpor data ke tabel sesuai service.

Seluruh query yang sebelumnya berjalan di MySQL tidak perlu berubah
karena adapter baru mengekspos antarmuka `db.query(...)` yang sama.

