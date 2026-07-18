# Bounty AI

Chat AI bertema biru-ungu gelap dengan partikel animasi, sidebar riwayat chat, dan dukungan upload gambar/file. Backend pakai OpenRouter, siap deploy ke Vercel.

Dibuat oleh: **YaszDev**

## Fitur

- Chat AI dengan model gratis (router otomatis OpenRouter)
- Sidebar riwayat chat (disimpan di browser/localStorage, per-device)
- Upload gambar → AI bisa melihat dan menjelaskan isinya (vision)
- Upload file teks (.txt, .md, .csv, .json) → isinya dibaca dan dipakai AI untuk menjawab
- AI otomatis menawarkan tombol "Download" kalau balasannya panjang (artikel/dokumen)
- Drag & drop file langsung ke kotak chat

---

## Isi folder

```
bounty-ai/
├── api/
│   ├── chat.js      → serverless function untuk chat (terhubung ke OpenRouter)
│   └── deploy.js     → serverless function untuk fitur "Deploy Tool"
├── public/
│   ├── index.html    → halaman chat utama
│   └── deploy.html    → halaman upload-zip-untuk-deploy
├── vercel.json
├── package.json
├── .env.example
└── .gitignore
```

## 1. Cara deploy ke Vercel (PALING MUDAH)

1. Pastikan kamu sudah punya akun di [vercel.com](https://vercel.com) (bisa daftar pakai GitHub/Google, gratis).
2. Zip seluruh isi folder **bounty-ai** ini (bukan foldernya, tapi isinya — pastikan `api/`, `public/`, `vercel.json` ada langsung saat dibuka zip-nya).
3. Buka [vercel.com/new](https://vercel.com/new).
4. Pilih opsi upload/drag file (Vercel mendukung drag & drop folder project langsung, atau lewat CLI `vercel deploy`).
5. Tunggu sampai proses build selesai.

### Cara alternatif (lebih stabil): pakai Vercel CLI dari HP/laptop dengan Termux atau terminal
```bash
npm i -g vercel
cd bounty-ai
vercel
```
Ikuti instruksi di terminal (login, pilih nama project, dsb).

## 2. WAJIB: Pasang API Key OpenRouter

Tanpa langkah ini, fitur chat tidak akan berfungsi (akan muncul error).

1. Daftar gratis di [openrouter.ai](https://openrouter.ai)
2. Buka [openrouter.ai/keys](https://openrouter.ai/keys), klik "Create Key"
3. Copy key yang muncul (formatnya `sk-or-v1-...`)
4. Di dashboard project Vercel kamu → **Settings → Environment Variables**
5. Tambahkan:
   - Key: `OPENROUTER_API_KEY`
   - Value: (paste key kamu)
   - Environment: pilih semua (Production, Preview, Development)
6. Klik Save
7. Buka tab **Deployments**, klik deployment terbaru → klik tombol **Redeploy** (supaya env variable baru terbaca)

Setelah itu, web chat kamu sudah bisa dipakai di domain `https://nama-project-kamu.vercel.app`.

### (Opsional) Ganti model AI
Default pakai `meta-llama/llama-3.1-8b-instruct:free` (gratis). Kalau mau ganti model lain (misal lebih pintar tapi berbayar tipis), tambahkan environment variable lagi:
- Key: `MODEL_NAME`
- Value: nama model dari [openrouter.ai/models](https://openrouter.ai/models), contoh `openai/gpt-4o-mini`

## 3. Fitur Deploy Tool (`/deploy`)

Halaman di `https://domain-kamu.vercel.app/deploy` memungkinkan siapa pun:
1. Upload file `.zip` source code website mereka
2. Masukkan **Vercel Token milik mereka sendiri** (bukan token kamu)
3. Klik Deploy — sistem otomatis membuat deployment baru di akun Vercel mereka lewat Vercel REST API

Catatan penting:
- Token user **tidak disimpan** di server manapun, hanya dipakai sekali untuk request itu lalu hilang.
- User wajib punya akun Vercel & token sendiri dari [vercel.com/account/tokens](https://vercel.com/account/tokens) — ini standar keamanan, tidak bisa dilewati, karena deploy ke akun seseorang butuh izin dari akun itu sendiri.
- Zip yang diupload harus berisi file langsung di root (index.html dkk), bukan di dalam subfolder.

## 4. Testing di lokal sebelum deploy (opsional)

```bash
npm i -g vercel
cd bounty-ai
cp .env.example .env.local
# edit .env.local, isi OPENROUTER_API_KEY
vercel dev
```
Buka `http://localhost:3000`

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Chat error "OPENROUTER_API_KEY belum diatur" | Cek langkah 2 di atas, pastikan sudah redeploy setelah tambah env var |
| Chat lambat / timeout | Model gratis kadang sibuk, coba ganti `MODEL_NAME` ke model lain |
| Deploy tool gagal "Vercel Token wajib diisi" | Pastikan sudah generate token dari vercel.com/account/tokens |
| Deploy tool error 403 | Token expired atau scope-nya kurang, buat token baru dengan scope "Full Account" |
| Gambar gagal dianalisa AI | Router gratis kadang memilih model yang tidak support vision; coba lagi beberapa saat atau pastikan ukuran gambar < 5MB |
| Riwayat chat hilang | Riwayat tersimpan di browser (localStorage) — akan hilang jika clear browser data atau ganti device/browser |
