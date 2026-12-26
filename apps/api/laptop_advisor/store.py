"""Read-only dataset: the JSON files exported from the spreadsheet.

Rows stay plain dicts (the JSON is the schema; see scripts/export_data.py). Lookups are
case-insensitive on purpose, because the spreadsheet formulas this mirrors (MATCH/INDEX) are too.
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

Row = dict[str, Any]

DATA_DIR = Path(__file__).resolve().parent / "data"
FILES = ("meta", "rules", "models", "variants", "cpus", "gpus", "prices")


class DatasetError(RuntimeError):
    """The exported data is missing or does not have the expected shape."""


@dataclass(frozen=True)
class Need:
    id: str
    name: str
    description: str | None


def _key(value: Any) -> str:
    return str(value).strip().lower()


class Dataset:
    def __init__(self, raw: dict[str, Any]) -> None:
        self.meta: Row = raw["meta"]
        self.rules: Row = raw["rules"]
        self.models: list[Row] = raw["models"]
        self.variants: list[Row] = raw["variants"]
        self.cpus: list[Row] = raw["cpus"]
        self.gpus: list[Row] = raw["gpus"]
        self.prices: list[Row] = raw["prices"]
        self.images: list[Row] = raw.get("images", [])  # only the database has photos; the JSON files do not

        self.needs: list[Need] = [Need(n["id"], n["name"], n.get("description")) for n in self.rules["needs"]]
        if not self.needs:
            raise DatasetError("rules.json has no needs")

        self._need_by_id = {n.id: n for n in self.needs}
        self._model_by_id = {_key(m["id"]): m for m in self.models}
        self._variant_by_id = {_key(v["id"]): v for v in self.variants}
        self._cpu_by_name = {_key(c["name"]): c for c in self.cpus}
        self._gpu_by_name = {_key(g["name"]): g for g in self.gpus}
        self._panel_rank = {_key(p["name"]): p["rank"] for p in self.rules["panels"]}
        self._panel_name: dict[Any, str] = {}
        for p in self.rules["panels"]:
            self._panel_name.setdefault(p["rank"], p["name"])
        self._variants_by_model: dict[str, list[Row]] = {}
        for v in self.variants:
            self._variants_by_model.setdefault(_key(v["model_id"]), []).append(v)
        self._prices_by_variant: dict[str, list[Row]] = {}
        for p in self.prices:
            self._prices_by_variant.setdefault(_key(p["variant_id"]), []).append(p)
        self._images_by_model: dict[str, list[Row]] = {}
        for img in self.images:
            self._images_by_model.setdefault(_key(img["model_id"]), []).append(img)
        self._battery_options = {_key(o["model_id"]): o for o in raw.get("battery_options", [])}
        self._warning_text = {w["code"]: w["text"] for w in self.rules["warnings"]}
        self._tier_meaning = {t["tier"]: t for t in self.rules["tiers"]}

    # --- needs and thresholds -------------------------------------------------
    def need(self, need_id: str) -> Need | None:
        return self._need_by_id.get(need_id)

    def thresholds(self, need_id: str) -> list[Row]:
        return self.rules["thresholds"][need_id]

    # --- entities -------------------------------------------------------------
    def model(self, model_id: str) -> Row | None:
        return self._model_by_id.get(_key(model_id))

    def variant(self, variant_id: str) -> Row | None:
        return self._variant_by_id.get(_key(variant_id))

    def variants_of(self, model_id: str) -> list[Row]:
        return self._variants_by_model.get(_key(model_id), [])

    def prices_of(self, variant_id: str) -> list[Row]:
        return self._prices_by_variant.get(_key(variant_id), [])

    def images_of(self, model_id: str) -> list[Row]:
        """Photos of one model, the main one first."""
        found = self._images_by_model.get(_key(model_id), [])
        return sorted(found, key=lambda img: (not img.get("is_primary"), img.get("position", 0), img.get("id", 0)))

    def cpu(self, name: str | None) -> Row | None:
        return self._cpu_by_name.get(_key(name)) if name else None

    def gpu(self, name: str | None) -> Row | None:
        return self._gpu_by_name.get(_key(name)) if name else None

    def battery_sizes(self, variant: Row) -> list[int | float]:
        """The battery sizes this laptop is sold with, smallest first. Empty when there is only one.

        Ignored when the size on record is not one of them, e.g. after an admin corrected it."""
        found = self._battery_options.get(_key(variant.get("model_id")))
        return found["options_wh"] if found and variant.get("battery_wh") in found["options_wh"] else []

    def battery_note(self, variant: Row) -> str | None:
        return self._battery_options[_key(variant["model_id"])]["note"] if self.battery_sizes(variant) else None

    # --- derived lookups used by the rules ------------------------------------
    def cpu_tier(self, name: str | None) -> int | float | None:
        row = self.cpu(name)
        return row["tier"] if row and isinstance(row.get("tier"), (int, float)) else None

    def gpu_tier(self, name: str | None) -> int | float | None:
        row = self.gpu(name)
        return row["tier"] if row and isinstance(row.get("tier"), (int, float)) else None

    def cpu_windows11(self, name: str | None) -> str | None:
        row = self.cpu(name)
        return row.get("windows11") if row else None

    def panel_rank(self, name: str | None) -> int | float | None:
        return self._panel_rank.get(_key(name)) if name else None

    def panel_name(self, rank: Any) -> str | None:
        return self._panel_name.get(rank)

    def panel_note(self, name: str | None) -> str | None:
        if not name:
            return None
        for p in self.rules["panels"]:
            if _key(p["name"]) == _key(name):
                return p.get("note")
        return None

    def warning_text(self, code: str) -> str:
        return self._warning_text[code]

    def tier_meaning(self, tier: Any, kind: str) -> str | None:
        row = self._tier_meaning.get(tier)
        return row.get(kind) if row else None


def load_raw(path: Path | None = None) -> dict[str, Any]:
    folder = path or DATA_DIR
    raw: dict[str, Any] = {}
    for name in FILES:
        file = folder / f"{name}.json"
        if not file.exists():
            raise DatasetError(f"{file} is missing. Run: python scripts/export_data.py")
        raw[name] = json.loads(file.read_text(encoding="utf-8"))
    raw["images"] = load_shipped_photos(folder)
    raw["battery_options"] = load_battery_options(folder)
    return raw


def load_shipped_photos(path: Path | None = None) -> list[dict[str, Any]]:
    """Product photos that ship with the site (apps/web/public/laptops), each with its source. Optional file.

    Unlike uploads, these live in the repository, so they show in the read-only JSON mode as well. A photo uploaded
    through the admin replaces them for that model (see `with_shipped_photos`).
    """
    file = (path or DATA_DIR) / "photos.json"
    if not file.exists():
        return []
    rows = json.loads(file.read_text(encoding="utf-8"))
    out: list[dict[str, Any]] = []
    for position, row in enumerate(rows, start=1):
        if not row.get("model_id") or not row.get("url"):
            raise DatasetError(f"photos.json row {position} needs model_id and url")
        out.append({"id": -position, "position": position, "is_primary": bool(row.get("is_primary", True)), **row})
    return out


def with_shipped_photos(uploaded: list[dict[str, Any]], shipped: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Uploaded photos win; shipped photos fill in only for models that have no upload."""
    has_upload = {_key(img["model_id"]) for img in uploaded}
    return [*uploaded, *(img for img in shipped if _key(img["model_id"]) not in has_upload)]


