# Ruang KRS

Prototipe Rekayasa Interaksi untuk membandingkan kelas, memeriksa bentrok, dan menyusun KRS di ponsel. Data kelas, batas 8 SKS, dan hasil pengajuan merupakan simulasi. Implementasi ini mengikuti [PRD Ruang KRS](PRD.md).

## Menjalankan

Ekstrak folder jika masih berbentuk ZIP, lalu buka `index.html` di peramban. Halaman, gaya, dan data kelas tersedia secara lokal tanpa instalasi atau koneksi internet. Simpan semua berkas sumber dalam folder yang sama.

Jika peramban membatasi penyimpanan melalui `file://`, jalankan server lokal dari folder ini. Contoh berikut memakai Python yang sudah terpasang.

```powershell
python -m http.server 8000
```

Buka [Ruang KRS di server lokal](http://localhost:8000). Gunakan alamat yang sama saat membuka kembali supaya draf dan hasil dapat dibaca dari penyimpanan yang sama.

## Skenario demo

1. Buka **Penawaran**, cari `UX301` atau `Rekayasa Interaksi`, lalu bandingkan Kelas A dan B. Buka Kelas A, pilih **Tambah ke draf**, periksa nama kelas, lalu pilih **Ya, tambahkan kelas**. Navigasi menampilkan `3 / 8 SKS`.
2. Buka **Analisis Data Kelas A**. Jadwalnya bentrok dengan Rekayasa Interaksi Kelas A pada Senin **09.00–09.40 WIB**. Gunakan **Lihat pilihan kelas lain**, buka **Analisis Data Kelas B**, lalu konfirmasi penambahannya. Total menjadi `6 / 8 SKS`.
3. Buka **Desain Produk Digital Kelas A**. Jadwalnya bersebelahan dengan Rekayasa Interaksi Kelas A pada Senin **09.40 WIB**. Penambahan diblokir karena total akan menjadi 9 SKS. Untuk menguji bahwa jam bersebelahan bisa dipilih, hapus Analisis Data dari draf dan buka kembali Desain Produk Digital Kelas A.
4. Buka **Etika Profesi Kelas A** untuk melihat kuota penuh. Buka Kelas B untuk melihat kuota tersedia dengan waktu belum tersedia dan dosen belum ditetapkan. Kedua kelas diblokir dengan alasan yang tercantum.
5. Buka alternatif B untuk mata kuliah yang sudah dipilih. Coba batalkan konfirmasi dulu dan periksa bahwa pilihan awal tetap ada. Ulangi, pilih **Ya, ganti kelas**, lalu periksa bahwa draf menampilkan kelas baru dengan total SKS yang sama.
6. Buka **Draf** dan pilih **Konfirmasi simulasi**. Periksa pesan pemrosesan dan daftar final pada **Hasil**. Muat ulang untuk memeriksa hasil yang tersimpan.
7. Dari **Hasil**, pilih **Mulai pengisian baru**. **Draf** kembali kosong, sementara **Hasil** masih berisi pengajuan terakhir sampai simulasi baru berhasil disimpan.

## Penyimpanan dan lingkup

- Penyimpanan lokal hanya berisi kode mata kuliah dan kelas terpilih. Draf dan hasil menggunakan kunci yang terpisah.
- Kegagalan menyimpan draf ditandai di layar. Perubahan draf tetap tersedia selama halaman tersebut terbuka. Kegagalan menyimpan hasil mempertahankan draf dan hasil terakhir.
- Periksa keadaan kosong melalui peramban baru, tab privat, atau dengan menghapus data situs lokal. Coba pencarian dengan kode `UX999` untuk melihat keadaan tanpa hasil.
- Daftar hasil menampilkan jam dan hari untuk setiap kelas. Matriks jadwal mingguan merupakan lingkup tahap berikutnya.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` | Struktur halaman dan navigasi |
| `styles.css` | Tata letak responsif dan gaya komponen |
| `data.js` | Data kelas serta batas SKS simulasi |
| `app.js` | Layar, validasi pilihan, draf, dan hasil |
| [CHANGELOG.md](CHANGELOG.md) | Perubahan implementasi |
