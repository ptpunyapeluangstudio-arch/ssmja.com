# Panduan Dashboard Admin SSMJA (untuk Klien)

Semua isi website diubah lewat **Dashboard Admin** tanpa perlu memahami kode.

**Alamat dashboard:** `https://ssmja.com/admin` (atau `https://NAMA-SITUS.netlify.app/admin`)

---

## 1. Masuk ke Dashboard

1. Buka alamat dashboard di browser (Chrome/Edge/Safari).
2. Klik **Login with GitHub**.
3. Masuk dengan akun GitHub Anda. Hanya akun yang sudah diundang developer yang bisa masuk.

## 2. Menu Dashboard

| Menu | Isi |
|---|---|
| ⚙️ **Pengaturan Website** | Identitas, kontak, **rekening bank**, pesan WhatsApp, teks Beranda, halaman Tentang, FAQ, Kebijakan |
| 💼 **Layanan** | Daftar layanan konsultasi |
| 📚 **eBook** | Produk eBook, harga, sampul, preview, kategori |
| 📝 **Artikel** | Blog / artikel |
| 📣 **Iklan** | Iklan yang tayang, paket iklan, info slot |
| ⭐ **Testimoni & Portofolio** | Testimoni klien dan dokumentasi proyek |

## 3. Cara Mengedit (Berlaku untuk Semua Menu)

1. Pilih menu di kiri, lalu klik halaman yang ingin diubah.
2. Daftar (eBook, artikel, iklan) tampil sebagai kotak-kotak. Klik **tanda panah ›** di kiri kotak untuk membukanya.
3. Ubah isinya.
4. Klik tombol biru **Publish** di kiri atas, lalu **Publish now**.
5. Tunggu **sekitar 1–2 menit**, lalu refresh website. Perubahan sudah tampil.

- **Tambah** item baru: tombol **Add ...** di kanan atas daftar. Item baru muncul paling bawah, kecuali artikel dan iklan yang muncul paling atas.
- **Hapus** item: tanda **×** di kanan atas kotak.
- **Urutkan**: geser kotak lewat tanda **═** di tengah atas kotak.
- **Sembunyikan tanpa menghapus**: matikan tombol **Tampilkan**.

> Teks bertanda **[ISI ...]** tampil dengan kotak kuning di website dan wajib diganti sebelum website dipromosikan.

## 4. Tugas Sehari-hari

### Menambah eBook
📚 eBook → Daftar eBook → **Add ebook**, lalu isi:
- **Judul**, **ID halaman** (huruf kecil dan strip, contoh `strategi-omzet-umkm`)
- **Kategori** (pilih dari daftar), **Sampul** (unggah gambar rasio 3:4)
- **Harga normal**, **Harga promo** (angka saja tanpa titik, contoh `99000`; harga promo boleh dikosongkan)
- Deskripsi, poin pembelajaran, daftar isi
- **File preview** (opsional): PDF berisi beberapa halaman contoh

> ⚠️ **Jangan unggah file eBook LENGKAP** ke dashboard, karena siapa pun bisa mengunduhnya. Simpan di Google Drive dan kirim tautannya ke pembeli setelah pembayaran diverifikasi.

### Menulis artikel
📝 Artikel → Daftar Artikel → **Add artikel**. Gunakan tombol di atas kolom isi untuk **tebal**, *miring*, sub-judul, daftar, kutipan, tautan, dan gambar.
- Isi **Tanggal terbit** dengan tanggal di masa depan agar artikel baru tampil pada tanggal tersebut.
- Centang **Artikel bersponsor** untuk artikel berbayar (otomatis diberi label *Sponsored*).

### Memasang iklan
📣 Iklan → **Add iklan yang tayang**:
1. Pilih **Posisi (slot)** lalu unggah **Gambar banner** sesuai ukuran yang tertera.
2. Isi **URL tujuan**, **Mulai tayang**, dan **Selesai tayang**.
3. Publish. Iklan otomatis tampil dan berhenti sesuai tanggal.

Untuk kartu Mitra UMKM, unggah logo dan isi **Deskripsi**. Untuk Google AdSense, tempel kodenya di **Kode HTML / AdSense**.

### Mengganti rekening bank / nomor WhatsApp
⚙️ Pengaturan Website → **Identitas, Kontak & Pembayaran** → buka bagian **Kontak** atau **Pembayaran**.
Nomor WhatsApp ditulis format internasional: `6281233359094` (awali 62, tanpa + atau spasi).

### Testimoni
Isi hanya testimoni **asli**. Testimoni baru tampil setelah **"Sudah ada izin publikasi"** diaktifkan.

## 5. Alur Pesanan eBook (Transfer Manual)

1. Pembeli checkout dan mendapat **nomor pesanan** serta **total + kode unik 3 digit**.
2. Pembeli transfer, lalu menekan **Konfirmasi via WhatsApp**. Pesan berisi nomor pesanan, produk, dan total masuk ke WhatsApp admin.
3. Admin mencocokkan nominal dengan **mutasi rekening**. Screenshot bukti transfer saja tidak cukup.
4. Jika sesuai, admin mengirim **tautan unduhan eBook** ke WhatsApp/email pembeli.

> Pesanan tidak tersimpan di dashboard. Catat pesanan masuk di Google Sheets (no. pesanan, nama, produk, total, status).

## 6. Statistik Iklan & Pengunjung

Isi **Google Analytics ID** di ⚙️ Pengaturan → Integrasi. Laporan tampil di analytics.google.com:
- Kunjungan halaman
- `ad_impression` dan `ad_click` per iklan (untuk laporan ke pengiklan)
- `begin_checkout`, `payment_confirm_click`, `generate_lead`

## 7. Jika Ada Masalah

| Masalah | Solusi |
|---|---|
| Perubahan belum tampil | Tunggu 2 menit lalu tekan Ctrl+F5 / refresh paksa |
| Tidak bisa login | Pastikan undangan GitHub dari developer sudah diterima (cek email) |
| Tombol Publish tidak bisa diklik | Ada kolom wajib yang kosong atau formatnya salah (ditandai merah) |
| Kotak merah di website | Hubungi developer |
| Salah hapus / salah edit | Developer dapat mengembalikan versi sebelumnya karena semua perubahan tercatat di GitHub |