def load_battery_options(path: Path | None = None) -> list[dict[str, Any]]:
    """Laptops sold with more than one battery size, each with its source. Optional file.

    Kept next to the photos rather than in a column, so a site that runs on the database needs no migration for it.
    """
    file = (path or DATA_DIR) / "battery_options.json"
    if not file.exists():
        return []
    rows = json.loads(file.read_text(encoding="utf-8"))
    for position, row in enumerate(rows, start=1):
        sizes = row.get("options_wh") or []
        if not row.get("model_id") or not row.get("note") or len(sizes) < 2 or sizes != sorted(set(sizes)):
            raise DatasetError(f"battery_options.json row {position} needs model_id, note and two or more sizes, "
                               "smallest first")
    return rows


def load_rules(path: Path | None = None) -> dict[str, Any]:
    """The scoring rules. They stay in a file: thresholds are the published method, not day-to-day laptop data."""
    file = (path or DATA_DIR) / "rules.json"
    if not file.exists():
        raise DatasetError(f"{file} is missing. Run: python scripts/export_data.py")
    return json.loads(file.read_text(encoding="utf-8"))


def load_dataset(path: Path | None = None) -> Dataset:
    return Dataset(load_raw(path))


@lru_cache(maxsize=1)
def get_dataset() -> Dataset:
    return load_dataset()
