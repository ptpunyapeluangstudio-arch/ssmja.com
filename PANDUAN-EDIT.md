# Panduan Mengedit Website SSMJA

Website ini adalah **HTML statis**: tanpa database, tanpa WordPress, dan tanpa login admin.
Hampir semua konten diubah lewat file teks di folder **`data/`**.

---

## 1. Peta Folder

```
ssmja-website/
├── index.html, tentang.html, layanan.html, produk.html, checkout.html,
│   iklan.html, artikel.html, kontak.html, kebijakan.html   ← halaman (jarang diedit)
├── data/                      ← ★ EDIT DI SINI ★
│   ├── pengaturan.js          nama, WhatsApp, email, REKENING BANK, teks beranda, profil, FAQ
│   ├── layanan.js             daftar layanan konsultasi
│   ├── produk.js              daftar eBook & harga
│   ├── artikel.js             artikel/blog
│   ├── iklan.js               paket iklan & iklan yang sedang tayang
│   └── testimoni.js           testimoni & portofolio
├── assets/
│   ├── img/                   logo, foto, sampul eBook, banner iklan
│   ├── css/style.css          warna & tampilan (opsional)
│   └── js/app.js              mesin website (JANGAN diedit)
└── kebijakan.html             teks kebijakan (edit langsung di file ini)
```

## 2. Alat yang Disarankan

- **Visual Studio Code** (gratis): buka folder `ssmja-website`. Warnanya membantu melihat salah ketik.
- Untuk mencoba di komputer, cukup klik dua kali `index.html`, atau di VS Code pasang ekstensi **Live Server** lalu klik "Go Live".

## 3. Aturan Emas Mengedit File `data/*.js`

1. Ubah **hanya teks di dalam tanda kutip** `"..."`.
2. **Jangan hapus** koma `,`, kurung `{ }` / `[ ]`, atau titik dua `:`.
3. Jika teks Anda mengandung tanda kutip ganda, tulis `\"` atau pakai kutip tunggal ‘…’.
4. Angka harga ditulis **tanpa titik**: `99000`, bukan `99.000`.
5. Tanggal ditulis `"2027-01-31"` (tahun-bulan-tanggal).
6. Simpan file, lalu refresh browser.

**Contoh benar:**
```js
email: "admin@ssmja.com",
```
**Contoh salah** (koma hilang, website kosong):
```js
email: "admin@ssmja.com"
```

## 4. Wajib Diisi Sebelum Website Online

Teks yang diawali **`[ISI ...]`** tampil dengan **kotak kuning bergaris putus-putus** di website. Semua kotak kuning harus diganti.

| Data | Lokasi |
|---|---|
| Email bisnis | `data/pengaturan.js` → `email` |
| Rekening bank (nama bank, nomor, atas nama) | `data/pengaturan.js` → `rekening` |
| Biografi, prinsip kerja, visi & misi | `data/pengaturan.js` → `tentangTokoh`, `tentangPerusahaan` |
| eBook asli (hapus 3 produk `[CONTOH]`) | `data/produk.js` |
| Durasi & harga paket iklan | `data/iklan.js` → `PAKET_IKLAN` |
| Tanggal & detail kebijakan | `kebijakan.html` |
| Artikel contoh (boleh dipakai, ubah `contoh: false`) | `data/artikel.js` |

## 5. Tugas Sehari-hari

### a. Menambah eBook
Buka `data/produk.js`, salin satu blok `{ ... },` lalu tempel di bawahnya dan ubah isinya:
```js
{
  id: "strategi-omzet-umkm",          // unik, huruf kecil, pakai strip
  tampil: true, contoh: false, unggulan: true,
  judul: "Strategi Naik Omzet UMKM",
  kategori: "UMKM Development",       // harus sama dengan salah satu KATEGORI_PRODUK
  penulis: "Abby Puttra Pratama",
  cover: "assets/img/cover-strategi-omzet.jpg",   // atau "" untuk sampul otomatis
  harga: 149000,
  hargaPromo: 99000,                  // null jika tidak promo
  halaman: 84,
  format: "PDF",
  ringkas: "Satu-dua kalimat untuk kartu katalog.",
  deskripsi: "Penjelasan lengkap di halaman detail.",
  poin: ["Poin 1", "Poin 2", "Poin 3"],
  daftarIsi: ["Bab 1 — Judul", "Bab 2 — Judul"],
  preview: "assets/ebook/preview-strategi-omzet.pdf"   // atau "" untuk minta via WA
},
```
> ⚠️ **File eBook lengkap jangan diunggah ke folder website** karena bisa diunduh siapa saja. Simpan di Google Drive dan kirim tautannya ke pembeli setelah pembayaran diverifikasi. Yang boleh diunggah hanya file **preview** (beberapa halaman).

