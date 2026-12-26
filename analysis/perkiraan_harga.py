"""Estimate what a new laptop costs from its specs, and check whether that beats simply guessing the median.

    python analysis/perkiraan_harga.py            # print the evaluation
    python analysis/perkiraan_harga.py --simpan   # also write the model the API uses (new laptops only)

Four choices matter more than the model itself:
  * Laptops are tested on models the regression has never seen (leave one model out). Two configurations of the same
    laptop in both halves would let it recognize the laptop instead of judging the specs.
  * The strength of the regularization is chosen inside each training half, never by looking at the test laptop.
  * It works on the logarithm of the price: being Rp2 million off is a lot at Rp5 million and little at Rp30 million.
  * The four specs were picked in the price analysis (question 3) before any model was fitted. All 74 rows have them.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.model_selection import GridSearchCV, GroupKFold, LeaveOneGroupOut
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from jalankan import read  # noqa: E402

TARGET = HERE.parent / "apps" / "api" / "laptop_advisor" / "data" / "price_model.json"
FEATURES = ["kelas_prosesor", "kelas_grafis", "ram_log2", "ssd_log2"]
ALPHAS = np.logspace(-2, 3, 16)
OUTSIDE = 0.1  # the share left out at each end of the range, so about 80% should fall inside


def load(condition: str) -> pd.DataFrame:
    data = read("03")
    data = data[data.condition == condition].reset_index(drop=True)
    # Doubling RAM is one step, whether it goes from 8 to 16 or from 16 to 32.
    return data.assign(ram_log2=np.log2(data.ram_gb), ssd_log2=np.log2(data.storage_gb))


def ridge(alpha: float):
    return make_pipeline(StandardScaler(), Ridge(alpha=alpha))


def fit_ridge(x: np.ndarray, y: np.ndarray, groups: np.ndarray):
    search = GridSearchCV(ridge(1.0), {"ridge__alpha": ALPHAS}, cv=GroupKFold(5), scoring="neg_mean_absolute_error")
    return search.fit(x, y, groups=groups).best_estimator_


def _median(x, y, groups, new):
    return np.full(len(new), np.median(y))


def _median_per_class(x, y, groups, new):
    """A harder rule to beat: the median of laptops with the same processor class."""
    classes = pd.Series(y).groupby(x[:, 0]).agg(["median", "size"])
    known = classes[classes["size"] > 1]["median"]
    return np.array([known.get(value, np.median(y)) for value in new[:, 0]])


def _ridge(x, y, groups, new):
    return fit_ridge(x, y, groups).predict(new)


def _forest(x, y, groups, new):
    return RandomForestRegressor(300, min_samples_leaf=2, random_state=0).fit(x, y).predict(new)


METHODS = {"median semua laptop": _median, "median per kelas prosesor": _median_per_class,
           "regresi linear (ridge)": _ridge, "random forest": _forest}


def held_out(data: pd.DataFrame, method) -> np.ndarray:
    """A prediction in rupiah for every row, each made without any configuration of the same laptop."""
    x, y, groups = data[FEATURES].to_numpy(float), np.log(data.harga.to_numpy()), data.model_id.to_numpy()
    out = np.zeros(len(data))
    for train, test in LeaveOneGroupOut().split(x, y, groups):
        out[test] = method(x[train], y[train], groups[train], x[test])
    return np.exp(out)


def score(data: pd.DataFrame, predicted: np.ndarray) -> dict[str, float]:
    error = (predicted - data.harga).abs()
    return {"mae": float(error.mean()), "mape": float((error / data.harga).mean() * 100)}


def compare(data: pd.DataFrame) -> pd.DataFrame:
    return pd.DataFrame({name: score(data, held_out(data, method)) for name, method in METHODS.items()}).T


def advantage(data: pd.DataFrame, baseline, method=_ridge, repeats: int = 4000) -> tuple[float, float, float]:
    """How much smaller the average miss is than the baseline's, with a 95% interval from resampling whole models."""
    gain = (held_out(data, baseline) - data.harga).abs() - (held_out(data, method) - data.harga).abs()
    groups = [part.to_numpy() for _, part in gain.groupby(data.model_id)]
    rng = np.random.default_rng(0)
    means = [np.concatenate([groups[i] for i in rng.integers(len(groups), size=len(groups))]).mean()
             for _ in range(repeats)]
    low, high = np.percentile(means, [2.5, 97.5])
    return float(gain.mean()), float(low), float(high)


