"""Checks how the model is tested, on made-up laptops. The model's quality itself is printed by perkiraan_harga.py."""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import perkiraan_harga as ph  # noqa: E402


def laptops(models: int = 20, per_model: int = 2, noise: float = 0.05) -> pd.DataFrame:
    rng = np.random.default_rng(1)
    rows = []
    for i in range(models):
        cpu, gpu = 1 + i % 5, 1 + i % 3
        for j in range(per_model):
            ram, ssd = 3 + (i + j) % 3, 8 + (i // 2 + j) % 3
            price = np.exp(15 + 0.2 * cpu + 0.1 * gpu + 0.15 * ram + rng.normal(0, noise))
            rows.append((f"model-{i}", cpu, gpu, ram, ssd, price))
    return pd.DataFrame(rows, columns=["model_id", *ph.FEATURES, "harga"])


def test_a_laptop_is_never_judged_by_a_model_that_saw_it():
    data = laptops()
    seen = []

    def spy(x, y, groups, new):
        seen.append(set(groups))
        return np.zeros(len(new))

    ph.held_out(data, spy)
    assert len(seen) == data.model_id.nunique()
    assert [set(data.model_id) - groups for groups in seen] == [{name} for name in sorted(set(data.model_id))]


def test_the_regression_beats_the_median_when_specs_decide_the_price_and_not_when_they_do_not():
    data = laptops()
    gain, low, _ = ph.advantage(data, ph._median, repeats=500)
    assert gain > 0 and low > 0
    shuffled = data.assign(harga=np.random.default_rng(2).permutation(data.harga.to_numpy()))
    _, low, _ = ph.advantage(shuffled, ph._median, repeats=500)
    assert low <= 0


def test_the_exported_numbers_give_the_same_answer_as_the_library():
    data = laptops()
    model = ph.export(data, "2030-01-01")
    row = data.iloc[0]
    by_hand = model["intercept"] + sum(f["coefficient"] * (row[f["name"]] - f["mean"]) / f["scale"]
                                       for f in model["features"])
    x, y = data[ph.FEATURES].to_numpy(float), np.log(data.harga.to_numpy())
    assert abs(by_hand - ph.ridge(model["alpha"]).fit(x, y).predict(x[:1])[0]) < 1e-3
    assert model["low"] < 0 < model["high"]
