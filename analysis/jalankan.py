"""Run one of the queries in analysis/sql on the local database, which is opened read-only.

    python analysis/jalankan.py 01
"""
from __future__ import annotations

import sqlite3
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).resolve().parent
DB = HERE.parent / "apps" / "api" / ".data" / "spekmate.db"


def main() -> int:
    found = sorted((HERE / "sql").glob(f"{sys.argv[1]}*.sql")) if len(sys.argv) == 2 else []
    if len(found) != 1:
        print("Pakai: python analysis/jalankan.py 01")
        return 2
    query = found[0].read_text(encoding="utf-8")
    if "___" in query:
        print(f"{found[0].name} masih punya bagian kosong (___). Isi dulu, ya.")
        return 1
    if not DB.is_file():
        print("Database lokal belum ada. Jalankan apps/api/scripts/import_data.py dulu.")
        return 1
    conn = sqlite3.connect(f"{DB.as_uri()}?mode=ro", uri=True)
    try:
        result = pd.read_sql_query(query, conn)
    except pd.errors.DatabaseError as exc:
        print(f"Query-nya belum jalan: {exc}")
        return 1
    finally:
        conn.close()
    print(result.to_string(index=False) if len(result) else "Query jalan, tetapi hasilnya 0 baris.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
