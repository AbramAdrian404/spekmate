"""The price range from specs: what it covers, when it stays silent, and that nothing else listens to it."""
from __future__ import annotations

import math
import re
from pathlib import Path

import pytest

from laptop_advisor import price_estimate
from laptop_advisor.catalog import Catalog
from laptop_advisor.store import Dataset, load_raw


def catalog(change=lambda raw: None) -> Catalog:
    raw = load_raw()
    change(raw)
    return Catalog(Dataset(raw))


def variant(cat: Catalog, variant_id: str = "asus-m1405ya-r5-7430u-16-512") -> dict:
    return cat.ds.variant(variant_id)


def test_the_estimate_is_the_regression_written_out_by_hand():
    cat = catalog()
    fitted, out = price_estimate.model(), price_estimate.estimate(cat, variant(cat))
    values = {"kelas_prosesor": 3, "kelas_grafis": 2, "ram_log2": 4, "ssd_log2": 9}
    center = fitted["intercept"] + sum(f["coefficient"] * (values[f["name"]] - f["mean"]) / f["scale"]
                                       for f in fitted["features"])
    assert out.low == pytest.approx(math.exp(center + fitted["low"]), abs=50_000)
    assert out.high == pytest.approx(math.exp(center + fitted["high"]), abs=50_000)
    assert out.low % 100_000 == out.high % 100_000 == 0


def test_the_model_file_beat_the_median_when_it_was_made():
    result = price_estimate.model()["evaluation"]
    assert result["mae"] < result["median_mae"] and result["mape"] < result["median_mape"]
    assert result["coverage"] >= 0.75


def test_most_current_prices_are_still_inside_their_range():
    """When this fails, prices have moved away from the model: run analysis/perkiraan_harga.py --simpan again."""
    cat = catalog()
    found = [e for v in cat.ds.variants if (e := price_estimate.estimate(cat, v))]
    assert len(found) >= 50
    assert sum(e.position == "di_dalam" for e in found) / len(found) >= 0.7


@pytest.mark.parametrize("price, position", [(1_000_000, "di_bawah"), (12_000_000, "di_dalam"), (90_000_000, "di_atas")])
def test_position_follows_the_reference_price(price, position):
    def change(raw):
        raw["prices"] = [{**raw["prices"][0], "variant_id": "asus-m1405ya-r5-7430u-16-512", "condition": "baru",
                          "low": price, "high": price, "mid": price}]
    cat = catalog(change)
    out = price_estimate.estimate(cat, variant(cat))
    assert (out.position, out.reference) == (position, price)


@pytest.mark.parametrize("field, value", [("ram_gb", 4), ("ram_gb", 64), ("ram_gb", None), ("storage_gb", 32),
                                          ("cpu", "Prosesor yang tidak dikenal")])
def test_unusual_or_unknown_specs_get_no_estimate(field, value):
    def change(raw):
        next(v for v in raw["variants"] if v["id"] == "asus-m1405ya-r5-7430u-16-512")[field] = value
    cat = catalog(change)
    assert price_estimate.estimate(cat, variant(cat)) is None


def test_a_laptop_that_is_only_sold_used_gets_no_estimate():
    cat = catalog()
    assert price_estimate.estimate(cat, variant(cat, "lenovo-thinkpad-t480-i5-8350u-8-256")) is None


def test_a_price_that_looks_equal_to_the_edge_is_inside():
    cat = catalog()
    out = price_estimate.estimate(cat, variant(cat, "axioo-hype-10-n4020-8-256-w10"))
    assert (out.low, out.reference, out.position) == (4_000_000, 3_989_000, "di_dalam")


def test_ratings_and_recommendations_do_not_use_the_estimate():
    package = Path(price_estimate.__file__).parent
    users = {p.name for p in package.glob("*.py")
             if re.search(r"price_estimate|price_model", p.read_text(encoding="utf-8"))}
    assert users == {"price_estimate.py", "price_view.py"}


def test_the_page_gets_it_with_the_price_history(client):
    [estimate] = client.get("/api/models/asus-m1405ya/price-history").json()["estimates"]
    assert estimate["condition"] == "baru" and estimate["low"] < estimate["high"]
    assert client.get("/api/models/lenovo-thinkpad-t480/price-history").json()["estimates"] == []
