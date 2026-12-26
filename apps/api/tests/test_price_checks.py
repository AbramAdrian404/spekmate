"""The price check list: make it, fill it in, take it back. Prices here are made up for the tests."""
from __future__ import annotations

import csv
from datetime import date

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select, update
from test_price_history import MODEL, admin, content, form, rows, save, url  # noqa: F401 (fixtures)
from test_storage_and_scripts import load_script

from laptop_advisor import price_checks
from laptop_advisor.price_checks import RowError, parse_amount, parse_day
from laptop_advisor.tables import models, price_history, prices

TODAY = date(2027, 1, 10)


def make(admin, limit: int = 1000) -> list[dict]:  # noqa: F811
    with admin.app.state.db.begin() as conn:
        return price_checks.oldest(conn, limit)


def take(admin, *items: dict, day: date | None = date(2027, 1, 5)):  # noqa: F811
    """Like the script: a list with a mistake in it is rolled back."""
    report = None
    try:
        with admin.app.state.db.begin() as conn:
            report = price_checks.apply_checks(conn, enumerate(items, start=2), default_day=day, today=TODAY)
            if report.errors:
                raise KeyError
    except KeyError:
        pass
    return report


def price_of(admin, item: dict) -> dict:  # noqa: F811
    return next(p for p in rows(admin, prices) if str(p["id"]) == item["price_id"])


@pytest.fixture()
def item(admin) -> dict:  # noqa: F811
    """One row of the list, with an old price that is easy to calculate with."""
    first = make(admin)[0]
    with admin.app.state.db.begin() as conn:
        conn.execute(update(prices).where(prices.c.id == int(first["price_id"])).values(
            low=10_000_000, high=10_000_000, mid=10_000_000))
    return next(r for r in make(admin) if r["price_id"] == first["price_id"])


# --------------------------------------------------------------------------- #
# Making the list
# --------------------------------------------------------------------------- #
def test_the_list_starts_with_the_laptops_checked_longest_ago(admin):  # noqa: F811
    everything = make(admin)
    assert len(everything) == len(rows(admin, prices))
    first_dates: dict[str, str] = {}
    for r in everything:
        first_dates[r["laptop"]] = min(first_dates.get(r["laptop"], "9999"), r["cek_terakhir"])
    assert list(first_dates.values()) == sorted(first_dates.values())
    assert make(admin, 3) == [r for r in everything if r["laptop"] in list(first_dates)[:3]]
    assert all(r[c] == "" for r in everything for c in price_checks.FILLED if c != "catatan")


def test_a_price_without_a_date_comes_first_and_hidden_laptops_are_left_out(admin):  # noqa: F811
    last = make(admin)[-1]
    with admin.app.state.db.begin() as conn:
        conn.execute(update(prices).where(prices.c.id == int(last["price_id"])).values(checked_on=None))
        conn.execute(update(price_history).where(price_history.c.source == last["link"]).values(checked_on=None))
        conn.execute(update(models).where(models.c.id == MODEL).values(status="draft"))
    items = make(admin)
    assert items[0]["laptop"] == last["laptop"]
    assert not any(r["variant_id"].startswith(MODEL) for r in items)


# --------------------------------------------------------------------------- #
# Taking it back
# --------------------------------------------------------------------------- #
def test_a_filled_row_updates_the_price_and_adds_to_the_history(admin, item):  # noqa: F811
    before = rows(admin)
    report = take(admin, {**item, "harga_baru": "Rp9.500.000", "stok": "Tersedia", "catatan": "Promo."})
    assert (report.updated, report.errors, report.held) == (1, [], [])
    now = price_of(admin, item)
    assert (now["low"], now["mid"], now["high"], now["checked_on"], now["note"]) == (
        9_500_000, 9_500_000, 9_500_000, date(2027, 1, 5), "Promo.")
    old, new = rows(admin)[len(before):]  # `old` was put there by the fixture, behind the history's back
    assert old["low"] == 10_000_000 and new["low"] == 9_500_000 and new["stok"] == "tersedia"

    after = rows(admin), rows(admin, prices)
    assert take(admin, {**item, "harga_baru": "Rp9.500.000", "stok": "Tersedia", "catatan": "Promo."}).repeated == 1
    assert (rows(admin), rows(admin, prices)) == after


def test_the_same_price_on_a_new_day_is_still_a_check(admin, item):  # noqa: F811
    before = len(rows(admin))
    assert take(admin, {**item, "harga_baru": "10000000"}).updated == 1
    assert len(rows(admin)) == before + 2 and price_of(admin, item)["checked_on"] == date(2027, 1, 5)


