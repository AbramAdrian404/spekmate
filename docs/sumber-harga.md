# Sumber harga

Boleh tidaknya harga di tiap toko diambil **secara otomatis** oleh program. Diperiksa 25 Desember 2026.
Membuka halaman produk sendiri di browser lalu mencatat harganya bukan pengambilan otomatis, jadi jalur CSV di bawah
bisa dipakai untuk semua toko.

**Hasilnya: belum ada toko yang jelas mengizinkan, jadi belum ada pengambilan otomatis di proyek ini.**
Tokopedia dan Plaza IT, sumber 204 dari 301 harga, termasuk yang jelas melarangnya.

| Situs | Harga | Status | Dasarnya |
|---|---:|---|---|
| tokopedia.com | 149 | **Tidak boleh** | [Syarat](https://www.tokopedia.com/terms?lang=en) bagian B nomor 13 melarang robot, crawler, dan scraping |
| plazait.co.id | 55 | **Tidak boleh** | [Syarat](https://plazait.co.id/syarat-dan-ketentuan) melarang scraping tanpa izin |
| hp.com | 4 | **Tidak boleh** | [Kebijakan penggunaan](https://www.hp.com/us-en/acceptable-use-policy.html) melarang bot dan alat pengumpul data bervolume tinggi tanpa izin tertulis; [syarat HP Indonesia](https://www.hp.com/id-id/terms-of-use.html) mewajibkan kebijakan itu diikuti |
| rog.asus.com | 1 | **Tidak boleh** | [Syarat](https://rog.asus.com/terms-of-notice/official-site/) nomor 1.8.4 melarang robot dan alat pengumpul data |
| store.acer.com | 3 | Belum jelas | [Syarat](https://store.acer.com/en-id/terms-conditions) tidak menyebut robot, tetapi juga tidak mengizinkan. robots.txt belum terbaca |
| axiooworld.com | 5 | Belum jelas | Hanya [kebijakan cookie](https://axiooworld.com/policy/cookie-policy) yang ditemukan |
| blibli.com | 2 | Belum jelas | Syarat platformnya tidak ditemukan lewat pencarian |
| erablue.id | 9 | Belum jelas | Hanya halaman aturan pengembalian uang yang ditemukan |
| advandigital.com | 4 | Belum jelas | Syarat penggunaan tidak ditemukan |
| digimap.co.id | 2 | **Tidak boleh** | [Syarat](https://www.digimap.co.id/policies/terms-of-service) melarang robot dan pengikisan data |
| rimaslaptop.com | 1 | Belum jelas | Syarat penggunaan tidak ditemukan |
| id.store.asus.com | 1 | Belum jelas | Belum diperiksa terpisah dari syarat ASUS ROG |
| poinxtra.cimbniaga.co.id | 3 | Belum jelas | Belum diperiksa |
| ekatalog.its.ac.id | 2 | Belum jelas | Belum diperiksa |
| sinarmulia.com | 42 | Belum jelas | `robots.txt` membolehkan asisten AI, dan [syaratnya](https://www.sinarmulia.com/p/terms-conditions) tidak membahas pengambilan harga otomatis |
| megacom.id | 16 | Belum jelas | `robots.txt` membolehkan halaman produk, dan [syaratnya](https://megacom.id/syarat-ketentuan/) tidak membahas robot |
| ibox.co.id | 2 | Belum jelas | `robots.txt` membolehkan halaman produk, tetapi syarat penggunaannya tidak ditemukan |

Aturannya: **belum jelas dianggap tidak boleh.**

Selain Sinarmulia, Megacom, iBox, dan Digimap, `robots.txt` situs di tabel ini belum terbaca, karena alat yang dipakai memeriksa tidak bisa membukanya. Untuk lima
situs yang melarang, ini tidak mengubah hasil. Untuk yang lain, `robots.txt` dan syaratnya perlu dibaca dulu sebelum
statusnya boleh diganti menjadi "boleh".

## Toko yang diperiksa untuk foto dan spesifikasi

Diperiksa 26 Desember 2026. Yang dipakai hanya halaman model yang dicari, dan sumbernya ditulis di `photos.json`. Ini
bukan izin untuk mengambil harga secara rutin.

| Situs | Dipakai | Dasarnya |
|---|---|---|
| ibox.co.id, agres.id, megacom.id, astrindo.co.id, sakurakomputer.com, computerdealsdirect.com | Ya | `robots.txt` membolehkan halaman produk, dan tidak ada larangan di syarat atau kebijakan yang ditemukan |
| sinarmulia.com | Ya, selama nonkomersial | `robots.txt` membolehkan asisten AI, tetapi [syaratnya](https://www.sinarmulia.com/p/terms-conditions) melarang fotonya dipakai untuk kepentingan komersial tanpa izin tertulis |
| softcom.co.id, klikgalaxy.com | Tidak | `robots.txt` menolak ClaudeBot |
| digimap.co.id | Tidak | [Syarat](https://www.digimap.co.id/policies/terms-of-service) melarang robot dan pengikisan data |
| datascripmall.id | Tidak | [Syarat](https://datascripmall.id/syarat-dan-ketentuan) melarang robot dan penyalinan konten |
| els.id, enterkomputer.com | Tidak | Meminta verifikasi bahwa pengunjungnya manusia |

Kalau SpekMate nanti menghasilkan uang, ganti dulu 23 foto dari sinarmulia.com. Daftarnya bisa dicari di
`photos.json` lewat `sinarmulia.com`.

## Kalau nanti ada yang boleh

Satu adapter per situs, dengan jeda antar permintaan, batas percobaan ulang, dan log. Kalau situsnya meminta CAPTCHA
atau login, atau memblokir, adapter berhenti. Hasilnya lewat pemeriksaan yang sama dengan jalur CSV. Adapter belum
ditulis, karena belum ada situs yang bisa memakainya.

## Memeriksa harga lewat CSV

Dari `apps/api`:

```bash
python scripts/make_price_list.py                                  # 15 laptop yang paling lama tidak dicek
python scripts/import_price_list.py cek-harga-20261225.csv --dry-run
python scripts/import_price_list.py cek-harga-20261225.csv
```

Kalau Excel menampilkan semuanya dalam satu kolom, buat daftarnya dengan `--semicolon`. Buka tiap link, lalu isi:

| Kolom | Isi |
|---|---|
| `harga_baru` | Harga sekarang. `8839000`, `8.839.000`, dan `Rp8.839.000` sama saja |
| `harga_tertinggi` | Hanya kalau halamannya memuat rentang harga |
| `stok` | `tersedia`, `habis`, atau kosong kalau tidak kelihatan |
| `tanggal_cek` | Tanggal kamu membuka linknya, misalnya `2026-12-25`. Boleh dikosongkan kalau memakai `--tanggal 2026-12-25` |
| `yakin` | `ya`, hanya untuk harga yang ditahan |
| `catatan` | Terisi catatan lama. Hapus atau ganti kalau sudah tidak cocok |

Kolom lain jangan diubah. Yang terjadi saat impor:

- Baris yang kosong dilewati.
- Satu baris salah membatalkan seluruh berkas, dan semua baris yang salah disebutkan.
- Harga yang berubah lebih dari 30% ditahan, yang lain tetap disimpan. Buka lagi linknya; kalau memang benar, tulis
  `ya` di kolom `yakin` lalu impor lagi berkas yang sama. Baris yang sudah masuk tidak tercatat dua kali.
- Harga yang sudah diubah orang lain sejak daftarnya dibuat ditolak, bukan ditimpa.
- `habis` tanpa harga hanya masuk ke `price_history`, dengan harga kosong. Harga terkini tidak diubah. Analisis harga
  perlu melewati baris yang harganya kosong.

Skrip ini mengisi database. Kalau situsnya masih memakai JSON (`DATABASE_URL` kosong), hasilnya tidak ikut tampil.

## Jadwal

Pengingat dikirim sekali seminggu (Sabtu pagi) untuk mengecek 15 laptop, sekitar 50 link. Dengan 124 laptop, semuanya
kebagian dalam 9 minggu, dan setelah tiga putaran (sekitar 27 minggu) tiap harga punya cukup tanggal untuk mulai
melihat tren. Kalau mau lebih cepat, tambah jumlah laptop per minggunya. Pengingatnya hanya mengirim pesan; harganya
tetap dicek orang.
