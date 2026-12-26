"""What the site says about prices over time: the history of one laptop, and the market page.

Read-only, and separate from the scoring: nothing here feeds a rating or the order of recommendations.

The rows of `prices` always count as checks too. That way a site that runs on the JSON files, or a database where the
history was never filled in, shows what it has instead of nothing. History is shown only for shops that are still in
`prices`: deleting a wrong price in the admin takes its old values off the site, although the history itself keeps them.
"""
from __future__ import annotations

import statistics
from collections.abc import Iterable
from datetime import date, timedelta
from itertools import pairwise
from typing import Any

from . import price_estimate, texts
from . import schemas as S
from .catalog import CONDITIONS, Catalog, _is_link, _low, _mid, summarize_prices, usable

Row = dict[str, Any]
Series = dict[date, S.PriceCheckOut]  # one shop's price for one configuration, by day

MIN_CHECKS_FOR_LINE = 3  # two points always make a "trend", so a line starts at three
STALE_DAYS = 60
EXAMPLES = 5
# Rupiah, chosen by hand so that every band has several laptops. The last band has no upper end.
BANDS = {
    "baru": (0, 7_000_000, 10_000_000, 15_000_000, 20_000_000, None),
    "bekas": (0, 4_000_000, 5_000_000, None),
}


def _day(value: Any) -> date | None:
    return date.fromisoformat(value) if isinstance(value, str) else value


def _check(row: Row, day: date, stock: str | None) -> S.PriceCheckOut:
    has_price = row.get("low") is not None or row.get("high") is not None
    return S.PriceCheckOut(checked_on=day, stock=stock,  # type: ignore[arg-type]
                           price=int(round(_mid(row))) if has_price else None,
                           low=int(round(_low(row))) if has_price else None)


def series_by_shop(prices: Iterable[Row], history: Iterable[Row]) -> dict[tuple[str, str, str], Series]:
    """(variant, condition, source) -> its checks. `history` must be oldest entry first: a correction made later on the
    same day replaces the earlier entry, and the current price has the last word on its own day."""
    current = {(p["variant_id"], p["condition"], p.get("source") or ""): p for p in usable(list(prices))}
    out: dict[tuple[str, str, str], Series] = {key: {} for key in current}
    for row in history:
        key, day = (row["variant_id"], row["condition"], row.get("source") or ""), _day(row.get("checked_on"))
        if key in out and day:
            out[key][day] = _check(row, day, row.get("stok"))
    for key, price in current.items():
        if day := _day(price.get("checked_on")):
            known = out[key].get(day)
            out[key][day] = _check(price, day, known.stock if known else None)
    return {key: dict(sorted(series.items())) for key, series in out.items()}


def _days_with_price(series: Series) -> int:
    return sum(check.price is not None for check in series.values())


def price_history(cat: Catalog, model_id: str, history: Iterable[Row]) -> S.PriceHistoryOut | None:
    model = cat.ds.model(model_id)
    if model is None:
        return None
    variants = cat.ds.variants_of(model["id"])
    shops = series_by_shop([p for v in variants for p in cat.ds.prices_of(v["id"])], history)
    groups = []
    for variant in variants:
        for condition in CONDITIONS:
            sources = [
                S.ShopHistoryOut(source=key[2] or None, source_is_link=_is_link(key[2]), checks=list(series.values()),
                                 enough_for_line=_days_with_price(series) >= MIN_CHECKS_FOR_LINE)
                for key, series in shops.items() if key[0] == variant["id"] and key[1] == condition and series
            ]
            priced = [(c.low, -c.checked_on.toordinal(), i, c) for i, s in enumerate(sources)
                      for c in s.checks if c.price is not None]
            if not priced:
                continue
            _, _, index, lowest = min(priced, key=lambda item: item[:3])
            groups.append(S.PriceHistoryGroupOut(
                variant_id=variant["id"], condition=condition,  # type: ignore[arg-type]
                lowest=S.LowestPriceOut(price=lowest.low, checked_on=lowest.checked_on, stock=lowest.stock,
                                        source=sources[index].source, source_is_link=sources[index].source_is_link),
                last_checked=max(c.checked_on for s in sources for c in s.checks), shops=sources))
    estimates = [e for v in variants if (e := price_estimate.estimate(cat, v)) is not None]
    return S.PriceHistoryOut(model_id=model["id"], estimates=estimates, groups=groups)


# --------------------------------------------------------------------------- #
# The market page
# --------------------------------------------------------------------------- #
def _percent(old: float, new: float) -> float:
    return round(100 * (new - old) / old, 1)


