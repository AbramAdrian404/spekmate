#!/usr/bin/env python3
"""Create the price history and fill it from the prices already in the database. Safe to run again.

    python scripts/migrate_price_history.py --dry-run     # count what would be added, change nothing
    python scripts/migrate_price_history.py               # create the table and copy the current prices into it
    python scripts/migrate_price_history.py --rollback    # save the history as CSV, then drop the table (asks first)

The database is the one in DATABASE_URL (see laptop_advisor/config.py); without it, the local SQLite file.

What it promises:
  * The prices table is only read. No price is changed or deleted, by the migration or by the rollback.
  * Each copied row keeps its own checked_on. An empty date stays empty; today's date is never filled in.
  * It is one transaction, and a second run adds nothing.
  * The rollback writes the CSV first and never overwrites an existing file. Take the new code offline before running
    it: the API creates missing tables when it starts, so it would put an empty history back.
"""
from __future__ import annotations

import argparse
import csv
import sys
from datetime import datetime
from pathlib import Path

API_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(API_ROOT))

from sqlalchemy import Connection, inspect, select, true, update  # noqa: E402
from sqlalchemy.engine import make_url  # noqa: E402
from sqlalchemy.exc import SQLAlchemyError  # noqa: E402

from laptop_advisor import history  # noqa: E402
from laptop_advisor.config import load_settings  # noqa: E402
from laptop_advisor.db import Database  # noqa: E402
from laptop_advisor.repo import now_utc  # noqa: E402
from laptop_advisor.tables import SCHEMA_VERSION, app_state, price_history, prices  # noqa: E402


def _set_schema_version(conn: Connection, version: int) -> None:
    conn.execute(update(app_state).where(app_state.c.key == "schema_version").values(value=str(version)))


def dry_run(conn: Connection, has_history: bool) -> None:
    known = set(conn.execute(select(price_history.c.fingerprint)).scalars()) if has_history else set()
    rows = conn.execute(select(prices)).mappings().all()
    new = {history.fingerprint(r) for r in rows} - known
    print("DRY RUN: tidak ada yang disimpan.")
    print(f"Tabel price_history: {'sudah ada' if has_history else 'belum ada, akan dibuat'}")
    print(f"Harga di tabel prices: {len(rows)}. Akan ditambahkan ke riwayat: {len(new)}.")


def migrate(conn: Connection) -> None:
    price_history.create(conn, checkfirst=True)
    total = len(conn.execute(select(prices.c.id)).all())
    added = history.record_stored(conn, true(), now_utc())
    _set_schema_version(conn, SCHEMA_VERSION)
    print(f"Selesai. Ditambahkan ke riwayat: {added}. Sudah ada sebelumnya: {total - added}.")


def rollback(conn: Connection, target: Path) -> None:
    rows = conn.execute(select(price_history).order_by(price_history.c.id)).mappings().all()
    with target.open("x", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow([c.name for c in price_history.columns])
        writer.writerows(r.values() for r in rows)
    print(f"{len(rows)} baris riwayat disimpan di {target}")
    price_history.drop(conn)
    _set_schema_version(conn, SCHEMA_VERSION - 1)
    print("Tabel price_history dihapus. Tabel prices tidak diubah.")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="report what would happen and change nothing")
    mode.add_argument("--rollback", action="store_true", help="export the history to CSV and drop the table")
    ap.add_argument("--export", type=Path, help="where --rollback writes the CSV")
    ap.add_argument("--yes", action="store_true", help="do not ask for confirmation with --rollback")
    args = ap.parse_args(argv)

    settings = load_settings()
    if not settings.database_url:
        print("DATABASE_URL kosong, jadi tidak ada database tujuan. Isi DATABASE_URL atau hapus nilai kosongnya.",
              file=sys.stderr)
        return 2
    print(f"Database tujuan: {make_url(settings.database_url).render_as_string(hide_password=True)}")

    # The engine is used directly: Database.begin() would create the missing table, even for a dry run.
    db = Database(settings.database_url)
    try:
        tables = set(inspect(db.engine).get_table_names())
        if not {"prices", "app_state"} <= tables:
            print("Database ini belum berisi data SpekMate. "
                  "Jalankan scripts/import_data.py dulu, riwayatnya ikut terisi.",
                  file=sys.stderr)
            return 1
        has_history = "price_history" in tables
        if args.rollback:
            if not has_history:
                print("Tabel price_history tidak ada, jadi tidak ada yang perlu dibatalkan.")
                return 0
            target = args.export or Path(f"price_history-{datetime.now():%Y%m%d-%H%M%S}.csv")
            if target.exists():
                print(f"Berkas {target} sudah ada. Pilih nama lain dengan --export.", file=sys.stderr)
                return 1
            if not args.yes:
                answer = input(f"Riwayat akan disimpan ke {target}, lalu tabelnya dihapus. Ketik 'ya' untuk lanjut: ")
                if answer.strip().lower() != "ya":
                    print("Dibatalkan. Tidak ada yang diubah.")
                    return 1
            with db.engine.begin() as conn:
                rollback(conn, target)
        elif args.dry_run:
            with db.engine.connect() as conn:
                dry_run(conn, has_history)
        else:
            with db.engine.begin() as conn:
                migrate(conn)
    except SQLAlchemyError as exc:
        print(f"Gagal, tidak ada yang disimpan: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 3
    except OSError as exc:
        print(f"CSV tidak bisa ditulis, jadi tabelnya tidak dihapus: {exc}", file=sys.stderr)
        return 3
    finally:
        db.dispose()
    return 0


if __name__ == "__main__":
    sys.exit(main())
