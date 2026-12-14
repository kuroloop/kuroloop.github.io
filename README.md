# Kuro Loop · website portofolio

Website statis (HTML, CSS, JS) Kuro Loop. Dua bahasa (ID/EN). Semua angka dan nama di demo adalah data dummy.

## Isi folder
- `index.html`: halaman utama, logo di tab (favicon) dan layar pembuka logo Kuro.
- `assets/style.css`: tampilan.
- `assets/data.js`: semua teks dua bahasa, daftar video, dan **harga paket**.
- `assets/core.js`: alat bantu (bahasa, format angka).
- `assets/systems.js`: daftar 6 project dan penjelasan tiap menunya (`what`, `how`, `who`, dan `go` = menu yang diklik di aplikasi).
- `demo/<app>/`: aplikasi asli tiap project dengan server tiruan dan data dummy. Dibuka di dalam website lewat iframe dengan `?auto=1` (masuk otomatis, lihat `demo/autologin.js`).
- `assets/app.js`: beranda, tur sistem, video, harga, router.
- `assets/video/`: video animasi (mp4 + gambar sampul).
- `assets/img/`: logo dan ikon.

## Mengubah harga
Buka `assets/data.js`, cari `prices:`. Tiap paket: `p` harga (angka), `d` hari kerja, `r` jumlah revisi, `pop:1` untuk label "Paling sering dipilih".

## Menambah video
Taruh file `.mp4` (sebaiknya 540×960, di bawah 10 MB) dan `.jpg` sampul di `assets/video/`, lalu tambahkan satu baris di `videos:` pada `assets/data.js`.

## Online gratis dengan GitHub Pages
1. Buat repository **public** bernama `<username>.github.io`.
2. Upload semua isi folder ini (termasuk `.nojekyll`).
3. Settings → Pages → Source: branch `main`, folder `/ (root)`.
4. Tunggu 1–2 menit, lalu buka `https://<username>.github.io`.
