# Analisis harga

Membaca data harga SpekMate dengan SQL dan pandas. Harga baru dan bekas selalu dipisah. Hasil lengkap dan grafiknya ada
di [analisis_harga.ipynb](analisis_harga.ipynb).

| No | Pertanyaan | Jawaban singkat | Query |
|---|---|---|---|
| 1 | Harga mana yang paling banyak turun atau naik? | Belum bisa dijawab: belum ada harga yang dicek dua kali | [01](sql/01_perubahan_harga.sql) |
| 2 | Seberapa jauh beda harga antar toko? | Biasanya sekitar 10%. Yang sampai 57% termurahnya barang habis | [02](sql/02_beda_harga_antar_toko.sql) |
| 3 | Spek apa yang paling berhubungan dengan harga? | Prosesor, RAM, SSD, dan grafis. Urutannya tidak bisa dipastikan | [03](sql/03_spek_dan_harga.sql) |
| 4 | Berapa selisih baru dan bekas? | Belum bisa dijawab: cuma 2 konfigurasi yang punya keduanya | [04](sql/04_baru_dan_bekas.sql) |
| 5 | Data mana yang kosong, lama, atau aneh? | 153 dari 186 harga sudah lewat 60 hari | [05](sql/05_data_perlu_dicek.sql) |

Angkanya per 26 Desember 2026, saat daftarnya masih 60 laptop. Notebook-nya belum dijalankan ulang dengan 100 laptop.

## Perkiraan harga dari spek

[perkiraan_harga.ipynb](perkiraan_harga.ipynb) menguji apakah harga bisa ditebak dari prosesor, grafis, RAM, dan SSD, pada
laptop yang belum pernah dilihat modelnya.

| | Median | Regresi linear | Dipasang di situs? |
|---|---|---|---|
| Baru (55 konfigurasi) | meleset Rp6,4 jt (54%) | meleset Rp2,9 jt (22%) | Ya, sebagai rentang |
| Bekas (19 konfigurasi) | meleset Rp1,1 jt (19%) | meleset Rp0,7 jt (15%) | Tidak, keunggulannya hampir semua dari dua laptop |

Setelah model ini dipasang, 40 laptop baru masuk ke daftar (48 konfigurasi). Modelnya belum pernah melihat satu pun, jadi
ini ujian yang sebenarnya: tebakannya meleset rata-rata 19%, dan 41 dari 48 harga (85%) jatuh di dalam rentang yang
ditargetkan memuat 80%. Yang paling jauh meleset antara lain MacBook Air 15 dan OmniBook 5 Flip, yang mahal karena hal di
luar empat spek tadi. Hampir semua harga baru ini dari satu toko, Plaza IT.

Setelah banyak harga dicek ulang, latih lagi dengan `python analysis/perkiraan_harga.py --simpan`. Skripnya menolak
menyimpan kalau hasilnya tidak terbukti lebih baik daripada median.

## Menjalankan

Dari folder utama repo. `DATABASE_URL` jangan diisi, supaya yang dipakai database lokal. Database hanya dibaca.

```bash
pip install -r analysis/requirements.txt
python apps/api/scripts/import_data.py
python apps/api/scripts/migrate_price_history.py

python analysis/jalankan.py 02       # satu query, hasilnya di terminal
jupyter lab analysis                 # notebook
python -m pytest analysis            # tes query
```

Tesnya memakai data contoh yang jawabannya sudah diketahui. Data itu hanya ada di `tests` dan tidak pernah masuk database.
