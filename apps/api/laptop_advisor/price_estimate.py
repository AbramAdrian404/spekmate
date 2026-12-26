"""A price range from the specs of a new laptop, for context next to the prices that were actually found.

The numbers come from data/price_model.json, made and tested by analysis/perkiraan_harga.py: a linear regression on the
logarithm of the price, using processor class, graphics class, RAM and storage. It never feeds a rating, the order of
recommendations or the budget filter. Used laptops get no estimate: 19 configurations were too few to trust it.
"""
from __future__ import annotations

import json
import math
from datetime import date
from functools import lru_cache
from pathlib import Path
from typing import Any

from . import schemas as S
from .catalog import Catalog, summarize_prices

PATH = Path(__file__).resolve().parent / "data" / "price_model.json"
STEP = 100_000  # the estimate is far too rough for single rupiah


@lru_cache(maxsize=1)
def model() -> dict[str, Any]:
    return json.loads(PATH.read_text(encoding="utf-8"))


def _values(cat: Catalog, variant: dict[str, Any]) -> dict[str, float] | None:
    specs = cat.specs(variant)
    numbers = (specs.cpu.tier if specs.cpu else None, specs.gpu.tier if specs.gpu else None, specs.ram.gb,
               specs.storage.gb)
    if not all(numbers):
        return None
    cpu, gpu, ram, storage = numbers
    return {"kelas_prosesor": cpu, "kelas_grafis": gpu, "ram_log2": math.log2(ram), "ssd_log2": math.log2(storage)}


def estimate(cat: Catalog, variant: dict[str, Any]) -> S.PriceEstimateOut | None:
    """None when a spec is missing, or lies outside what the model has seen in at least two laptops."""
    fitted, values = model(), _values(cat, variant)
    price = summarize_prices(cat.ds.prices_of(variant["id"]), fitted["condition"])
    if values is None or price is None:
        return None
    center = fitted["intercept"]
    for feature in fitted["features"]:
        value = values[feature["name"]]
        if not feature["min"] <= value <= feature["max"]:
            return None
        center += feature["coefficient"] * (value - feature["mean"]) / feature["scale"]
    low, high = (round(math.exp(center + fitted[end]) / STEP) * STEP for end in ("low", "high"))
    # Compared as they are shown: "Rp4 jt" must not count as below "Rp4 sampai 8,6 jt".
    shown = round(price.reference / STEP) * STEP
    position = "di_bawah" if shown < low else "di_atas" if shown > high else "di_dalam"
    return S.PriceEstimateOut(
        variant_id=variant["id"], condition=fitted["condition"], low=low, high=high, reference=price.reference,
        position=position, configurations=fitted["configurations"],  # type: ignore[arg-type]
        average_miss_percent=fitted["evaluation"]["mape"], coverage=fitted["evaluation"]["coverage"],
        trained_on=date.fromisoformat(fitted["trained_on"]))
