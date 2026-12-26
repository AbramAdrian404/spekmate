"""The price history: what is written to it, what is not, and that nothing takes it away again.

Runs on SQLite, and on Postgres too when TEST_DATABASE_URL is set (see test_database.py).
"""
from __future__ import annotations

import csv
import os
import re
from datetime import date
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, select
from test_database import EMAIL, PASSWORD, Admin, build
from test_storage_and_scripts import load_script

from laptop_advisor import history, importer, repo, security
from laptop_advisor.config import normalize_database_url
from laptop_advisor.db import Database
from laptop_advisor.store import load_raw
from laptop_advisor.tables import SCHEMA_VERSION, app_state, metadata, price_history, prices

MODEL = "asus-m1405ya"


@pytest.fixture(params=["sqlite", "postgres"])
def url(request, tmp_path) -> str:
    if request.param == "sqlite":
        return f"sqlite:///{(tmp_path / 'test.db').as_posix()}"
    target = os.environ.get("TEST_DATABASE_URL")
    if not target:
        pytest.skip("set TEST_DATABASE_URL to also run against Postgres")
    engine = create_engine(normalize_database_url(target))
    metadata.drop_all(engine)
    engine.dispose()
    return target


@pytest.fixture()
def admin(url, tmp_path) -> Admin:
    app = build(url, tmp_path)
    with app.state.db.begin() as conn:
        importer.import_dataset(conn, load_raw())
        security.create_user(conn, EMAIL, PASSWORD)
    token = TestClient(app).post("/api/admin/login", json={"email": EMAIL, "password": PASSWORD}).json()["token"]
    return Admin(app, token)


def rows(admin: Admin, table=price_history, variant_id: str | None = None) -> list[dict]:
    query = select(table).order_by(table.c.id)
    if variant_id:
        query = query.where(table.c.variant_id == variant_id)
    with admin.app.state.db.begin() as conn:
        return [dict(r) for r in conn.execute(query).mappings()]


def content(items: list[dict]) -> list[tuple]:
    """The remembered values, sorted, without ids and timestamps."""
    return sorted(tuple(str(r.get(n)) for n in history.NAMES) for r in items)


def form(admin: Admin) -> dict:
    """The laptop as the admin form sends it back: every configuration, every price."""
    model = admin.get(f"/api/admin/models/{MODEL}").json()
    return {"brand": model["brand"], "series": model["series"],
            "variants": [{"id": v["id"], "prices": [{k: p[k] for k in
                          ("id", "condition", "low", "high", "mid", "source_type", "source", "checked_on", "note")}
                          for p in v["prices"]]} for v in model["variants"]]}


def save(admin: Admin, body: dict, expect: int = 200):
    r = admin.put(f"/api/admin/models/{MODEL}", json=body)
    assert r.status_code == expect, r.text
    return r


# --------------------------------------------------------------------------- #
# Importer
# --------------------------------------------------------------------------- #
def test_an_import_records_every_price_with_its_own_date(admin):
    assert content(rows(admin)) == content(rows(admin, prices))
    assert {r["checked_on"].isoformat() for r in rows(admin)} == {p["checked_on"] for p in load_raw()["prices"]}
    assert all(r["stok"] is None for r in rows(admin))  # nobody noted it, so it is not made up

    before = rows(admin)
    with admin.app.state.db.begin() as conn:
        importer.import_dataset(conn, load_raw())
    assert rows(admin) == before


def reimport(admin: Admin, raw: dict | None = None, **options):
    with admin.app.state.db.begin() as conn:
        return importer.import_dataset(conn, raw or load_raw(), **options)


@pytest.mark.parametrize("update_existing", [False, True])
def test_a_reimport_does_not_bring_back_replaced_or_deleted_prices(admin, update_existing):
    body = form(admin)
    first = body["variants"][0]["prices"]
    first[0].update(low=7_000_000, high=7_000_000, mid=7_000_000, checked_on="2026-12-20")
    first.pop()
    save(admin, body)
    before = rows(admin), content(rows(admin, prices))
    assert reimport(admin, update_existing=update_existing).tables["prices"].added == 0
    assert (rows(admin), content(rows(admin, prices))) == before


def test_a_reimport_still_adds_a_price_that_is_new_in_the_spreadsheet(admin):
    raw = load_raw()
    raw["prices"] = [*raw["prices"], {**raw["prices"][0], "checked_on": "2026-12-20"}]
    assert reimport(admin, raw).tables["prices"].added == 1
    assert reimport(admin, raw).tables["prices"].added == 0


