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
from laptop_advisor.tables import cpus, gpus, metadata, models, prices, variants  # noqa: E402

A, B = "https://toko-a.example/x", "https://toko-b.example/x"


def run(conn, number: str) -> list:
    [path] = (ROOT / "analysis" / "sql").glob(f"{number}_*.sql")
    return conn.exec_driver_sql(path.read_text(encoding="utf-8"), {"batas_tanggal": "2030-01-10"}).mappings().all()


@pytest.fixture()
def conn():
    engine = create_engine("sqlite://")
    metadata.create_all(engine)
    with engine.begin() as connection:
        connection.execute(insert(models).values(id="contoh", brand="Contoh", series="Satu", status="published",
                                                 position=1))
        connection.execute(insert(variants).values([
            {"id": "contoh-8", "model_id": "contoh", "position": 1, "cpu": "CPU", "gpu": "GPU", "ram_gb": 8,
             "year": 2030, "refresh_hz": 60, "battery_wh": 50, "weight_kg": 1.5},
            {"id": "contoh-16", "model_id": "contoh", "position": 2, "cpu": "CPU", "gpu": "GPU", "ram_gb": 16,
             "year": None, "refresh_hz": 60, "battery_wh": None, "weight_kg": 1.5},
        ]))
        connection.execute(insert(cpus).values(name="CPU", tier=3))
        connection.execute(insert(gpus).values(name="GPU", tier=2, kind="bawaan"))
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

    rows = run(conn, "01")
    got = [(r["condition"], r["harga_sebelum"], r["harga"], pytest.approx(r["persen"], abs=0.1)) for r in rows]
    assert got == [
        ("baru", 8_000_000, 10_000_000, 25),
        ("baru", 10_000_000, 9_000_000, -10),
        ("baru", 6_000_000, 6_150_000, 2.5),
        ("bekas", 5_000_000, 4_000_000, -20),
    ]
    assert rows[0]["laptop"] == "Contoh Satu" and rows[2]["laptop"] is None


def price(conn, mid: int, *, source=A, condition="baru", variant="contoh-8", day=20, note=None):
    conn.execute(insert(prices).values(variant_id=variant, condition=condition, source=source, low=mid, high=mid,
                                       mid=mid, checked_on=date(2030, 1, day), note=note))


def test_02_beda_harga_antar_toko(conn):
    price(conn, 10_000_000)
    price(conn, 8_000_000, source=B, note="Paling murah.")
    price(conn, 4_000_000, condition="bekas")                    # sendirian, tidak dibandingkan dengan yang baru
    price(conn, 5_000_000, variant="contoh-16")
    price(conn, 5_500_000, variant="contoh-16")                  # link yang sama, jadi bukan beda toko

    [row] = run(conn, "02")
    assert (row["variant_id"], row["condition"], row["jumlah_link"]) == ("contoh-8", "baru", 2)
    assert (row["termurah"], row["termahal"], row["selisih"], row["persen"]) == (8_000_000, 10_000_000, 2_000_000, 25)
    assert (row["link_termurah"], row["catatan_termurah"]) == (B, "Paling murah.")


def test_03_memakai_harga_tengah_bukan_rata_rata(conn):
    for mid in (7_000_000, 8_000_000, 30_000_000):
        price(conn, mid)
    for mid in (3_000_000, 4_000_000):
        price(conn, mid, condition="bekas")
    rows = run(conn, "03")
    assert [(r["condition"], r["harga"], r["jumlah_harga"]) for r in rows] == [
        ("baru", 8_000_000, 3), ("bekas", 3_500_000, 2)]
    assert (rows[0]["kelas_prosesor"], rows[0]["jenis_grafis"], rows[0]["tahun"]) == (3, "bawaan", 2030)


def test_04_hanya_konfigurasi_yang_punya_dua_duanya(conn):
    price(conn, 10_000_000)
    price(conn, 7_500_000, condition="bekas")
    price(conn, 2_000_000, condition="bekas", variant="contoh-16")
    [row] = run(conn, "04")
    assert (row["variant_id"], row["harga_baru"], row["harga_bekas"], row["persen"]) == (
        "contoh-8", 10_000_000, 7_500_000, -25)


def test_05_data_perlu_dicek(conn):
    price(conn, 10_000_000)
    price(conn, 10_000_000, source=B, day=9)                      # sehari lewat batas
    price(conn, 14_000_000, day=10, note="Stok habis saat dicek.")  # tepat di batas, tetapi terlalu mahal
    price(conn, 12_000_000, condition="bekas")                    # sendirian dan lebih mahal daripada baru
    assert [(r["masalah"], r["condition"], r["variant_id"]) for r in run(conn, "05")] == [
        ("bekas tidak lebih murah daripada baru", "bekas", "contoh-8"),
        ("catatan menyebut habis", "baru", "contoh-8"),
        ("cuma punya satu harga", "bekas", "contoh-8"),
        ("harga lebih dari 60 hari", "baru", "contoh-8"),
        ("lebih dari 30% di luar harga tengah", "baru", "contoh-8"),
        ("spesifikasi kosong", "-", "contoh-16"),
    ]
    assert run(conn, "05")[5]["keterangan"].split() == ["tahun", "baterai"]
