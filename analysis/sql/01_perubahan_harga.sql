-- Pertanyaan 1: harga mana yang paling banyak turun atau naik di antara dua pengecekan?
-- Isi enam bagian kosong, (a) sampai (f).

-- Langkah 1 (sudah jadi): buang baris tanpa harga (stok habis), lalu beri nomor kalau satu toko dicek
-- beberapa kali di tanggal yang sama. Nomor 1 adalah catatan terbaru.
WITH bernomor AS (
    SELECT h.*,
           ROW_NUMBER() OVER (
               PARTITION BY variant_id, condition, source, checked_on
               ORDER BY created_at DESC, id DESC
           ) AS nomor
    FROM price_history AS h
    WHERE mid IS NOT NULL AND checked_on IS NOT NULL
),

-- Langkah 2: di samping tiap harga, taruh harga dari pengecekan sebelumnya.
berurutan AS (
    SELECT variant_id, condition, source, checked_on,
           mid AS harga,
           LAG(mid) OVER (
               PARTITION BY ___      -- (a) kolom apa saja yang menandai "barang yang sama di toko yang sama"?
               ORDER BY ___          -- (b) diurutkan menurut apa?
           ) AS harga_sebelum
    FROM bernomor
    WHERE nomor = 1
)

-- Langkah 3: hitung perubahannya dan ambil nama laptopnya.
SELECT m.brand || ' ' || m.series AS laptop,
       b.condition,
       b.source,
       b.checked_on,
       b.harga_sebelum,
       b.harga,
       ___ AS persen                 -- (c) perubahan dalam persen; turun = minus
FROM berurutan AS b
LEFT JOIN variants AS v ON ___       -- (d) kolom apa yang menghubungkan dua tabel ini?
LEFT JOIN models AS m ON m.id = v.model_id
WHERE ___                            -- (e) buang pengecekan pertama dan harga yang tidak berubah
ORDER BY b.condition, ___ DESC;      -- (f) perubahan terbesar dulu, baik turun maupun naik
