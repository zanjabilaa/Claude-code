# PMO Assistant

Rekap update biweekly untuk tim PMO Specialist per stream (Consumer, Customer, Supply
Chain, dst). Tanpa login — semua orang buka link yang sama untuk input update atau
lihat dashboard.

## Fitur (MVP)

- **Input update** — pilih Stream → Application → Project/Initiative (atau tambah baru
  langsung dari form, tanpa perlu ubah kode), lalu isi 5 kategori: Key Highlight,
  Progress Last 2 Weeks, Plan Next 2 Weeks, Risk/Issue, Unlocking Needed, plus status
  RAG (Green/Amber/Red).
- **Dashboard** — semua initiative dikelompokkan per Stream → Application, tampil update
  terbaru tiap initiative. Bisa difilter by RAG status atau dicari by nama/PIC.
- **Stream fleksibel** — daftar Stream bisa ditambah, diganti nama, diurutkan ulang, atau
  diarsipkan langsung dari dashboard (tombol "Kelola Stream") — tidak hardcode di kode,
  jadi kalau nama/jumlah stream berubah, tidak perlu deploy ulang.
- **Upload Excel tracker** — di panel "Kelola Stream", upload file `.xlsx` tracker (sheet
  "2. All Project 2026") kapan saja untuk sinkronkan Stream/Application/Initiative
  beserta status RAG & Phase-nya, tanpa input manual satu-satu. Aman diulang tiap
  tracker-nya di-update — parsing terjadi di browser, file tidak pernah disimpan di
  server.
- **Timeline (`/timeline`)** — tampilan Gantt bulanan per initiative (Jan-Des), tiap sel
  bulan diklik langsung untuk ganti status (kosong → Dev/UAT → Prep Go Live/Go Live →
  Hypercare → Delay). Ini data yang diisi manual di dalam aplikasi (bukan diturunkan dari
  Excel), karena tracker sumbernya tidak punya kolom tanggal target Go-Live.

**Belum ada di MVP ini (sengaja ditunda):** auto-generate ke deck PowerPoint, dan
notifikasi follow-up untuk risk/action item. Untuk sekarang, isi deck biweekly tetap
manual dengan cara lihat dashboard lalu copy kontennya.

## Stack

- **Next.js (App Router)** — frontend dan API (route handlers) dalam satu project, deploy
  sekali ke Vercel.
- **Postgres (Neon, via Vercel Storage)** — database bersama supaya semua orang lihat data
  yang sama, tersimpan permanen. Diakses lewat `@neondatabase/serverless`.
- Dashboard melakukan polling ke API setiap ~8 detik supaya update dari orang lain muncul
  near-real-time tanpa perlu WebSocket.

## Menjalankan di lokal

1. Install dependencies:

   ```bash
   npm install
   ```

2. Siapkan database Postgres (paling gampang: buat gratis di [neon.com](https://neon.com)
   atau lewat tab Storage di dashboard Vercel). Salin connection string-nya.

3. Salin `.env.local.example` menjadi `.env.local`, lalu isi `DATABASE_URL` dengan
   connection string tadi:

   ```bash
   cp .env.local.example .env.local
   ```

4. (Opsional, sekali saja) Isi Stream/Application/Initiative awal dari data tracker
   Excel, supaya form input dan dashboard tidak kosong:

   ```bash
   npm run seed
   ```

   Sumbernya ada di `scripts/seed-data.json` (hasil ekstrak dari sheet "2. All Project
   2026"). Aman dijalankan berkali-kali — data yang sudah ada tidak akan terduplikasi,
   hanya di-refresh.

5. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000) untuk dashboard, atau
   [http://localhost:3000/input](http://localhost:3000/input) untuk input update. Semua
   tabel (`streams`, `applications`, `initiatives`, `updates`) dibuat otomatis saat
   request API pertama kali jalan.

## Deploy ke Vercel

1. Push project ini ke repository GitHub (sudah dilakukan jika kamu memakai branch ini).
2. Buka [vercel.com/new](https://vercel.com/new) dan import repository-nya.
3. Sebelum deploy pertama (atau setelahnya, di tab **Storage** pada project Vercel),
   tambahkan database:
   - Klik **Storage** → **Create Database** → pilih **Postgres (Neon)**.
   - Ikuti langkah setup, lalu hubungkan (**Connect**) database itu ke project-mu.
   - Vercel otomatis menambahkan environment variable koneksi database (mis.
     `DATABASE_URL`) ke project.
4. Klik **Deploy**.
5. (Opsional, sekali saja) Isi data awal Stream/Application/Initiative ke database
   production: salin `DATABASE_URL` dari **Settings → Environment Variables** di Vercel
   ke `.env.local` lokal, lalu jalankan `npm run seed` dari komputermu. Atau lewati kalau
   mau mulai kosong dan diisi manual lewat form.
6. Setelah selesai, bagikan URL yang diberikan Vercel (misalnya
   `https://nama-project.vercel.app`) ke tim PMO. Semua orang bisa langsung buka dan
   pakai — tidak perlu install atau login apa pun.

Kalau nama environment variable dari integrasi Vercel-mu berbeda (misalnya
`POSTGRES_URL` alih-alih `DATABASE_URL`), aplikasi ini sudah otomatis mencoba
keduanya — tidak perlu ubah kode, cukup pastikan salah satunya ada di **Settings →
Environment Variables**.

## Model data

```
streams        (id, name, sort_order, archived)
applications   (id, stream_id, name)
initiatives    (id, application_id, name, pic, current_rag, current_phase, archived)
updates        (id, initiative_id, period_label, rag,
                 key_highlight, progress_last_2wk, plan_next_2wk,
                 risk_issue, unlocking_needed, created_at)
```

Setiap `initiative` bisa punya banyak `updates` (satu per periode biweekly) — dashboard
menampilkan yang terbaru per initiative, histori tetap tersimpan di database.
`initiatives.current_rag`/`current_phase` itu status dari tracker Excel (di-refresh tiap
upload), berbeda dari `updates.rag` yang melekat ke satu laporan naratif biweekly —
keduanya ditampilkan terpisah di dashboard.
