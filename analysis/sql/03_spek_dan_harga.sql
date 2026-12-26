-- Pertanyaan 3: spesifikasi apa yang paling berhubungan dengan harga?
-- Query ini menyiapkan datanya: satu baris per konfigurasi dan kondisi. Hubungannya dihitung di notebook.

WITH bernomor AS (
    SELECT variant_id, condition, mid,
           ROW_NUMBER() OVER (PARTITION BY variant_id, condition ORDER BY mid) AS urutan,
           COUNT(*) OVER (PARTITION BY variant_id, condition) AS jumlah,
           MAX(checked_on) OVER (PARTITION BY variant_id, condition) AS terbaru
    FROM prices
    WHERE mid IS NOT NULL
),

-- Harga tengah (median). SQLite tidak punya MEDIAN, jadi diambil dari urutannya: baris tengah, atau
-- rata-rata dua baris tengah kalau jumlahnya genap. Tanpa ini, konfigurasi yang dicek di 5 toko
-- dihitung 5 kali, dan satu toko yang mahal ikut menarik angkanya.
harga_tengah AS (
    SELECT variant_id, condition, AVG(mid) AS harga, MAX(jumlah) AS jumlah_harga,
           MAX(terbaru) AS cek_terakhir
    FROM bernomor
    WHERE urutan IN ((jumlah + 1) / 2, (jumlah + 2) / 2)
    GROUP BY variant_id, condition
)

SELECT v.model_id,
       h.variant_id,
       h.condition,
       h.harga,
       h.jumlah_harga,
       h.cek_terakhir,
       c.tier AS kelas_prosesor,
       g.tier AS kelas_grafis,
       g.kind AS jenis_grafis,
       v.ram_gb,
       v.storage_gb,
       v.refresh_hz,
       v.battery_wh,
       v.weight_kg,
       m.screen_inches,
       COALESCE(v.year, m.year) AS tahun
FROM harga_tengah AS h
JOIN variants AS v ON v.id = h.variant_id
JOIN models AS m ON m.id = v.model_id
JOIN cpus AS c ON c.name = v.cpu
JOIN gpus AS g ON g.name = v.gpu
ORDER BY h.condition, h.variant_id;
