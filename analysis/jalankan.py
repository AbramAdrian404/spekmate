"""Run one of the queries in analysis/sql on the local database, which is opened read-only.

    python analysis/jalankan.py 02
"""
from __future__ import annotations

import sqlite3
import sys
from datetime import date, timedelta
from pathlib import Path

import pandas as pd

HERE = Path(__file__).resolve().parent
DB = HERE.parent / "apps" / "api" / ".data" / "spekmate.db"
STALE_DAYS = 60


def read(number: str, today: date | None = None) -> pd.DataFrame:
    """The result of query `number` ("01" to "05")."""
    [path] = (HERE / "sql").glob(f"{number}_*.sql")
    if not DB.is_file():
        raise SystemExit("Database lokal belum ada. Jalankan apps/api/scripts/import_data.py dulu.")
    limit = (today or date.today()) - timedelta(days=STALE_DAYS)
    conn = sqlite3.connect(f"{DB.as_uri()}?mode=ro", uri=True)
    try:
        return pd.read_sql_query(path.read_text(encoding="utf-8"), conn, params={"batas_tanggal": limit.isoformat()})
    finally:
        conn.close()


def main() -> int:
    if len(sys.argv) != 2 or not list((HERE / "sql").glob(f"{sys.argv[1]}_*.sql")):
        print("Pakai: python analysis/jalankan.py 02   (01 sampai 05)")
        return 2
    result = read(sys.argv[1])
    print(result.to_string(index=False) if len(result) else "Hasilnya 0 baris.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
