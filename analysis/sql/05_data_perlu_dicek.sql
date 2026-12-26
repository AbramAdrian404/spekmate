-- Pertanyaan 5: data mana yang kosong, sudah lama, atau aneh?
-- Satu baris per masalah, supaya bisa langsung dibetulkan. Yang keluar di sini belum tentu salah.
-- :batas_tanggal diisi dari Python (hari ini dikurangi 60 hari).

WITH bernomor AS (
    SELECT p.*,
           ROW_NUMBER() OVER (PARTITION BY variant_id, condition ORDER BY mid) AS urutan,
           COUNT(*) OVER (PARTITION BY variant_id, condition) AS jumlah
    FROM prices AS p
    WHERE mid IS NOT NULL
),
harga_tengah AS (
    SELECT variant_id, condition, AVG(mid) AS harga, MAX(jumlah) AS jumlah_harga
    FROM bernomor
    WHERE urutan IN ((jumlah + 1) / 2, (jumlah + 2) / 2)
    GROUP BY variant_id, condition
)

SELECT 'harga lebih dari 60 hari' AS masalah, condition, variant_id,
       'dicek ' || COALESCE(checked_on, '(tanpa tanggal)') || ', ' || source AS keterangan
FROM prices
WHERE checked_on IS NULL OR checked_on < :batas_tanggal

-- UNION ALL, bukan UNION: UNION membuang baris kembar, padahal di sini tiap baris perlu dihitung.
-- Stok dulu cuma ditulis di catatan bebas. "habis" di situ bisa soal warna atau toko lain, jadi baca catatannya.
UNION ALL
SELECT 'catatan menyebut habis', condition, variant_id, note
FROM prices
WHERE LOWER(note) LIKE '%habis%'

UNION ALL
SELECT 'lebih dari 30% di luar harga tengah', p.condition, p.variant_id,
       'Rp' || p.mid || ', harga tengahnya Rp' || CAST(t.harga AS INTEGER) || ', ' || p.source
FROM prices AS p
JOIN harga_tengah AS t ON t.variant_id = p.variant_id AND t.condition = p.condition
WHERE ABS(p.mid - t.harga) > 0.3 * t.harga

UNION ALL
SELECT 'cuma punya satu harga', condition, variant_id, 'tidak ada pembanding'
FROM harga_tengah
WHERE jumlah_harga = 1

UNION ALL
SELECT 'bekas tidak lebih murah daripada baru', 'bekas', bekas.variant_id,
       'bekas Rp' || CAST(bekas.harga AS INTEGER) || ', baru Rp' || CAST(baru.harga AS INTEGER)
FROM harga_tengah AS bekas
JOIN harga_tengah AS baru ON baru.variant_id = bekas.variant_id AND baru.condition = 'baru'
WHERE bekas.condition = 'bekas' AND bekas.harga >= baru.harga

UNION ALL
SELECT 'spesifikasi kosong', '-', v.id,
       CASE WHEN COALESCE(v.year, m.year) IS NULL THEN 'tahun ' ELSE '' END ||
       CASE WHEN v.refresh_hz IS NULL THEN 'refresh_rate ' ELSE '' END ||
       CASE WHEN v.battery_wh IS NULL THEN 'baterai ' ELSE '' END ||
       CASE WHEN v.weight_kg IS NULL THEN 'berat ' ELSE '' END
FROM variants AS v
JOIN models AS m ON m.id = v.model_id
WHERE COALESCE(v.year, m.year) IS NULL OR v.refresh_hz IS NULL OR v.battery_wh IS NULL OR v.weight_kg IS NULL

ORDER BY 1, 2, 3;
