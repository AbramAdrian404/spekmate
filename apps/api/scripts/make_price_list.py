#!/usr/bin/env python3
"""Make a CSV of the laptops whose price was checked longest ago, with the links to open. Changes nothing.

    python scripts/make_price_list.py                      # 15 laptops, to cek-harga-<today>.csv
    python scripts/make_price_list.py --limit 5 --output daftar.csv
    python scripts/make_price_list.py --semicolon          # when Excel shows everything in one column

Open each link, fill in harga_baru, stok and tanggal_cek, then run scripts/import_price_list.py.
The database is the one in DATABASE_URL (see laptop_advisor/config.py); without it, the local SQLite file.
"""
from __future__ import annotations

import argparse
import csv
import sys
from datetime import date
from pathlib import Path

API_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(API_ROOT))

from sqlalchemy.engine import make_url  # noqa: E402

from laptop_advisor import price_checks  # noqa: E402
from laptop_advisor.config import load_settings  # noqa: E402
from laptop_advisor.db import Database, DatabaseUnavailable  # noqa: E402


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--limit", type=int, default=15, help="how many laptops (default 15)")
    ap.add_argument("--output", type=Path, default=Path(f"cek-harga-{date.today():%Y%m%d}.csv"))
    ap.add_argument("--semicolon", action="store_true", help="separate columns with ; instead of ,")
    args = ap.parse_args(argv)
    if args.limit < 1:
        ap.error("--limit minimal 1")

    settings = load_settings()
    if not settings.database_url:
        print("DATABASE_URL kosong, jadi tidak ada database tujuan. Isi DATABASE_URL atau hapus nilai kosongnya.",
              file=sys.stderr)
        return 2
    print(f"Database: {make_url(settings.database_url).render_as_string(hide_password=True)}")
    db = Database(settings.database_url)
    try:
        with db.begin() as conn:
            rows = price_checks.oldest(conn, args.limit)
    except DatabaseUnavailable as exc:
        print(f"Database tidak bisa dijangkau atau belum siap: {exc}", file=sys.stderr)
        return 3
    finally:
        db.dispose()
    if not rows:
        print("Belum ada harga di database. Jalankan scripts/import_data.py dulu.", file=sys.stderr)
        return 1
    try:
        # "x": an existing list may already be filled in. The BOM makes Excel read it as UTF-8.
        with args.output.open("x", newline="", encoding="utf-8-sig") as handle:
            writer = csv.DictWriter(handle, price_checks.COLUMNS, delimiter=";" if args.semicolon else ",")
            writer.writeheader()
            writer.writerows(rows)
    except FileExistsError:
        print(f"Berkas {args.output} sudah ada dan tidak ditimpa. Pilih nama lain dengan --output.", file=sys.stderr)
        return 1
    except OSError as exc:
        print(f"Berkas tidak bisa ditulis: {exc}", file=sys.stderr)
        return 3
    print(f"{len(rows)} harga dari {len({r['laptop'] for r in rows})} laptop ditulis ke {args.output}.")
    print("Isi harga_baru, stok (tersedia/habis), dan tanggal_cek. Baris yang tidak sempat dicek biarkan kosong.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
