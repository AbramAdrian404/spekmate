"""Checks the queries on made-up data with known answers. Nothing here ever reaches a real database."""
from __future__ import annotations

import sys
from datetime import UTC, date, datetime
from pathlib import Path

import pytest
from sqlalchemy import create_engine, insert

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "apps" / "api"))

from laptop_advisor import history  # noqa: E402
from laptop_advisor.tables import metadata, models, variants  # noqa: E402

A, B = "https://toko-a.example/x", "https://toko-b.example/x"


def query(number: str) -> str:
    [path] = (ROOT / "analysis" / "sql").glob(f"{number}_*.sql")
    text = path.read_text(encoding="utf-8")
    if "___" in text:
        pytest.skip(f"{path.name} masih punya bagian kosong")
    return text


@pytest.fixture()
def conn():
    engine = create_engine("sqlite://")
    metadata.create_all(engine)
    with engine.begin() as connection:
        connection.execute(insert(models).values(id="contoh", brand="Contoh", series="Satu", status="published",
                                                 position=1))
        connection.execute(insert(variants).values(id="contoh-8", model_id="contoh", position=1))
        yield connection
    engine.dispose()


def check(conn, day: int, price: int | None, *, source=A, condition="baru", variant="contoh-8", hour=0):
    history.record(conn, {"variant_id": variant, "condition": condition, "source": source, "low": price, "high": price,
                          "mid": price, "checked_on": date(2030, 1, day), "stok": None if price else "habis"},
                   datetime(2030, 1, day, hour, tzinfo=UTC))


def test_01_perubahan_harga(conn):
    check(conn, 11, 9_000_000)              # turun 10%, sengaja dicatat sebelum harga lamanya
    check(conn, 1, 10_000_000)
    check(conn, 21, None)                   # habis, tanpa harga
    check(conn, 25, 9_000_000)              # tidak berubah
    check(conn, 1, 8_000_000, source=B)     # toko lain
    check(conn, 11, 1_000_000, source=B)    # salah ketik, dikoreksi di hari yang sama
    check(conn, 11, 10_000_000, source=B, hour=5)  # naik 25%
    check(conn, 5, 5_000_000, condition="bekas")
    check(conn, 15, 4_000_000, condition="bekas")  # turun 20%
    check(conn, 1, 6_000_000, variant="sudah-dihapus")
    check(conn, 11, 6_150_000, variant="sudah-dihapus")  # naik 2,5%, konfigurasinya sudah tidak ada

    rows = conn.exec_driver_sql(query("01")).mappings().all()
    got = [(r["condition"], r["harga_sebelum"], r["harga"], pytest.approx(r["persen"], abs=0.1)) for r in rows]
    assert got == [
        ("baru", 8_000_000, 10_000_000, 25),
        ("baru", 10_000_000, 9_000_000, -10),
        ("baru", 6_000_000, 6_150_000, 2.5),
        ("bekas", 5_000_000, 4_000_000, -20),
    ]
    assert rows[0]["laptop"] == "Contoh Satu" and rows[2]["laptop"] is None
