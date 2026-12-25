# Analisis harga

Latihan membaca data harga SpekMate dengan SQL dan pandas. Harga baru dan bekas selalu dipisah.

| No | Pertanyaan | Berkas |
|---|---|---|
| 1 | Harga mana yang paling banyak turun atau naik? | `sql/01_perubahan_harga.sql` |

## Menyiapkan

Dari folder utama repo. `DATABASE_URL` jangan diisi, supaya yang dipakai database lokal.

```bash
pip install -r analysis/requirements.txt
python apps/api/scripts/import_data.py
python apps/api/scripts/migrate_price_history.py
```

## Menjalankan

```bash
python analysis/jalankan.py 01      # hasil dari database lokal, hanya dibaca
python -m pytest analysis           # memeriksa query dengan data contoh yang jawabannya sudah diketahui
```

Data contoh hanya ada di `analysis/tests`, tidak pernah masuk database. Tes yang query-nya masih berisi `___` dilewati.