def test_a_laptop_that_was_deleted_and_imported_again_has_its_prices(admin):
    before = content(rows(admin, prices))
    admin.delete(f"/api/admin/models/{MODEL}")
    admin.delete(f"/api/admin/models/{MODEL}", params={"permanent": "true"})
    assert content(rows(admin, prices)) != before
    reimport(admin)
    assert content(rows(admin, prices)) == before


def test_a_dry_run_leaves_no_history(url, tmp_path):
    app = build(url, tmp_path)
    importer.run_import(app.state.db, load_raw(), dry_run=True)
    with app.state.db.begin() as conn:
        assert conn.execute(select(price_history)).all() == []


# --------------------------------------------------------------------------- #
# Admin
# --------------------------------------------------------------------------- #
def test_saving_without_changing_a_price_records_nothing(admin):
    before = rows(admin)
    body = form(admin)
    save(admin, body)
    body["variants"][0]["prices"][0]["note"] = "Catatan baru, harga sama."
    save(admin, body)
    assert rows(admin) == before


def test_a_changed_price_adds_a_row_and_keeps_the_old_one(admin):
    before, body = rows(admin), form(admin)
    price = body["variants"][0]["prices"][0]
    price.update(low=7_000_000, high=7_200_000, mid=7_100_000, checked_on="2026-12-20")
    save(admin, body)
    after = rows(admin)
    assert after[:len(before)] == before
    [new] = after[len(before):]
    assert (new["variant_id"], new["low"], new["high"], new["checked_on"]) == (
        body["variants"][0]["id"], 7_000_000, 7_200_000, date(2026, 12, 20))


def test_the_same_price_on_another_day_is_a_new_check(admin):
    before, body = rows(admin), form(admin)
    body["variants"][0]["prices"][0]["checked_on"] = "2026-12-20"
    save(admin, body)
    save(admin, body)  # and pressing save twice is not
    [new] = rows(admin)[len(before):]
    assert new["checked_on"] == date(2026, 12, 20) and new["low"] == body["variants"][0]["prices"][0]["low"]


def test_a_new_price_is_recorded_even_without_a_date(admin):
    before, body = rows(admin), form(admin)
    extra = {"condition": "bekas", "low": 5_000_000, "source": "https://toko.example/x"}
    body["variants"][0]["prices"] += [extra, extra]  # the same undated check twice
    save(admin, body)
    [new] = rows(admin)[len(before):]
    assert new["condition"] == "bekas" and new["high"] is None and new["checked_on"] is None


def test_history_survives_removing_a_price_a_configuration_and_the_laptop(admin):
    before, body = rows(admin), form(admin)
    body["variants"][0]["prices"].pop()
    save(admin, body)
    save(admin, {**body, "variants": body["variants"][:1]})
    assert admin.delete(f"/api/admin/models/{MODEL}").status_code == 200
    assert admin.delete(f"/api/admin/models/{MODEL}", params={"permanent": "true"}).status_code == 200
    assert not rows(admin, prices, body["variants"][0]["id"])
    assert rows(admin) == before


def test_a_refused_save_leaves_neither_a_price_nor_history(admin):
    before = rows(admin), rows(admin, prices)
    body = form(admin)
    body["variants"][0]["prices"][0]["low"] = 1_000_000
    body["variants"][0]["prices"].append({"id": 999_999, "condition": "baru", "low": 1})
    save(admin, body, expect=422)
    assert (rows(admin), rows(admin, prices)) == before


@pytest.mark.parametrize("remove", [False, True])
def test_the_old_price_is_saved_even_if_the_migration_was_never_run(admin, remove):
    with admin.app.state.db.begin() as conn:
        conn.execute(price_history.delete())
    body = form(admin)
    variant = body["variants"][0]
    old = rows(admin, prices, variant["id"])[0]
    if remove:
        variant["prices"].pop(0)
    else:
        variant["prices"][0].update(low=1_000_000, checked_on="2026-12-20")
    save(admin, body)
    assert content([old])[0] in content(rows(admin))
    assert len(rows(admin)) == (1 if remove else 2)


