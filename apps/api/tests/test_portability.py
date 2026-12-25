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
