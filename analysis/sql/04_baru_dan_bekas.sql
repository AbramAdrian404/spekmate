-- Pertanyaan 4: berapa selisih harga baru dan bekas?
-- Yang dibandingkan hanya konfigurasi yang punya dua-duanya. Membandingkan rata-rata semua laptop baru
-- dengan semua laptop bekas menyesatkan, karena isinya laptop yang berbeda.

WITH bernomor AS (
    SELECT variant_id, condition, mid,
           ROW_NUMBER() OVER (PARTITION BY variant_id, condition ORDER BY mid) AS urutan,
           COUNT(*) OVER (PARTITION BY variant_id, condition) AS jumlah
    FROM prices
    WHERE mid IS NOT NULL
),
harga_tengah AS (
    SELECT variant_id, condition, AVG(mid) AS harga, MAX(jumlah) AS jumlah_harga
    FROM bernomor
    WHERE urutan IN ((jumlah + 1) / 2, (jumlah + 2) / 2)
    GROUP BY variant_id, condition
)

-- Tabel yang sama dipakai dua kali: sekali sebagai harga baru, sekali sebagai harga bekas (self join).
SELECT m.brand || ' ' || m.series AS laptop,
       baru.variant_id,
       baru.harga AS harga_baru,
       baru.jumlah_harga AS jumlah_harga_baru,
       bekas.harga AS harga_bekas,
       bekas.jumlah_harga AS jumlah_harga_bekas,
       ROUND(100.0 * (bekas.harga - baru.harga) / baru.harga, 1) AS persen
FROM harga_tengah AS baru
JOIN harga_tengah AS bekas ON bekas.variant_id = baru.variant_id AND bekas.condition = 'bekas'
JOIN variants AS v ON v.id = baru.variant_id
JOIN models AS m ON m.id = v.model_id
WHERE baru.condition = 'baru'
ORDER BY persen, baru.variant_id;
