-- Pertanyaan 1: harga mana yang paling banyak turun atau naik di antara dua pengecekan?

-- Kalau satu toko dicek beberapa kali di tanggal yang sama (misalnya salah ketik lalu dikoreksi),
-- yang dipakai cuma catatan terakhir. Baris tanpa harga (stok habis) dibuang.
WITH bernomor AS (
    SELECT h.*,
           ROW_NUMBER() OVER (
               PARTITION BY variant_id, condition, source, checked_on
               ORDER BY created_at DESC, id DESC
           ) AS nomor
    FROM price_history AS h
    WHERE mid IS NOT NULL AND checked_on IS NOT NULL
),

-- LAG mengambil harga dari baris sebelumnya. PARTITION BY menjaga supaya "sebelumnya" selalu berarti
-- konfigurasi, kondisi, dan toko yang sama. Baru tidak pernah dibandingkan dengan bekas.
berurutan AS (
    SELECT variant_id, condition, source, checked_on,
           mid AS harga,
           LAG(mid) OVER (
               PARTITION BY variant_id, condition, source
               ORDER BY checked_on
           ) AS harga_sebelum
    FROM bernomor
    WHERE nomor = 1
)

-- LEFT JOIN, karena riwayat tetap ada walau konfigurasinya sudah dihapus. Dengan JOIN biasa baris itu hilang.
-- 100.0 (bukan 100) supaya pembagiannya tidak dibulatkan ke bawah.
SELECT m.brand || ' ' || m.series AS laptop,
       b.condition,
       b.source,
       b.checked_on,
       b.harga_sebelum,
       b.harga,
       ROUND(100.0 * (b.harga - b.harga_sebelum) / b.harga_sebelum, 1) AS persen
FROM berurutan AS b
LEFT JOIN variants AS v ON v.id = b.variant_id
LEFT JOIN models AS m ON m.id = v.model_id
WHERE b.harga_sebelum IS NOT NULL
  AND b.harga <> b.harga_sebelum
ORDER BY b.condition, ABS(100.0 * (b.harga - b.harga_sebelum) / b.harga_sebelum) DESC;
