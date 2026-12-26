"""Everyday carry: weight, battery, screen. It stands next to the verdicts per need and must not change them."""
import pytest

from laptop_advisor import engine, portability
from laptop_advisor import schemas as S
from laptop_advisor.catalog import get_catalog
from laptop_advisor.recommend import recommend


def carry(weight, battery, screen):
    return portability.assess({"weight_kg": weight, "battery_wh": battery}, {"screen_inches": screen})


@pytest.mark.parametrize(("weight", "battery", "screen", "verdict"), [
    (1.5, 45, 14, "cocok"),
    (1.51, 45, 14, "bisa_dengan_catatan"),
    (1.8, 35, 16, "bisa_dengan_catatan"),
    (1.81, 90, 14, "kurang_cocok"),
    (1.2, 34, 14, "kurang_cocok"),
    (1.2, 60, 17.3, "kurang_cocok"),
    (None, 60, 14, "data_belum_lengkap"),
    (2.4, None, 15.6, "kurang_cocok"),
])
def test_limits(weight, battery, screen, verdict):
    assert carry(weight, battery, screen).verdict == verdict


def test_unknown_values_are_named_and_never_guessed():
    result = carry(None, 60, 14)
    assert result.reason == "Baterai 60 Wh, ukuran layar 14 inci. Belum ada data: bobot."
    assert [c.status for c in result.criteria] == ["belum_ada_data", "nyaman", "nyaman"]


def test_two_battery_sizes_are_both_named_and_the_smaller_one_is_judged():
    result = portability.assess({"weight_kg": 1.4, "battery_wh": 42}, {"screen_inches": 14}, [42, 50])
    battery = result.criteria[1]
    assert (battery.value_text, battery.status) == ("42 atau 50 Wh", "cukup")
    assert "Baterai" not in result.reason and "baterai 42 atau 50 Wh" in result.reason


def test_battery_sizes_come_from_a_file_with_sources(tmp_path):
    from laptop_advisor.store import DatasetError, load_battery_options

    rows = load_battery_options()
    ds = get_catalog().ds
    for row in rows:
        assert row["source_url"].startswith("https://") and row["source_name"]
        variants = ds.variants_of(row["model_id"])
        assert variants and all(ds.battery_sizes(v) == row["options_wh"] for v in variants)
        assert all(ds.battery_sizes({**v, "battery_wh": 1}) == [] for v in variants)  # corrected by an admin
    assert load_battery_options(tmp_path) == []
    (tmp_path / "battery_options.json").write_text('[{"model_id": "a", "note": "x", "options_wh": [50, 42]}]')
    with pytest.raises(DatasetError):
        load_battery_options(tmp_path)


def ask(**kw):
    body = {"needs": ["kuliah-dan-kantor"], "budget_max": 15_000_000, "limit": 10, **kw}
    return recommend(get_catalog(), S.RecommendationRequest(**body))


def test_asking_for_portable_only_reorders_equally_suitable_laptops():
    results = ask(portable=True).results
    order = [(engine.VERDICT_RANK[r.verdict], engine.VERDICT_RANK[r.portability.verdict]) for r in results]
    assert order == sorted(order)
    assert all(any(line.startswith(r.portability.label) for line in r.why) for r in results)


def test_the_need_verdicts_and_exclusions_stay_the_same():
    plain, portable = ask(), ask(portable=True)
    assert plain.excluded == portable.excluded and plain.considered == portable.considered
    verdicts = {r.variant_id: r.verdict for r in plain.results}
    assert all(verdicts.get(r.variant_id, r.verdict) == r.verdict for r in portable.results)
    assert not any("dibawa" in line for r in plain.results for line in r.why)


def test_methodology_publishes_the_limits():
    rules = get_catalog().methodology().portability
    assert [c.comfortable_text for c in rules.criteria] == ["maksimal 1,5 kg", "minimal 45 Wh", "maksimal 14,5 inci"]