def test_the_history_never_changes_ratings_prices_or_recommendations(admin, client):
    """`client` runs from the JSON files, which have no history at all."""
    with admin.app.state.db.begin() as conn:
        for variant in load_raw()["variants"]:
            history.record(conn, {"variant_id": variant["id"], "condition": "baru", "low": 1, "high": 1, "mid": 1,
                                  "checked_on": date(2026, 12, 24)}, repo.now_utc())
    admin.app.state.source.invalidate()
    public = TestClient(admin.app)
    for path in ("/api/models", f"/api/models/{MODEL}", "/api/meta"):
        a, b = client.get(path).json(), public.get(path).json()
        if path == "/api/meta":
            a, b = a["counts"], b["counts"]
        assert a == b, path
    for need in [n["id"] for n in client.get("/api/needs").json()]:
        for condition in ("baru", "bekas"):
            body = {"needs": [need], "budget_max": 15_000_000, "condition": condition}
            assert client.post("/api/recommendations", json=body).json() == public.post("/api/recommendations", json=body).json()


def test_nothing_in_the_application_updates_or_deletes_the_history():
    package = Path(history.__file__).parent
    pattern = re.compile(r"(update|delete)\(\s*price_history|price_history\.(update|delete|drop)\(")
    assert [p.name for p in package.glob("*.py") if pattern.search(p.read_text(encoding="utf-8"))] == []


# --------------------------------------------------------------------------- #
# scripts/migrate_price_history.py
# --------------------------------------------------------------------------- #
@pytest.fixture()
def old_db(url, monkeypatch):
    """A database from before the history existed: filled, version 2, no price_history table."""
    db = Database(normalize_database_url(url))
    importer.run_import(db, load_raw())
    with db.engine.begin() as conn:
        price_history.drop(conn)
        conn.execute(app_state.update().where(app_state.c.key == "schema_version").values(value="2"))
    monkeypatch.setenv("DATABASE_URL", url)
    yield db
    db.dispose()


def read(db: Database, table) -> list[dict]:
    with db.engine.connect() as conn:
        return [dict(r) for r in conn.execute(select(table).order_by(*table.primary_key.columns)).mappings()]


def has_history(db: Database) -> bool:
    return "price_history" in inspect(db.engine).get_table_names()


def version(db: Database) -> str:
    return next(r["value"] for r in read(db, app_state) if r["key"] == "schema_version")


def test_the_migration_copies_every_price_once(old_db, capsys):
    script, total = load_script("migrate_price_history"), len(load_raw()["prices"])
    current = read(old_db, prices)

    assert script.main(["--dry-run"]) == 0
    assert f"Akan ditambahkan ke riwayat: {total}." in capsys.readouterr().out
    assert not has_history(old_db) and version(old_db) == "2"

    assert script.main([]) == 0
    assert f"Ditambahkan ke riwayat: {total}. Sudah ada sebelumnya: 0." in capsys.readouterr().out
    assert content(read(old_db, price_history)) == content(current)
    assert version(old_db) == str(SCHEMA_VERSION)

    assert script.main([]) == 0
    assert f"Ditambahkan ke riwayat: 0. Sudah ada sebelumnya: {total}." in capsys.readouterr().out
    assert len(read(old_db, price_history)) == total and read(old_db, prices) == current


def test_the_rollback_exports_first_and_leaves_prices_alone(old_db, tmp_path, monkeypatch, capsys):
    script, target = load_script("migrate_price_history"), tmp_path / "riwayat.csv"
    script.main([])
    current = read(old_db, prices)

    monkeypatch.setattr("builtins.input", lambda _prompt="": "tidak")
    assert script.main(["--rollback", "--export", str(target)]) == 1
    assert has_history(old_db) and not target.exists()

    target.write_text("jangan ditimpa", encoding="utf-8")
    assert script.main(["--rollback", "--yes", "--export", str(target)]) == 1
    assert has_history(old_db) and target.read_text(encoding="utf-8") == "jangan ditimpa"

    assert script.main(["--rollback", "--yes", "--export", str(tmp_path / "tidak-ada" / "x.csv")]) == 3
    assert has_history(old_db)

    target.unlink()
    assert script.main(["--rollback", "--yes", "--export", str(target)]) == 0
    with target.open(newline="", encoding="utf-8") as handle:
        assert len(list(csv.DictReader(handle))) == len(current)
    assert not has_history(old_db) and version(old_db) == "2" and read(old_db, prices) == current
    assert script.main(["--rollback", "--yes"]) == 0  # nothing left to undo
    assert "tidak ada yang perlu dibatalkan" in capsys.readouterr().out


def test_the_migration_refuses_a_database_without_data(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'kosong.db'}")
    assert load_script("migrate_price_history").main([]) == 1
    assert "import_data.py" in capsys.readouterr().err
