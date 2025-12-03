# ExpressEAI FrontEnd

Dashboard React untuk mengakses seluruh microservice melalui API Gateway. Antarmuka ini menyediakan:

- Pengaturan base URL gateway dan uji koneksi
- Registrasi & login (JWT) user service
- CRUD dasar untuk bus, rute, jadwal, dan data tracking
- Tampilan tabel dinamis untuk setiap layanan

## Prasyarat

- Node.js 18+ dan npm
- Seluruh service backend serta API Gateway sudah berjalan

## Konfigurasi Lingkungan

1. Salin berkas contoh konfigurasi:
   ```bash
   cp env.example .env
   ```
2. Sesuaikan nilai `VITE_API_URL` dengan alamat API Gateway yang aktif (mis. `http://localhost:4000`).

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Buka URL yang ditampilkan oleh Vite (biasanya `http://localhost:5173`) kemudian:

1. Isi `API Gateway URL`.
2. Klik **Uji Sambungan** untuk memastikan koneksi tersambung.
3. Registrasi admin/passenger sesuai kebutuhan, login, lalu mulai mengelola data bus, rute, jadwal, dan tracking.

## Catatan Penting

- Endpoint bus, rute, dan jadwal membutuhkan token admin yang valid.
- Setelah menambah data baru, tabel otomatis dimuat ulang agar sinkron dengan service terkait.
- Seluruh permintaan akan dialirkan ke gateway, sehingga konfigurasi CORS dan kredensial harus ditangani dari sisi backend.
