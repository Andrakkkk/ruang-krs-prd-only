# Katalog kelas PHP dan SQLite

[Halaman PHP](../ruang-krs/index.php) membaca [struktur dan isi database](katalog.sql) melalui PDO SQLite. Tabel `courses` menyimpan 26 mata kuliah, SKS, nilai terdahulu, dan silabus. Tabel `sections` menyimpan 234 kelas beserta waktu, dosen, dan jumlah kursi. Kode mata kuliah menghubungkan kedua tabel. Setiap permintaan membentuk database SQLite dalam memori dari berkas SQL sehingga tidak memerlukan akun atau direktori yang bisa ditulis server.

## Menjalankan aplikasi

Gunakan PHP 8 dengan ekstensi `pdo_sqlite`. Dari akar repositori, jalankan

```sh
php -S 127.0.0.1:8080 -t ruang-krs
```

Buka [index.php](http://127.0.0.1:8080/index.php). Pada Windows, jika modul sudah tersedia tetapi belum aktif, gunakan `php -d extension=pdo_sqlite -S 127.0.0.1:8080 -t ruang-krs`. Periksa dengan `php -m`.

Mode PHP menyisipkan katalog hasil kueri ke halaman yang sama dengan demo statis. Kedua mode memakai aturan jadwal dan antarmuka yang sama. Draf dan hasil hanya disimpan di peramban. Database ini tidak menyimpan data mahasiswa, jawaban kuesioner, atau kredensial.

## Menjaga konsistensi katalog

Setelah mengubah [data kelas](../ruang-krs/src/data/courses.js), buat ulang SQL dari akar repositori. Skrip memerlukan Node.js dan tidak mengubah draf peramban.

```sh
node database/export.cjs
php -l ruang-krs/index.php
```

Periksa jumlah mata kuliah dan kelas dengan kueri berikut pada database yang sudah diimpor.

```sql
SELECT COUNT(*) FROM courses;
SELECT COUNT(*) FROM sections;
SELECT course_code, COUNT(*) FROM sections
GROUP BY course_code HAVING COUNT(*) <> 9;
```

Dua kueri pertama menghasilkan 26 dan 234. Kueri terakhir seharusnya tidak mengembalikan baris.
