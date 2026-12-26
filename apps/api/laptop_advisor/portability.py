"""How easy a laptop is to carry around every day: weight, battery and screen size.

This stands next to the verdict per need and never changes it. A heavy gaming laptop is still
"Cocok" for heavy games; it is just not pleasant in a backpack. Visitors who say they carry their
laptop a lot get it as an extra ordering step (see recommend.sort_key).

The limits are our own first judgement, not a standard, and the methodology page says so. The
battery is judged by capacity (Wh) because that is what makers publish for every model. It is not
a running time: the same capacity lasts much shorter on a gaming laptop.
"""
from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from typing import Literal

from . import engine, texts
from .store import Row

Key = Literal["weight", "battery", "screen"]


@dataclass(frozen=True)
class Rule:
    key: Key
    label: str
    unit: str
    comfortable: float
    limit: float
    smaller_is_better: bool
    reason: str


RULES: tuple[Rule, ...] = (
    Rule("weight", "Bobot", "kg", 1.5, 1.8, True,
         "Sampai 1,5 kg masih enteng di tas. Di atas 1,8 kg terasa berat kalau dibawa tiap hari, "
         "belum termasuk charger."),
    Rule("battery", "Baterai", "Wh", 45, 35, False,
         "Makin besar kapasitasnya, makin jarang mencari colokan. Lama pakainya tetap tergantung laptop dan pemakaian. "
         "Di laptop bekas, kapasitasnya bisa sudah turun."),
    Rule("screen", "Ukuran layar", "inci", 14.5, 16, True,
         "Layar sampai 14 inci muat di kebanyakan tas dan meja kuliah. Ukuran 15 sampai 16 inci butuh tas yang "
         "lebih besar."),
)

LABELS: dict[str, str] = {
    "cocok": "Enak dibawa tiap hari",
    "bisa_dengan_catatan": "Masih bisa dibawa tiap hari",
    "data_belum_lengkap": "Data belum lengkap",
    "kurang_cocok": "Kurang enak dibawa tiap hari",
}

NOTE = ("Penilaian awal kami sendiri, bukan standar resmi. Hasilnya tidak mengubah kecocokan untuk kebutuhan. "
        "Kalau pilihan 'sering dibawa' dicentang, laptop yang lebih enak dibawa ditaruh "
        "lebih atas di antara yang sama cocoknya.")


@dataclass(frozen=True)
class Portability:
    verdict: engine.VerdictCode
    label: str
    reason: str
    criteria: tuple[engine.CriterionResult, ...]


def number_text(value: float, unit: str) -> str:
    return f"{texts.fmt(value).replace('.', ',')} {unit}"


def sizes_text(values: Sequence[float], unit: str) -> str:
    """'50 Wh', or '42 atau 50 Wh' for more than one."""
    return " atau ".join(texts.fmt(v).replace(".", ",") for v in values) + f" {unit}"


def classify(rule: Rule, value: float | None) -> engine.StatusCode:
    if value is None:
        return "belum_ada_data"
    if rule.smaller_is_better:
        return "nyaman" if value <= rule.comfortable else "cukup" if value <= rule.limit else "kurang"
    return "nyaman" if value >= rule.comfortable else "cukup" if value >= rule.limit else "kurang"


def limit_text(rule: Rule, value: float) -> str:
    return f"{'maksimal' if rule.smaller_is_better else 'minimal'} {number_text(value, rule.unit)}"


def assess(variant: Row, model: Row | None, battery_sizes: Sequence[float] = ()) -> Portability:
    """`battery_sizes`: every size when the laptop is sold with more than one. The smallest one is judged, so nobody
    is promised the larger battery."""
    raw = {"weight": variant.get("weight_kg"), "battery": variant.get("battery_wh"),
           "screen": (model or {}).get("screen_inches")}
    if battery_sizes:
        raw["battery"] = min(battery_sizes)
    criteria = []
    for rule in RULES:
        value = raw[rule.key] if texts.is_number(raw[rule.key]) else None
        sizes = battery_sizes if rule.key == "battery" and battery_sizes else [value]
        criteria.append(engine.CriterionResult(
            key=rule.key, label=rule.label, status=classify(rule, value), value=value,
            value_text=None if value is None else sizes_text(sizes, rule.unit),
            minimum=rule.limit, comfortable=rule.comfortable,
            minimum_text=limit_text(rule, rule.limit), comfortable_text=limit_text(rule, rule.comfortable)))
    verdict = engine.decide([c.status for c in criteria])
    return Portability(verdict=verdict, label=LABELS[verdict], reason=_reason(criteria), criteria=tuple(criteria))


def _reason(criteria: list[engine.CriterionResult]) -> str:
    known = [f"{c.label.lower()} {c.value_text}" for c in criteria if c.value_text]
    missing = [c.label.lower() for c in criteria if not c.value_text]
    text = ", ".join(known)
    text = text[:1].upper() + text[1:] + "." if text else ""
    if missing:
        text += f" Belum ada data: {', '.join(missing)}."
    return text.strip()