def test_a_range_keeps_both_ends(admin, item):  # noqa: F811
    take(admin, {**item, "harga_baru": "9.000.000", "harga_tertinggi": "11.000.001"})
    now = price_of(admin, item)
    assert (now["low"], now["mid"], now["high"]) == (9_000_000, 10_000_000, 11_000_001)


@pytest.mark.parametrize("new, held", [("13.000.000", 0), ("13.000.001", 1), ("7.000.000", 0), ("6.999.999", 1),
                                       ("1.000.000", 1)])
def test_a_change_over_30_percent_waits_for_a_yes(admin, item, new, held):  # noqa: F811
    before = rows(admin), rows(admin, prices)
    report = take(admin, {**item, "harga_baru": new})
    assert (len(report.held), report.updated, report.errors) == (held, 1 - held, [])
    if held:
        assert "baris 2" in report.held[0] and item["link"] in report.held[0]
        assert (rows(admin), rows(admin, prices)) == before
        assert take(admin, {**item, "harga_baru": new, "yakin": "ya"}).updated == 1


def test_sold_out_without_a_price_is_only_history(admin, item):  # noqa: F811
    before = rows(admin, prices)
    filled = {**item, "stok": "habis"}
    assert take(admin, filled).sold_out == 1
    assert take(admin, filled).repeated == 1
    assert rows(admin, prices) == before
    new = rows(admin)[-1]
    assert (new["low"], new["high"], new["mid"], new["stok"], new["checked_on"]) == (
        None, None, None, "habis", date(2027, 1, 5))


def test_a_sold_out_check_moves_the_laptop_down_the_list(admin):  # noqa: F811
    first = make(admin)[0]["laptop"]
    take(admin, *({**r, "stok": "habis"} for r in make(admin) if r["laptop"] == first))
    assert make(admin)[-1]["laptop"] == first


@pytest.mark.parametrize("change, text", [
    ({"harga_baru": "12,5 juta"}, "bukan angka rupiah"),
    ({"harga_baru": "0"}, "tidak boleh 0"),
    ({"harga_baru": "9500000", "stok": "banyak"}, "tidak dikenal"),
    ({"stok": "tersedia"}, "harga_baru perlu diisi"),
    ({"harga_tertinggi": "9500000"}, "harga_baru kosong"),
    ({"harga_baru": "9500000", "harga_tertinggi": "9000000"}, "lebih kecil"),
    ({"harga_baru": "9500000", "tanggal_cek": "2027-01-11"}, "belum terjadi"),
    ({"harga_baru": "9500000", "tanggal_cek": "2020-01-01"}, "lebih lama"),
    ({"harga_baru": "9500000", "tanggal_cek": "kemarin"}, "bukan tanggal"),
    ({"harga_baru": "9500000", "yakin": "mungkin"}, "yakin hanya"),
    ({"tanggal_cek": "2027-01-05"}, "harga_baru dan stok kosong"),
    ({"harga_baru": "9500000", "price_id": "999999"}, "tidak ada di database"),
    ({"harga_baru": "9500000", "price_id": ""}, "price_id"),
    ({"harga_baru": "9500000", "kondisi": "bekas?"}, "tidak cocok"),
    ({"harga_baru": "9500000", "catatan": "x" * 2001}, "2000"),
])
def test_one_wrong_row_stops_the_whole_list(admin, item, change, text):  # noqa: F811
    before = rows(admin), rows(admin, prices)
    other = next(r for r in make(admin) if r["price_id"] != item["price_id"])
    report = take(admin, {**other, "harga_baru": other["harga_lama"]}, {**item, **change})
    assert len(report.errors) == 1 and text in report.errors[0] and "baris 3" in report.errors[0]
    assert (rows(admin), rows(admin, prices)) == before


def test_a_check_without_a_date_is_refused_and_a_row_twice_too(admin, item):  # noqa: F811
    filled = {**item, "harga_baru": "9500000"}
    assert "tanggal_cek kosong" in take(admin, filled, day=None).errors[0]
    assert "dua kali" in take(admin, filled, filled).errors[0]


def test_a_price_changed_after_the_list_was_made_is_not_overwritten(admin):  # noqa: F811
    old = next(r for r in make(admin) if r["variant_id"].startswith(MODEL))
    body = form(admin)
    price = next(p for v in body["variants"] for p in v["prices"] if str(p["id"]) == old["price_id"])
    price.update(low=9_100_000, high=9_100_000, mid=9_100_000)
    save(admin, body)
    assert "sudah berubah" in take(admin, {**old, "harga_baru": "9200000"}).errors[0]
    assert price_of(admin, old)["low"] == 9_100_000


