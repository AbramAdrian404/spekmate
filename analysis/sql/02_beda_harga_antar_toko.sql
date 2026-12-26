-- Pertanyaan 2: untuk konfigurasi yang sama persis, seberapa jauh beda harga antar toko?

WITH berperingkat AS (
    SELECT variant_id, condition, source, mid, checked_on, note,
           ROW_NUMBER() OVER (PARTITION BY variant_id, condition ORDER BY mid, id) AS dari_termurah
    FROM prices
    WHERE mid IS NOT NULL
)

-- jumlah_link, bukan jumlah toko: sebagian link adalah halaman pencarian yang memuat beberapa penjual.
-- MAX(CASE ...) mengambil link dan catatan dari baris termurah tanpa perlu JOIN kedua.
-- HAVING menyaring setelah dikelompokkan; WHERE tidak bisa, karena COUNT belum dihitung waktu WHERE jalan.
SELECT m.brand || ' ' || m.series AS laptop,
       b.variant_id,
       b.condition,
       COUNT(DISTINCT b.source) AS jumlah_link,
       MIN(b.mid) AS termurah,
       MAX(b.mid) AS termahal,
       MAX(b.mid) - MIN(b.mid) AS selisih,
       ROUND(100.0 * (MAX(b.mid) - MIN(b.mid)) / MIN(b.mid), 1) AS persen,
       MIN(b.checked_on) AS cek_pertama,
       MAX(b.checked_on) AS cek_terakhir,
       MAX(CASE WHEN b.dari_termurah = 1 THEN b.source END) AS link_termurah,
       MAX(CASE WHEN b.dari_termurah = 1 THEN b.note END) AS catatan_termurah
FROM berperingkat AS b
JOIN variants AS v ON v.id = b.variant_id
JOIN models AS m ON m.id = v.model_id
GROUP BY m.brand, m.series, b.variant_id, b.condition
HAVING COUNT(DISTINCT b.source) > 1
ORDER BY b.condition, persen DESC, b.variant_id;
