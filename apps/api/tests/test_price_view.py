"""Price history per laptop and the market page. Prices that are not from the data files are made up for the tests."""
from __future__ import annotations

from datetime import UTC, date, datetime

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import insert, update
from test_price_history import MODEL, admin, form, save, url  # noqa: F401 (fixtures)

from laptop_advisor import history, price_view
from laptop_advisor.catalog import Catalog
from laptop_advisor.store import load_raw
from laptop_advisor.tables import prices

VARIANT = "asus-m1405ya-r5-7430u-16-512"


@pytest.fixture()
def shop(admin):  # noqa: F811
    """One shop of one laptop, and a way to add earlier checks of it."""
    source = next(p["source"] for p in load_raw()["prices"] if p["variant_id"] == VARIANT and "tokopedia" in p["source"])

    def check(day: date, price: int | None, *, stok=None, hour=0, link=source):
        with admin.app.state.db.begin() as conn:
            history.record(conn, {"variant_id": VARIANT, "condition": "baru", "source": link, "low": price,
                                  "high": price, "mid": price, "checked_on": day, "stok": stok},
                           datetime(2026, 9, 1, hour, tzinfo=UTC))
    check.source = source
    return check


def read(admin, path=f"/api/models/{MODEL}/price-history") -> dict:  # noqa: F811
    r = TestClient(admin.app).get(path)
    assert r.status_code == 200, r.text
    return r.json()


def group(admin) -> dict:  # noqa: F811
    return next(g for g in read(admin)["groups"] if g["variant_id"] == VARIANT and g["condition"] == "baru")


def shop_of(admin, source: str) -> dict:  # noqa: F811
    return next(s for s in group(admin)["shops"] if s["source"] == source)


# --------------------------------------------------------------------------- #
# One laptop
# --------------------------------------------------------------------------- #
def test_without_a_database_the_current_prices_are_the_history(client):
    groups = client.get(f"/api/models/{MODEL}/price-history").json()["groups"]
    prices_now = [p for p in load_raw()["prices"] if p["variant_id"] == VARIANT and p["condition"] == "baru"]
    [new] = [g for g in groups if g["condition"] == "baru"]
    assert len(new["shops"]) == len(prices_now)
    assert new["lowest"]["price"] == min(p["low"] for p in prices_now)
    assert not any(s["enough_for_line"] for s in new["shops"])
    assert client.get("/api/models/tidak-ada/price-history").status_code == 404


def test_the_database_and_the_files_agree_when_nothing_was_added(admin, client):  # noqa: F811
    for path in (f"/api/models/{MODEL}/price-history", "/api/market"):
        assert read(admin, path) == client.get(path).json()


def test_a_line_needs_three_days_with_a_price(admin, shop):  # noqa: F811
    shop(date(2026, 9, 1), 9_000_000)
    shop(date(2026, 9, 15), None, stok="habis")
    entry = shop_of(admin, shop.source)
    assert [c["price"] for c in entry["checks"]] == [9_000_000, None, 8_039_000]
    assert entry["checks"][1]["stock"] == "habis" and not entry["enough_for_line"]
    shop(date(2026, 9, 20), 7_500_000)
    entry = shop_of(admin, shop.source)
    assert entry["enough_for_line"]
    assert [c["checked_on"] for c in entry["checks"]] == sorted(c["checked_on"] for c in entry["checks"])
    assert group(admin)["lowest"] == {"price": 7_500_000, "checked_on": "2026-09-20", "stock": None,
                                      "source": shop.source, "source_is_link": True}


def test_a_correction_on_the_same_day_replaces_the_typo(admin, shop):  # noqa: F811
    shop(date(2026, 9, 1), 900_000)
    shop(date(2026, 9, 1), 9_000_000, hour=5)
    assert shop_of(admin, shop.source)["checks"][0]["price"] == 9_000_000
    assert group(admin)["lowest"]["price"] == 7_729_000  # the low end of a range at another shop


