# Logo merek

Folder ini berisi logo resmi merek laptop untuk bagian "Jelajahi menurut merek" di beranda.

Logo tidak digambar atau dibuat ulang di proyek ini. Kecuali Axioo, setiap berkas adalah karya resmi merek itu
seperti yang dipublikasikan di Wikimedia Commons, dan berstatus domain publik di sana. Semuanya tetap merek dagang
pemiliknya. Logo di sini hanya dipakai untuk menunjuk merek yang modelnya ada di database.

| Berkas | Sumber |
| --- | --- |
| `acer.svg` | https://commons.wikimedia.org/wiki/File:Acer_2011.svg |
| `apple.svg` | https://commons.wikimedia.org/wiki/File:Apple_logo_black.svg |
| `asus.svg` | https://commons.wikimedia.org/wiki/File:Asus_blue_logo.svg (metadata editor dihapus, garis bentuk tidak diubah) |
| `dell.svg` | https://commons.wikimedia.org/wiki/File:Dell_logo_2016.svg |
| `hp.svg` | https://commons.wikimedia.org/wiki/File:HP_logo_2025.svg |
| `infinix.svg` | https://commons.wikimedia.org/wiki/File:Infinix_logo.svg |
| `lenovo.svg` | https://commons.wikimedia.org/wiki/File:Lenovo_logo_2015.svg |
| `msi.svg` | https://commons.wikimedia.org/wiki/File:Micro-Star_International_logo2020.svg |
| `advan.png` | https://commons.wikimedia.org/wiki/File:Advan_(2024).png (domain publik, versi lebar 960 piksel) |
| `axioo.png` | https://axiooworld.com/img/logo.png (situs resmi Axioo, bukan dari Wikimedia Commons) |

Logo Advan dan Axioo belum berupa SVG. Axioo memakai satu-satunya
berkas resmi di situsnya, berukuran 149×34 piksel, jadi ditampilkan seukuran aslinya. Ganti dengan SVG resmi bila ada.

## Cara menambah logo

1. Simpan berkasnya sebagai SVG dengan nama merek huruf kecil, misalnya `axioo.svg`.
2. Tambahkan nama berkas tanpa `.svg` ke `BRAND_LOGOS` di `src/lib/brand-logos.ts`, dan warna identitasnya ke
   `BRAND_COLORS` kalau ada.
3. Catat sumbernya di tabel di atas.
