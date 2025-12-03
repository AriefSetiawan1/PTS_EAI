## ExpressEAI

Platform microservice transportasi darat yang memantau armada bus,
rute, jadwal keberangkatan, pelacakan real time, serta autentikasi
pengguna. Aplikasi ini terdiri dari API Gateway, lima service Node.js,
dan frontend React yang menjadi konsumen API.

### Arsitektur

```
Web Frontend → API Gateway → Bus / Route / Schedule / Tracking / User Services → SQLite
```

- **Frontend** (Vite + React) hanya berbicara ke API Gateway.
- **API Gateway** memegang autentikasi, otorisasi, dan meneruskan request ke service terkait.
- **Service** masing-masing fokus pada satu domain dan mengelola database SQLite sendiri.
- **Database**: SQLite (satu file per service, lihat `DATABASE.md` dan folder `database/`).

### Cara Menjalankan

1. **Kloning & Instal dependensi** (Node.js 18+).
   ```bash
   npm install --prefix api-gateway
   npm install --prefix bus-service
   npm install --prefix route-service
   npm install --prefix schedule-service
   npm install --prefix tracking-service
   npm install --prefix user-service
   npm install --prefix FrontEnd
   ```
2. **Konfigurasi `.env`** (salin dari `.env.example` tiap folder). Variabel penting:
   - API Gateway: `PORT` (default 4000), `USER_SERVICE`, `BUS_SERVICE`, `ROUTE_SERVICE`, `SCHEDULE_SERVICE`, `TRACKING_SERVICE`, `JWT_SECRET`.
   - Services: `PORT`, `JWT_SECRET`, `DB_PATH` (opsional, default ke `data/<service>.sqlite`), serta URL service lain bila perlu (`BUS_SERVICE_URL`, `ROUTE_SERVICE_URL`, `API_GATEWAY_URL`).
   - Frontend: `VITE_API_URL` menunjuk ke API Gateway (`http://localhost:4000`).
3. **Import schema & seed** (opsional)
   ```bash
   # contoh untuk bus-service (lihat instruksi lengkap di bagian Database)
   sqlite3 bus-service/data/bus-service.sqlite < database/schema.sql
   sqlite3 bus-service/data/bus-service.sqlite < database/seed.sql
   ```
4. **Menjalankan urutan layanan**
   ```bash
   # terminal 1
   npm run dev --prefix api-gateway

   # terminal 2 (jalankan paralel)
   npm run dev --prefix user-service
   npm run dev --prefix bus-service
   npm run dev --prefix route-service
   npm run dev --prefix schedule-service
   npm run dev --prefix tracking-service

   # terminal 3
   npm run dev --prefix FrontEnd
   ```
5. Buka `http://localhost:5173` (default Vite). Login / registrasi melalui gateway.

### Database & Seed

- DB yang digunakan: **SQLite** (satu file per service, lihat `DATABASE.md`).
- File schema & seed tersedia pada folder `database/`.
- Cara import contoh data:
  ```bash
  sqlite3 bus-service/data/bus-service.sqlite < database/schema.sql
  sqlite3 bus-service/data/bus-service.sqlite < database/seed.sql

  sqlite3 route-service/data/route-service.sqlite < database/schema.sql
  sqlite3 route-service/data/route-service.sqlite < database/seed.sql
  # ulangi untuk service lain (schedule, tracking, user)
  ```
- Hash password di seed: `password123`.

### Anggota & Peran

| Anggota                     | Peran / Komponen                                      |
|-----------------------------|-------------------------------------------------------|
| Naufal Rakadilah Hermawan   | Tracking Service & integrasi frontend                 |
| Hafizh Rizki Nugraha        | User Service & Database SQLite                        |
| Imannuel K. Viogenza Liuw   | Bus Service & Route Service                           |
| Arief Setiawan              | API Gateway & Autentikasi Global                       |
| Alimuddin                   | Schedule Service                                      |

### Ringkasan Endpoint

- `/api/users/register`, `/api/users/login`, `/api/users` (User Service)
- `/api/buses` CRUD armada
- `/api/routes` CRUD rute
- `/api/schedules` CRUD jadwal (validasi bus/rute)
- `/api/trackings` CRUD posisi bus

Dokumentasi lengkap tersedia di `docs/api/postman_collection.json` +
`postman_environment.json`. Import ke Postman lalu gunakan base URL
`{{gateway_url}}`. Koleksi berisi contoh request/response setiap
endpoint dan siap dijalankan terhadap gateway lokal.

### Frontend

Frontend React (folder `FrontEnd/`) memiliki minimal dua halaman/komponen
utama:
- **Inventori Armada** (mengambil data Bus Service).
- **Jalur Operasional & Jadwal** (mengambil data Route & Schedule).
- **Pelacakan Armada** (data Tracking) + formulir login user.

Build & run:
```bash
npm run build --prefix FrontEnd
npm run preview --prefix FrontEnd
```
atau gunakan `npm run dev` saat pengembangan. Pastikan `VITE_API_URL`
menujuk ke API Gateway.