def test_an_admin_form_opened_before_the_import_must_reload(admin):  # noqa: F811
    opened = {**form(admin), "version": admin.get(f"/api/admin/models/{MODEL}").json()["version"]}
    old = next(r for r in make(admin) if r["variant_id"].startswith(MODEL))
    assert take(admin, {**old, "harga_baru": old["harga_lama"]}).updated == 1
    save(admin, opened, expect=409)


def test_visitors_see_the_new_price_after_the_import(admin):  # noqa: F811
    old = next(r for r in make(admin) if r["variant_id"].startswith(MODEL))
    admin.app.state.source.check_every = 0  # normally a few seconds between looks at the data version
    public = TestClient(admin.app)
    public.get(f"/api/models/{MODEL}")
    take(admin, {**old, "harga_baru": "123456789", "yakin": "ya"})
    assert "123456789" in public.get(f"/api/models/{MODEL}").text


@pytest.mark.parametrize("text, value", [("8839000", 8_839_000), ("8.839.000", 8_839_000), ("8,839,000", 8_839_000),
                                         ("Rp 8.839.000", 8_839_000), ("rp8839000", 8_839_000), ("", None)])
def test_amounts_people_type(text, value):
    assert parse_amount(text, "harga") == value


@pytest.mark.parametrize("text", ["8.839", "8.83.000", "8.839,000", "8839000.0", "-5", "8jt"])
def test_unclear_amounts_are_refused(text):
    if text == "8.839":  # a valid number, but far below any laptop: the 30% rule holds it
        assert parse_amount(text, "harga") == 8839
        return
    with pytest.raises(RowError):
        parse_amount(text, "harga")


def test_dates_people_and_spreadsheets_write():
    assert parse_day("2026-12-25") == parse_day("25/12/2026") == parse_day("12/25/2026") == date(2026, 12, 25)
    assert parse_day("5/5/2026") == date(2026, 5, 5)
    with pytest.raises(RowError, match="dua cara"):
        parse_day("05/12/2026")
    with pytest.raises(RowError):
        parse_day("31/02/2026")


# --------------------------------------------------------------------------- #
# The scripts
# --------------------------------------------------------------------------- #
@pytest.mark.parametrize("semicolon", [False, True])
def test_the_scripts_make_a_list_and_take_it_back(admin, tmp_path, monkeypatch, capsys, semicolon):  # noqa: F811
    monkeypatch.setenv("DATABASE_URL", admin.app.state.db.engine.url.render_as_string(hide_password=False))
    maker, taker = load_script("make_price_list"), load_script("import_price_list")
    path = tmp_path / "daftar.csv"
    options = ["--limit", "2", "--output", str(path), *(["--semicolon"] if semicolon else [])]
    assert maker.main(options) == 0
    assert maker.main(options) == 1  # it may be filled in already
    assert "tidak ditimpa" in capsys.readouterr().err

    items = [r for _, r in taker.read_list(path)]
    items[0]["harga_baru"] = items[0]["harga_lama"]
    items[1]["harga_baru"] = "1000"
    with path.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, price_checks.COLUMNS, delimiter=";" if semicolon else ",")
        writer.writeheader()
        writer.writerows(items)

    before = content(rows(admin))
    today = date.today().isoformat()
    assert taker.main([str(path)]) == 1
    assert "Tidak ada yang disimpan. 2 baris" in capsys.readouterr().err
    assert taker.main([str(path), "--tanggal", today, "--dry-run"]) == 0
    assert "DRY RUN" in capsys.readouterr().out and content(rows(admin)) == before
    assert taker.main([str(path), "--tanggal", today]) == 0
    out = capsys.readouterr().out
    assert "Harga dicatat: 1." in out and "Ditahan" in out
    assert len(rows(admin)) == len(before) + 1


def test_a_file_that_is_not_a_price_list_is_explained(tmp_path):
    path = tmp_path / "lain.csv"
    path.write_text("a,b\n1,2\n", encoding="utf-8")
    with pytest.raises(SystemExit, match="price_id"):
        load_script("import_price_list").read_list(path)


def test_the_history_is_only_read_by_the_list(admin):  # noqa: F811
    before = rows(admin)
    make(admin)
    with admin.app.state.db.begin() as conn:
        assert [dict(r) for r in conn.execute(select(price_history).order_by(price_history.c.id)).mappings()] == before