### b. Menyembunyikan sesuatu tanpa menghapus
Ubah `tampil: true` menjadi `tampil: false`.

### c. Menulis artikel
Salin blok artikel di `data/artikel.js`. Penulisan isi:
```js
isi: [
  "Paragraf biasa.",
  "## Sub-judul",
  "- poin daftar",
  "- poin daftar berikutnya",
  "> Kutipan penting",
  "Teks dengan <b>huruf tebal</b> dan <a href=\"https://...\">tautan</a>."
]
```
Artikel dengan tanggal di masa depan otomatis baru tampil pada tanggal tersebut.
Iklan otomatis disisipkan setelah paragraf ke-3 dan ke-7.

### d. Memasang iklan
1. Unggah banner ke `assets/img/iklan/` (ukuran sesuai slot, lihat halaman Pasang Iklan).
2. Di `data/iklan.js` bagian `IKLAN_TAYANG`, tambahkan:
```js
{ slot: "leaderboard", judul: "Promo Toko ABC", gambar: "assets/img/iklan/abc.jpg",
  url: "https://tokoabc.com", mulai: "2027-01-01", selesai: "2027-01-31" },
```
- `slot`: `leaderboard`, `sidebar`, `artikel`, atau `mitra`.
- Iklan **otomatis berhenti** setelah tanggal `selesai`.
- Beberapa iklan di slot yang sama akan tampil bergantian.
- Untuk **Google AdSense**, isi `adsenseClient` di `pengaturan.js`, lalu pakai `kodeHTML` (contoh ada di file).

### e. Menambah testimoni / portofolio
Isi `data/testimoni.js`. **Gunakan hanya testimoni asli yang sudah diizinkan.** Selama daftar kosong, bagian tersebut otomatis tidak tampil.

### f. Mengganti foto / logo
Timpa file di `assets/img/` dengan nama yang sama (`foto-abby.jpg`, `logo-ssm.jpg`, `logo-banner.jpg`), atau ubah nama file di `pengaturan.js`. Kompres gambar dulu (mis. di squoosh.app) agar website tetap cepat.

### g. Mengubah warna
Buka `assets/css/style.css`, bagian paling atas (`:root`). Contoh: `--gold: #C9A34A;`.

## 6. Alur Pesanan eBook (Transfer Manual)

1. Pembeli memilih eBook lalu checkout (nama, email, WhatsApp).
2. Website membuat **nomor pesanan** (mis. `SSM-261213-4821`) dan **total + kode unik 3 digit** (mis. Rp99.**483**).
3. Pembeli transfer, lalu menekan **Konfirmasi via WhatsApp**. Pesan otomatis berisi nomor pesanan, produk, dan total.
4. **Admin** mencocokkan nominal dengan mutasi rekening. Kode unik membantu mengenali pembayaran.
5. Setelah dana benar-benar masuk, admin mengirim **tautan unduhan eBook** ke WhatsApp/email pembeli.

> Screenshot bukti transfer **bukan** bukti sah. Selalu cek mutasi rekening.
> Website tidak menyimpan pesanan di server. Catatan pesanan ada di chat WhatsApp, jadi sebaiknya buat daftar pesanan di Google Sheets.

Kode unik dapat dimatikan: `pakaiKodeUnik: false` di `pengaturan.js`.

## 7. Statistik (Opsional, Disarankan)

Isi `googleAnalyticsId` (mis. `"G-ABC123XYZ"`) di `pengaturan.js`. Website otomatis melaporkan:
- kunjungan halaman,
- `ad_impression` dan `ad_click` per iklan (untuk laporan ke pengiklan),
- `add_to_cart`, `begin_checkout`, `payment_confirm_click`, `generate_lead` (formulir).

## 8. Online-kan Website

Unggah **seluruh isi folder** `ssmja-website` ke salah satu:
- **Hosting cPanel** (Niagahoster, Rumahweb, dsb.): upload ke `public_html` lewat File Manager.
- **Netlify / Cloudflare Pages / Vercel** (gratis): drag-and-drop folder di dashboard.

Lalu hubungkan domain `ssmja.com` dan pastikan **HTTPS/SSL** aktif.
Setelah online, daftarkan `https://ssmja.com/sitemap.xml` di Google Search Console.

Setiap ada perubahan konten: edit file → upload ulang file yang berubah saja.

## 9. Jika Website Kosong / Muncul Kotak Merah

Kotak merah "Website tidak dapat menampilkan konten" artinya ada salah ketik di file yang disebutkan. Periksa perubahan terakhir:
- koma yang hilang di akhir baris,
- tanda kutip yang tidak ditutup,
- kurung `{ }` atau `[ ]` yang terhapus.

Tip: di VS Code, baris yang salah biasanya diberi garis bergelombang merah.
Selalu **simpan salinan cadangan** folder sebelum mengedit banyak hal.
