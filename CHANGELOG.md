# Changelog Ruang KRS

## 19 Desember 2026 · Perbaikan teks antarmuka

- Memperbaiki karakter pemisah pada judul tab dan catatan simulasi di bagian bawah halaman. Katalog, aturan pemilihan kelas, dan penyimpanan KRS tetap sama.

## 18 Desember 2026 · Katalog PHP dan SQLite

- Menambahkan halaman PHP yang membaca tabel mata kuliah dan kelas dari SQLite. Ekspor SQL menggunakan sumber data yang sama dengan demo GitHub Pages.
- Menyertakan petunjuk instalasi dan pemeriksaan jumlah mata kuliah serta kelas.
- Memeriksa pemilihan, penolakan bentrok, penggantian F ke B dan pemuatan ulang hasil 6 SKS melalui server PHP lokal. Navigasi versi ini masih menunjukkan beban draf saat melihat hasil.

## 30 November 2026 · Presentasi progres Worksheet 12

- Menampilkan seluruh PRD versi 1.1 di README beserta tautan demo, source code, dan changelog.
- Mengaktifkan deployment GitHub Pages dari cabang `main` untuk aplikasi di folder `ruang-krs/`.
- Memeriksa demo publik di Chrome pada lebar 360 px. Filter semester dan nilai, penguncian kelas bernilai A, pengembalian fokus dari silabus, dan penyimpanan hasil hingga muat ulang lulus.


## 30 November 2026 · Portal semester 7

- Memindahkan titik masuk ke `ruang-krs/index.html` dan menghapus empat berkas aplikasi lama dari akar repositori.
- Menyalin portal dengan 26 mata kuliah, kelas A–I, batas 24 SKS, pemeriksaan bentrok, dan penguncian pengambilan ulang untuk nilai A.
- Menyesuaikan penyimpanan agar varian PRD memiliki draf dan hasil tersendiri serta dapat membaca pilihan lama pada origin yang sama.

### Dokumentasi

- Memperjelas README proyek, panduan menjalankan prototipe, dan urutan demonstrasi untuk peninjauan Worksheet 12.
- Menata PRD mengikuti urutan template dosen, dengan persona, sasaran produk, kebutuhan, aturan KRS, skenario pengguna, dan kriteria penerimaan yang disesuaikan untuk Ruang KRS.

## 1.0.0

### Alur pemilihan kelas

- Menyediakan lima layar dengan navigasi berbasis hash agar alamat setiap layar dapat dibuka langsung.
- Menambahkan katalog dengan pencarian berdasarkan nama atau kode serta perbandingan dua alternatif kelas yang mencakup waktu WIB, kuota, dan dosen.
- Memeriksa bentrok berdasarkan rentang waktu, menunjukkan kelas yang beririsan, dan menjelaskan jadwal yang hanya bersebelahan.
- Memblokir pilihan yang bentrok, penuh, belum memiliki waktu, atau akan melampaui batas simulasi 8 SKS. Penambahan dan penggantian kelas memerlukan konfirmasi.
- Menyediakan tinjauan draf dengan tindakan hapus kelas dan total SKS yang diperbarui setelah setiap perubahan.

### Penyimpanan dan aksesibilitas

- Menyimpan hasil secara lokal, menampilkan status pemrosesan dan kegagalan, serta mempertahankan hasil terakhir saat pengguna membuka draf baru.
- Menyediakan tata letak mulai dari lebar 360 px, fokus keyboard, status tertulis, dan tombol utama dengan tinggi minimum 44 piksel CSS.

### Dokumentasi

- Mendokumentasikan cara menjalankan prototipe dan skenario demo.
