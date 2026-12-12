# Template-web-Portofolio-by-rakha
# Template Web Portofolio by Rakha

Template website portofolio desain grafis interaktif bergaya **Liquid Glass**. Dibangun dengan HTML, CSS, dan JavaScript murni tanpa build-step, jadi bisa langsung di-deploy ke **GitHub Pages**.

**Demo:** https://rakhajovian-dev.github.io/Template-web-Portofolio-by-rakha/

> Jika nama pengguna atau nama repositorimu berbeda, sesuaikan tautan demo di atas.

## Fitur

- Tampilan Liquid Glass (semi-transparan, blur, tepi pantulan cahaya) dengan palet Midnight Navy dan Electric Azure.
- Navbar kapsul melayang dengan indikator yang bergeser dan maskot chibi yang melompat atau melambai. Di HP, navbar menjadi dock di bagian bawah layar.
- Hero layar penuh dengan efek parallax dan partikel cahaya. Siluet pegunungan SVG dipakai otomatis jika `hero-bg.jpg` belum ada.
- Foto profil 2 lapis: gerakkan kursor atau jari untuk mengintip foto kedua.
- Riwayat Education dan Experience dengan garis waktu.
- Folder 3D interaktif yang membuka tab portofolio yang sesuai.
- Portofolio dengan tab **Projects**, **Certificates**, dan **Awards**. Sertifikat dan penghargaan memakai kartu landscape agar tampil utuh.
- Modal detail karya dan modal pratinjau CV langsung (PDF) dengan tombol layar penuh dan unduh.
- Galeri foto miring (carousel geser di HP).
- Form kontak ke WhatsApp atau Email, plus guestbook dengan foto profil opsional yang disimpan di `localStorage`.
- Efek suara sintetis lewat Web Audio API (tanpa file MP3).
- Responsif dengan layout mobile terpisah, mendukung `prefers-reduced-motion`.

## Struktur Folder

```
.
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── assets/
    ├── hero-bg.jpg
    ├── profile-layer-1.jpg
    ├── profile-layer-2.jpg
    ├── project-1.jpg … project-6.jpg
    ├── cert-1.jpg … cert-4.jpg
    ├── award-1.jpg … award-2.jpg
    ├── gallery-1.jpg … gallery-5.jpg
    ├── avatar-default.png
    └── cv-rakha.pdf
```

## Cara Memakai

1. **Fork** atau **Use this template**, lalu clone repositori.
2. Unggah aset ke folder `assets/` dengan nama file seperti di atas.
3. Edit isi `index.html`:
   - Teks bio, riwayat pendidikan dan pengalaman, serta tautan sosial media.
   - Data tiap kartu portofolio lewat atribut `data-*` pada `<article class="work-card">`.
4. Buka `index.html` di browser untuk mencoba secara lokal.

### Ukuran aset yang disarankan

| Aset | Rasio | Keterangan |
| --- | --- | --- |
| Poster proyek | 3:4 | Tampil dipotong mengikuti bingkai |
| Sertifikat dan penghargaan | 16:10 | Tampil utuh, tidak dipotong |
| Foto profil (2 lapis) | 4:5 | Kedua lapisan sebaiknya berukuran sama |
| Galeri | 4:5 | Kartu polaroid |

### Mengubah data kartu portofolio

Setiap kartu memakai atribut berikut:

```html
<article class="work-card glass"
  data-category="projects"        <!-- projects | certificates | awards -->
  data-title="Judul Karya"
  data-year="2025"
  data-type="Poster"
  data-tags="CorelDRAW, Photoshop"
  data-desc="Deskripsi konsep karya."
  data-img="assets/project-1.jpg">
```

Kartu `certificates` dan `awards` wajib punya class tambahan `is-landscape`.

### Mengganti file CV

Letakkan file di `assets/cv-rakha.pdf`. Untuk memakai nama atau format lain (misalnya gambar), ubah atribut `data-src` pada elemen `#cv-viewer` di `index.html`. Tombol Buka Layar Penuh dan Unduh CV akan mengikuti file yang sama.

### Konfigurasi di `js/main.js`

Bagian `CONFIG` di bagian atas file:

| Opsi | Fungsi |
| --- | --- |
| `WA_PHONE` | Nomor WhatsApp format internasional tanpa `+` (contoh `6281234567890`). Jika diisi, pesan form langsung terisi di chat. Jika kosong, pesan disalin ke clipboard lalu tautan WhatsApp dibuka. |
| `EMAIL` | Alamat email tujuan form kontak. |
| `MAX_COMMENTS` | Batas jumlah komentar guestbook yang disimpan. |
| `AVATAR_SIZE` | Ukuran avatar hasil resize (px). |

## Deploy ke GitHub Pages

1. Buka repositori di GitHub, lalu **Settings → Pages**.
2. Pada **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu beberapa menit. Situs akan tersedia di `https://<username>.github.io/<nama-repositori>/`.

## Catatan

- Komentar guestbook disimpan di `localStorage`, jadi hanya terlihat di browser pengunjung yang menulisnya. Untuk komentar yang terlihat semua orang, dibutuhkan layanan backend.
- Pratinjau PDF di dalam halaman tidak selalu tampil di browser HP. Karena itu tersedia tombol **Buka Layar Penuh** dan **Unduh CV**.
- Font dimuat dari Google Fonts (Sora dan Plus Jakarta Sans). Jika offline, font sistem dipakai sebagai cadangan.

## Teknologi

HTML5 semantik · CSS3 (variabel CSS, Grid, Flexbox, `backdrop-filter`, `clip-path`, transform 3D) · JavaScript ES6+ · Web Audio API · `localStorage`

## Kredit

Dibuat oleh **Nabil Rakha Haidar**.

- Instagram: [@_rrakhhaaa](https://www.instagram.com/_rrakhhaaa?fqnt=bGpybnNueWxnZGds)
- TikTok: [@rakhaaa.29](https://www.tiktok.com/@rakhaaa.29)
- Email: nabilrakha17@gmail.com

Silakan dipakai sebagai template. Mohon ganti seluruh konten pribadi (nama, foto, CV, dan tautan) dengan milikmu sendiri.
