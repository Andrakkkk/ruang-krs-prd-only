# Ruang KRS — Versi PRD

Proyek Worksheet 12 Rekayasa Interaksi ini memuat aplikasi simulasi pemilihan kelas untuk mahasiswa semester 7. Implementasi portal disalin dari versi PRD + Skill pada commit [abc3cfe](https://github.com/Andrakkkk/ruang-krs-prd-plus-skill/commit/abc3cfec9b599bf892f7284013ebe4520f9f38fe). Dokumen acuan repositori ini adalah [PRD](PRD.md). Riwayat perubahan tersedia di [changelog](CHANGELOG.md).

## Menjalankan aplikasi

Setelah mengunduh atau mengkloning repositori, buka [ruang-krs/index.html](ruang-krs/index.html) di browser. Aplikasi dapat digunakan secara luring. Seluruh HTML, CSS, dan JavaScript berada di [folder aplikasi](ruang-krs/).

Untuk menjalankannya melalui server lokal, jalankan perintah berikut dari direktori repositori, lalu buka [Ruang KRS](http://localhost:8000/ruang-krs/).

```sh
python -m http.server 8000
```

## Skenario demo

1. Filter katalog ke semester 1. Dasar Pemrograman sudah bernilai A sehingga semua kelasnya terkunci. Kalkulus bernilai B dan dapat diulang selama jadwal, kuota, dan beban studi memungkinkan.
2. Pilih Rekayasa Interaksi A. Analisis Data A akan menampilkan bentrok pada Senin pukul 09.00–09.40 WIB. Pilih Analisis Data B untuk melanjutkan.
3. Tinjau draf dan simpan hasil. Batas simulasi adalah 24 SKS. Katalog memuat 26 mata kuliah semester 1, 3, 5, dan 7, masing-masing dengan kelas A–I.

Draf dan hasil tersimpan secara lokal. Pada server dan profil browser yang sama, aplikasi membaca pilihan dari versi PRD sebelumnya. Saat membuka berkas langsung, akses ke penyimpanan mengikuti ketentuan browser untuk alamat berkas tersebut.