def test_a_shop_that_was_removed_from_the_prices_is_not_shown(admin, shop):  # noqa: F811
    shop(date(2026, 9, 1), 100_000, link="https://salah.example/x")
    assert group(admin)["lowest"]["price"] == 7_729_000  # the low end of a range at another shop
    body = form(admin)
    [variant] = [v for v in body["variants"] if v["id"] == VARIANT]
    variant["prices"] = [p for p in variant["prices"] if p["source"] != shop.source]
    save(admin, body)
    assert shop.source not in [s["source"] for s in group(admin)["shops"]]


# --------------------------------------------------------------------------- #
# The market
# --------------------------------------------------------------------------- #
def test_every_priced_configuration_is_in_exactly_one_band(client):
    market = client.get("/api/market").json()
    for part in market["conditions"]:
        with_price = {p["variant_id"] for p in load_raw()["prices"] if p["condition"] == part["condition"]}
        assert sum(b["configurations"] for b in part["bands"]) == part["configurations"] == len(with_price)
        assert all(0 <= n["suitable"] + n["with_notes"] <= b["configurations"] for b in part["bands"] for n in b["needs"])


def test_band_edges():
    raw = load_raw()
    ids = [v["id"] for v in raw["variants"][:3]]
    raw["prices"] = [{**raw["prices"][0], "variant_id": i, "condition": "baru", "low": p, "high": p, "mid": p}
                     for i, p in zip(ids, (6_999_999, 7_000_000, 20_000_000), strict=True)]
    from laptop_advisor.store import Dataset
    [part] = price_view.market(Catalog(Dataset(raw)), [], date(2026, 12, 26)).conditions
    assert [(b.low, b.high, b.configurations) for b in part.bands] == [
        (None, 7_000_000, 1), (7_000_000, 10_000_000, 1), (20_000_000, None, 1)]


def test_spread_new_and_used_and_age(client):
    raw = load_raw()
    market = price_view.market(Catalog(client.app.state.source.catalog().ds), [], date(2026, 12, 26))
    new, used = market.conditions
    assert (new.condition, used.condition) == ("baru", "bekas")
    assert (new.shop_spread.configurations, new.shop_spread.median_percent) == (47, 10.8)
    assert new.shop_spread.examples[0].percent == max(e.percent for e in new.shop_spread.examples)
    assert len(market.new_and_used) == 2 and all(p.new and p.used for p in market.new_and_used)
    assert market.freshness.prices == len(raw["prices"]) and market.freshness.stale == 153
    on_the_edge = price_view.market(client.app.state.source.catalog(), [], date(2026, 12, 7))
    assert on_the_edge.freshness.stale == sum(p["checked_on"] < "2026-10-08" for p in raw["prices"])


def test_changes_compare_a_shop_with_itself(admin, shop):  # noqa: F811
    assert all(c["changes"] == [] for c in read(admin, "/api/market")["conditions"])
    shop(date(2026, 9, 1), 5_000_000)
    shop(date(2026, 9, 15), 10_000_000)
    assert read(admin, "/api/market")["conditions"][0]["rechecked"] == 1
    [change] = read(admin, "/api/market")["conditions"][0]["changes"]
    assert (change["before"], change["after"], change["percent"]) == (10_000_000, 8_039_000, -19.6)
    assert (change["before_on"], change["laptop"]["model_id"], change["source"]) == ("2026-09-15", MODEL, shop.source)


def test_a_price_that_stayed_the_same_is_rechecked_but_not_a_change(admin, shop):  # noqa: F811
    assert read(admin, "/api/market")["conditions"][0]["rechecked"] == 0
    shop(date(2026, 9, 1), 8_039_000)
    part = read(admin, "/api/market")["conditions"][0]
    assert (part["rechecked"], part["changes"]) == (1, [])


def test_a_price_without_a_link_or_date_does_not_break_the_pages(admin):  # noqa: F811
    with admin.app.state.db.begin() as conn:
        conn.execute(insert(prices).values(variant_id=VARIANT, condition="bekas", low=4_000_000))
        conn.execute(update(prices).where(prices.c.variant_id == VARIANT).values(checked_on=None))
    admin.app.state.source.invalidate()
    read(admin)
    read(admin, "/api/market")
