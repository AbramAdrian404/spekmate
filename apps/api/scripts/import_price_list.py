#!/usr/bin/env python3
"""Take back a price list made by scripts/make_price_list.py after it was filled in. Safe to run again.

    python scripts/import_price_list.py cek-harga-20261225.csv --dry-run
    python scripts/import_price_list.py cek-harga-20261225.csv
    python scripts/import_price_list.py cek-harga-20261225.csv --tanggal 2026-12-25   # for rows without tanggal_cek

What it promises:
  * If one row is wrong, nothing is saved, and every wrong row is listed.
  * A price that moved more than 30% is held back; the others are saved. Check the link again, write "ya" in the
    `yakin` column of that row, and run the same file once more.
  * Rows left empty are skipped. Every saved check also goes into the price history, in the same transaction.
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


class _Rollback(Exception):
    """Raised on purpose to undo a dry run or a list with mistakes."""


def read_list(path: Path) -> list[tuple[int, dict[str, str]]]:
    """(line number, row) pairs. Excel saves with , or ; depending on its language, so both are read."""
    try:
        with path.open(newline="", encoding="utf-8-sig") as handle:
            header = handle.readline()
            handle.seek(0)
            reader = csv.DictReader(handle, delimiter=";" if header.count(";") > header.count(",") else ",")
            missing = [c for c in price_checks.COLUMNS if c not in (reader.fieldnames or [])]
            if missing:
                raise SystemExit(f"GAGAL: kolom {', '.join(missing)} tidak ada di {path.name}.")
            rows = []
            for row in reader:
                if None in row:
                    raise SystemExit(f"GAGAL: baris {reader.line_num} punya terlalu banyak kolom.")
                rows.append((reader.line_num, {c: (row[c] or "").strip() for c in price_checks.COLUMNS}))
            return rows
    except (OSError, UnicodeDecodeError, csv.Error) as exc:
        raise SystemExit(f"GAGAL membaca {path}: {exc}. Simpan sebagai CSV UTF-8.") from exc


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", type=Path)
    ap.add_argument("--dry-run", action="store_true", help="check the list, report, and save nothing")
    ap.add_argument("--tanggal", type=date.fromisoformat, help="check date for rows without tanggal_cek (YYYY-MM-DD)")
    args = ap.parse_args(argv)

    settings = load_settings()
    if not settings.database_url:
        print("DATABASE_URL kosong, jadi tidak ada database tujuan. Isi DATABASE_URL atau hapus nilai kosongnya.",
              file=sys.stderr)
        return 2
    print(f"Database tujuan: {make_url(settings.database_url).render_as_string(hide_password=True)}")
    rows = read_list(args.file)

    report = price_checks.CheckReport()
    db = Database(settings.database_url)
    try:
        with db.begin() as conn:
            report = price_checks.apply_checks(conn, rows, default_day=args.tanggal, today=date.today())
            if args.dry_run or report.errors:
                raise _Rollback
    except _Rollback:
        pass
    except DatabaseUnavailable as exc:
        print(f"Database tidak bisa dijangkau atau belum siap: {exc}", file=sys.stderr)
        return 3
    finally:
        db.dispose()

    if report.errors:
        print(f"Tidak ada yang disimpan. {len(report.errors)} baris perlu dibetulkan:", file=sys.stderr)
        print("\n".join(f"  - {e}" for e in report.errors), file=sys.stderr)
        return 1
    print("DRY RUN: tidak ada yang disimpan." if args.dry_run else "Selesai.")
    print(f"Harga dicatat: {report.updated}. Habis tanpa harga: {report.sold_out}. "
          f"Sudah pernah diimpor: {report.repeated}. Belum diisi: {report.blank}.")
    if report.held:
        print(f"\nDitahan, berubah lebih dari {price_checks.LIMIT_PERCENT}% ({len(report.held)}). Buka lagi linknya. "
              "Kalau memang benar, tulis 'ya' di kolom yakin lalu impor lagi berkas yang sama:")
        print("\n".join(f"  - {h}" for h in report.held))
    return 0


if __name__ == "__main__":
    sys.exit(main())