def _range(x: np.ndarray, y: np.ndarray, groups: np.ndarray, alpha: float) -> tuple[float, float]:
    """How far off held-out predictions were, cut at OUTSIDE on both ends (in log rupiah)."""
    miss = np.zeros(len(y))
    for train, test in LeaveOneGroupOut().split(x, y, groups):
        miss[test] = y[test] - ridge(alpha).fit(x[train], y[train]).predict(x[test])
    k = max(int(OUTSIDE * (len(miss) + 1)), 1)
    ordered = np.sort(miss)
    return float(ordered[k - 1]), float(ordered[-k])


def range_coverage(data: pd.DataFrame) -> float:
    """The share of laptops whose price falls inside a range that was made without them."""
    x, y, groups = data[FEATURES].to_numpy(float), np.log(data.harga.to_numpy()), data.model_id.to_numpy()
    inside = np.zeros(len(y), dtype=bool)
    for train, test in LeaveOneGroupOut().split(x, y, groups):
        model = fit_ridge(x[train], y[train], groups[train])
        low, high = _range(x[train], y[train], groups[train], model["ridge"].alpha)
        center = model.predict(x[test])
        inside[test] = (y[test] >= center + low) & (y[test] <= center + high)
    return float(inside.mean())


def export(data: pd.DataFrame, trained_on: str) -> dict:
    """Plain numbers, so the API needs no machine learning library."""
    x, y, groups = data[FEATURES].to_numpy(float), np.log(data.harga.to_numpy()), data.model_id.to_numpy()
    model = fit_ridge(x, y, groups)
    scaler, regression = model["standardscaler"], model["ridge"]
    low, high = _range(x, y, groups, regression.alpha)
    limits = {}
    for name in FEATURES:
        # Only as far as at least two laptop models go. One odd laptop is not enough to judge others like it.
        models = data.groupby(name).model_id.nunique()
        common = models[models > 1].index
        limits[name] = (float(common.min()), float(common.max()))
    ridge_score, median_score = score(data, held_out(data, _ridge)), score(data, held_out(data, _median))
    return {
        "condition": "baru", "trained_on": trained_on, "configurations": len(data),
        "models": int(data.model_id.nunique()), "alpha": round(float(regression.alpha), 4),
        "intercept": round(float(regression.intercept_), 6),
        "features": [{"name": name, "mean": round(float(mean), 6), "scale": round(float(scale), 6),
                      "coefficient": round(float(weight), 6), "min": limits[name][0], "max": limits[name][1]}
                     for name, mean, scale, weight in zip(FEATURES, scaler.mean_, scaler.scale_, regression.coef_,
                                                          strict=True)],
        "low": round(low, 6), "high": round(high, 6),
        "evaluation": {"mae": round(ridge_score["mae"]), "mape": round(ridge_score["mape"], 1),
                       "median_mae": round(median_score["mae"]), "median_mape": round(median_score["mape"], 1),
                       "coverage": round(range_coverage(data), 3)},
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--simpan", action="store_true", help="write the model for new laptops for the API")
    args = ap.parse_args(argv)
    for condition in ("baru", "bekas"):
        data = load(condition)
        print(f"\nLaptop {condition}: {len(data)} konfigurasi dari {data.model_id.nunique()} model")
        print(compare(data).assign(mae=lambda t: (t.mae / 1e6).round(2), mape=lambda t: t.mape.round(1))
              .rename(columns={"mae": "meleset (juta Rp)", "mape": "meleset (%)"}).to_string())
    if args.simpan:
        data = load("baru")
        gain, low, _ = advantage(data, _median)
        if low <= 0:
            print("\nRegresinya tidak terbukti lebih baik daripada median, jadi modelnya tidak disimpan.")
            return 1
        model = export(data, trained_on=data.cek_terakhir.max())
        TARGET.write_text(json.dumps(model, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"\nModel disimpan ke {TARGET.name}. Lebih tepat Rp{gain / 1e6:.1f} juta daripada median.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
