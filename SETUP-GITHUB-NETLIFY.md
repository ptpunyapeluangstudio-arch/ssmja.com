# Setup: GitHub + Netlify + Dashboard Admin (untuk Developer)

Arsitektur:

```
Klien edit di /admin (Decap CMS)
        │  login GitHub (OAuth lewat Netlify)
        ▼
GitHub repo ── commit otomatis ke branch main
        │
        ▼
Netlify ── deploy otomatis (±1 menit) ── https://NAMA.netlify.app / ssmja.com
```

Tidak ada server, database, atau proses build. Konten tersimpan di `content/*.json`.

Waktu setup sekitar 20–30 menit.

---

## Langkah 1 — Upload ke GitHub

1. Buat repository baru di https://github.com/new, misalnya `ssmja-website` (boleh **Private**). Jangan centang "Add README".
2. Dari folder proyek:

```bash
git remote add origin https://github.com/USERNAME/ssmja-website.git
```

```bash
git push -u origin main
```

Cara tanpa terminal: di halaman repo baru, klik **"uploading an existing file"**, lalu seret seluruh isi folder.

## Langkah 2 — Atur nama repo di dashboard

Edit `admin/config.yml` baris berikut:

```yaml
backend:
  name: github
  repo: USERNAME/ssmja-website     # ← sesuaikan
  branch: main
```

Commit & push perubahan ini.

## Langkah 3 — Hubungkan ke Netlify

1. Masuk https://app.netlify.com → **Add new site** → **Import an existing project** → **GitHub**.
2. Pilih repo `ssmja-website`.
3. Build settings: **Build command** kosong, **Publish directory** `.` (sudah diatur di `netlify.toml`).
4. Klik **Deploy**. Situs online di `https://NAMA-ACAK.netlify.app`. Nama bisa diganti di *Site configuration → Change site name*, misalnya `ssmja.netlify.app`.

Setiap push ke `main`, termasuk simpanan dari dashboard, akan otomatis di-deploy ulang.

## Langkah 4 — Aktifkan login dashboard (GitHub OAuth)

**a. Buat OAuth App di GitHub**
GitHub → *Settings → Developer settings → OAuth Apps → New OAuth App*:

| Kolom | Isi |
|---|---|
| Application name | `SSMJA Admin` |
| Homepage URL | `https://ssmja.netlify.app` |
| Authorization callback URL | `https://api.netlify.com/auth/done` |

Klik **Register**, salin **Client ID**, lalu klik **Generate a new client secret** dan salin secret-nya.

**b. Pasang di Netlify**
Netlify → situs → *Site configuration → Access & security → OAuth → Install provider* → pilih **GitHub** → tempel Client ID & Secret → **Install**.

**c. Uji**
Buka `https://ssmja.netlify.app/admin`, klik **Login with GitHub**, lalu izinkan.

> Lokasi menu Netlify dapat berubah. Jika tidak ketemu, cari "OAuth" di dokumentasi Netlify.

## Langkah 5 — Beri akses ke klien

1. Klien membuat akun GitHub gratis (https://github.com/signup).
2. Di repo: *Settings → Collaborators → Add people* → masukkan username klien (akses **Write**).
3. Klien menerima undangan dari email, lalu login di `/admin`.

Berikan file `PANDUAN-EDIT.md` kepada klien.

## Langkah 6 — Domain ssmja.com

1. Netlify → *Domain management → Add a domain* → `ssmja.com`, lalu ikuti instruksi DNS (Netlify DNS atau record A/CNAME di registrar).
2. HTTPS aktif otomatis (Let's Encrypt).
3. Jika domain berbeda dari `ssmja.com`, ubah `site_url` & `display_url` di `admin/config.yml`, serta URL di `sitemap.xml` dan `robots.txt`.
4. Ubah Homepage URL OAuth App di GitHub ke domain baru. Callback URL tetap `https://api.netlify.com/auth/done`.
5. Daftarkan `https://ssmja.com/sitemap.xml` di Google Search Console.

---

## Mencoba dashboard di komputer sendiri (opsional)

```bash
npx decap-server
```

Jalankan perintah di atas dari folder proyek, lalu di terminal lain:

```bash
npx serve .
```

Buka `http://localhost:3000/admin` dan klik **Login**. Perubahan langsung tersimpan ke file lokal tanpa GitHub (`local_backend: true` di config).

Catatan: website membaca `content/*.json` lewat `fetch`, jadi **tidak bisa dibuka dengan klik dua kali file HTML**. Gunakan server lokal (Live Server di VS Code, `npx serve`, atau `python3 -m http.server`).

## Struktur Proyek

```
ssmja-website/
├── admin/                 Dashboard (Decap CMS)
│   ├── index.html
│   └── config.yml         ← definisi formulir dashboard
├── content/               ← SEMUA konten (diubah lewat dashboard)
│   ├── situs.json         identitas, kontak, rekening, pesan WA, integrasi
│   ├── beranda.json, tentang.json, faq.json, kebijakan.json
│   ├── layanan.json, produk.json, artikel.json
│   ├── iklan.json, testimoni.json
├── assets/
│   ├── css/style.css      tampilan (warna di :root)
│   ├── js/app.js          mesin render (markdown, keranjang, checkout, iklan)
│   ├── img/               logo, foto, uploads/ (unggahan dashboard)
│   └── ebook/             file preview PDF
├── *.html                 kerangka halaman
├── netlify.toml, robots.txt, sitemap.xml
```

## Catatan Teknis

- **Pengamanan:** `/admin` hanya bisa menyimpan perubahan jika pengguna login GitHub dan punya akses tulis ke repo. Halaman `/admin` sendiri bisa dibuka siapa saja, tapi tidak bisa mengubah apa pun tanpa login.
- **Riwayat:** setiap simpanan menjadi commit `Admin: perbarui ...`. Untuk rollback, gunakan revert di GitHub atau *Deploys → Publish deploy* lama di Netlify.
- **Batas gratis Netlify:** kuota build & bandwidth paket gratis cukup untuk situs profil/toko kecil. Cek dashboard Netlify secara berkala.
- **Alternatif login tanpa akun GitHub:** Decap CMS punya opsi lain (mis. Git Gateway, atau fitur login baru di rilis terbaru). Statusnya sering berubah, jadi periksa dokumentasi Decap/Netlify terkini sebelum memakainya.
