# Papan Tugas Tim

Papan tugas sederhana untuk tim kecil (5-10 orang) yang biasa koordinasi lewat WhatsApp. Tanpa login — semua orang buka link yang sama dan lihat/ubah tugas secara langsung.

## Fitur

- Tambah tugas: nama tugas + nama penanggung jawab (ketik bebas, tanpa akun).
- Ubah status dengan sekali klik/tap: `Belum Mulai` → `Dikerjakan` → `Selesai`.
- Semua tugas tampil dalam satu layar, dikelompokkan per penanggung jawab. Tugas "Selesai" disembunyikan secara default, bisa ditampilkan lewat toggle.

## Stack

- **Next.js (App Router)** — frontend dan API (route handlers) dalam satu project, deploy sekali ke Vercel.
- **Postgres (Neon, via Vercel Storage)** — database bersama supaya semua orang lihat data yang sama, tersimpan permanen. Diakses lewat `@neondatabase/serverless`.
- Halaman melakukan polling ke API setiap ~4 detik supaya perubahan orang lain muncul near-real-time tanpa perlu WebSocket.

## Menjalankan di lokal

1. Install dependencies:

   ```bash
   npm install
   ```

2. Siapkan database Postgres (paling gampang: buat gratis di [neon.com](https://neon.com) atau lewat tab Storage di dashboard Vercel). Salin connection string-nya.

3. Salin `.env.local.example` menjadi `.env.local`, lalu isi `DATABASE_URL` dengan connection string tadi:

   ```bash
   cp .env.local.example .env.local
   ```

4. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000). Tabel `tasks` dibuat otomatis saat request API pertama kali jalan.

## Deploy ke Vercel

1. Push project ini ke repository GitHub (sudah dilakukan jika kamu memakai branch ini).
2. Buka [vercel.com/new](https://vercel.com/new) dan import repository-nya.
3. Sebelum deploy pertama (atau setelahnya, di tab **Storage** pada project Vercel), tambahkan database:
   - Klik **Storage** → **Create Database** → pilih **Postgres (Neon)**.
   - Ikuti langkah setup, lalu hubungkan (**Connect**) database itu ke project-mu.
   - Vercel otomatis menambahkan environment variable koneksi database (mis. `DATABASE_URL`) ke project.
4. Klik **Deploy**.
5. Setelah selesai, bagikan URL yang diberikan Vercel (misalnya `https://nama-project.vercel.app`) ke grup WhatsApp tim. Semua orang bisa langsung buka dan pakai — tidak perlu install atau login apa pun.

Kalau nama environment variable dari integrasi Vercel-mu berbeda (misalnya `POSTGRES_URL` alih-alih `DATABASE_URL`), aplikasi ini sudah otomatis mencoba keduanya — tidak perlu ubah kode, cukup pastikan salah satunya ada di **Settings → Environment Variables**.