def _laptop(cat: Catalog, variant: Row) -> S.MarketLaptopOut:
    model = cat.ds.model(variant["model_id"])
    return S.MarketLaptopOut(model_id=variant["model_id"], variant_id=variant["id"], name=cat.model_name(model),
                             title=cat.variant_title(variant))


def _bands(cat: Catalog, priced: list[tuple[Row, int]], condition: str) -> list[S.PriceBandOut]:
    edges, out = BANDS[condition], []
    for low, high in pairwise(edges):
        inside = [v for v, price in priced if price >= low and (high is None or price < high)]  # type: ignore[operator]
        if not inside:
            continue
        out.append(S.PriceBandOut(low=low or None, high=high, configurations=len(inside), needs=[
            S.NeedCountOut(need_id=need.id, short_name=texts.need_short_name(need.id, need.name),
                           suitable=sum(cat.assessment(v, need.id).verdict == "cocok" for v in inside),
                           with_notes=sum(cat.assessment(v, need.id).verdict == "bisa_dengan_catatan" for v in inside))
            for need in cat.ds.needs]))
    return out


def _spread(cat: Catalog, condition: str) -> S.ShopSpreadOut | None:
    found = []
    for variant in cat.ds.variants:
        prices = usable(cat.ds.prices_of(variant["id"]), condition)
        if len({p.get("source") for p in prices}) < 2:
            continue
        low, high = min(_mid(p) for p in prices), max(_mid(p) for p in prices)
        found.append(S.SpreadExampleOut(laptop=_laptop(cat, variant), low=int(round(low)), high=int(round(high)),
                                        percent=_percent(low, high)))
    if not found:
        return None
    found.sort(key=lambda e: (-e.percent, e.laptop.variant_id))
    middle = statistics.median(e.percent for e in found)
    return S.ShopSpreadOut(configurations=len(found), median_percent=round(middle, 1), examples=found[:EXAMPLES])


def _changes(cat: Catalog, shops: dict[tuple[str, str, str], Series], condition: str) -> list[S.PriceChangeOut]:
    """Per shop, its newest price against the one before it. Only the largest moves, up or down."""
    out = []
    for (variant_id, kind, source), series in shops.items():
        checks = [c for c in series.values() if c.price is not None]
        if kind != condition or len(checks) < 2 or checks[-1].price == checks[-2].price:
            continue
        before, after = checks[-2], checks[-1]
        out.append(S.PriceChangeOut(laptop=_laptop(cat, cat.ds.variant(variant_id)), before=before.price,  # type: ignore[arg-type]
                                    before_on=before.checked_on, after=after.price, after_on=after.checked_on,
                                    percent=_percent(before.price, after.price),  # type: ignore[arg-type]
                                    source=source or None, source_is_link=_is_link(source)))
    return sorted(out, key=lambda c: (-abs(c.percent), c.laptop.variant_id))[:EXAMPLES]


def market(cat: Catalog, history: Iterable[Row], today: date) -> S.MarketOut:
    shops = series_by_shop(cat.ds.prices, history)
    conditions, reference = [], {}
    for condition in CONDITIONS:
        priced = [(v, s.reference) for v in cat.ds.variants
                  if (s := summarize_prices(cat.ds.prices_of(v["id"]), condition)) is not None]
        reference[condition] = {v["id"]: price for v, price in priced}
        if priced:
            conditions.append(S.MarketConditionOut(
                condition=condition, configurations=len(priced), bands=_bands(cat, priced, condition),  # type: ignore[arg-type]
                shop_spread=_spread(cat, condition),
                rechecked=sum(key[1] == condition and _days_with_price(s) > 1 for key, s in shops.items()),
                changes=_changes(cat, shops, condition)))
    both = [v for v in cat.ds.variants if v["id"] in reference["baru"] and v["id"] in reference["bekas"]]
    pairs = [S.NewUsedOut(laptop=_laptop(cat, v), new=reference["baru"][v["id"]], used=reference["bekas"][v["id"]],
                          percent=_percent(reference["baru"][v["id"]], reference["bekas"][v["id"]])) for v in both]
    days = [d for p in usable(cat.ds.prices) if (d := _day(p.get("checked_on")))]
    return S.MarketOut(
        conditions=conditions, new_and_used=pairs,
        freshness=S.FreshnessOut(prices=len(usable(cat.ds.prices)), oldest=min(days, default=None),
                                 newest=max(days, default=None), stale_after_days=STALE_DAYS,
                                 stale=sum(d < today - timedelta(days=STALE_DAYS) for d in days)))
