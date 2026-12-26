"""The price check list: a CSV of the prices checked longest ago, which a person fills in and hands back.

Shops mostly forbid automatic collection (docs/sumber-harga.md), so a person opens each link and types what it says.
This module makes the list and takes it back. It never guesses:

  * A row that is not filled in is left alone, and a check without a date is an error, not "today".
  * One invalid row stops the whole file, so a half-imported list cannot happen.
  * A price that moved more than LIMIT_PERCENT is held until the person confirms it with "ya" in `yakin`.
  * A row whose price was changed by someone else after the list was made is refused, not overwritten.
  * Sold out without a price is recorded in the history only. The current price stays what it was.
"""
from __future__ import annotations

import re
from collections.abc import Iterable
from dataclasses import dataclass, field
from datetime import date, datetime
from typing import Any

from sqlalchemy import Connection, func, select, update

from . import fields as F
from . import history
from .db import bump_version
from .repo import now_utc
from .tables import models, price_history, prices, variants

LIMIT_PERCENT = 30

# What the script fills in (and compares on the way back), then what the person fills in.
GIVEN = ("price_id", "laptop", "variant_id", "kondisi", "link", "harga_lama", "harga_lama_tertinggi", "cek_terakhir")
FILLED = ("harga_baru", "harga_tertinggi", "stok", "tanggal_cek", "yakin", "catatan")
COLUMNS = GIVEN + FILLED

_AMOUNT = re.compile(r"\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+")


@dataclass
class CheckReport:
    updated: int = 0
    sold_out: int = 0
    repeated: int = 0
    blank: int = 0
    held: list[str] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)


class RowError(ValueError):
    """What is wrong with one row, in words for the person who filled it in."""


def _text(value: Any) -> str:
    return "" if value is None else value.isoformat() if isinstance(value, date) else str(value)


def _given(price: Any, laptop: str) -> dict[str, str]:
    values = (price["id"], laptop, price["variant_id"], price["condition"], price["source"], price["low"],
              price["high"], price["checked_on"])
    return {name: _text(value) for name, value in zip(GIVEN, values, strict=True)}


def oldest(conn: Connection, limit: int) -> list[dict[str, str]]:
    """Every price of the `limit` published laptops whose price has gone unchecked the longest, never-checked first."""
    # A sold-out check only lives in the history, and it counts: that link was opened.
    seen = {
        (r["variant_id"], r["condition"], r["source"]): r["last"]
        for r in conn.execute(
            select(price_history.c.variant_id, price_history.c.condition, price_history.c.source,
                   func.max(price_history.c.checked_on).label("last"))
            .group_by(price_history.c.variant_id, price_history.c.condition, price_history.c.source)).mappings()
    }
    found = conn.execute(
        select(prices, models.c.id.label("model_id"), models.c.brand, models.c.series)
        .join(variants, variants.c.id == prices.c.variant_id)
        .join(models, models.c.id == variants.c.model_id)
        .where(models.c.status == "published")
        .order_by(models.c.position, models.c.id, variants.c.position, prices.c.id)).mappings().all()

    age: dict[str, date] = {}
    for r in found:
        days = [d for d in (r["checked_on"], seen.get((r["variant_id"], r["condition"], r["source"]))) if d]
        age[r["model_id"]] = min(age.get(r["model_id"], date.max), max(days, default=date.min))
    chosen = sorted(age, key=lambda model_id: age[model_id])[:limit]
    rank = {model_id: i for i, model_id in enumerate(chosen)}
    rows = sorted((r for r in found if r["model_id"] in rank), key=lambda r: rank[r["model_id"]])
    return [{**_given(r, f"{r['brand']} {r['series']}"), **dict.fromkeys(FILLED, ""), "catatan": _text(r["note"])}
            for r in rows]


def parse_amount(text: str, name: str) -> int | None:
    """8839000, 8.839.000, 8,839,000 and Rp8.839.000. Anything else is refused rather than guessed."""
    cleaned = re.sub(r"^rp\.?\s*", "", text.strip(), flags=re.IGNORECASE)
    if not cleaned:
        return None
    if not _AMOUNT.fullmatch(cleaned):
        raise RowError(f"{name} '{text}' bukan angka rupiah yang jelas. Contoh: 8839000 atau 8.839.000.")
    amount = int(re.sub(r"[.,]", "", cleaned))
    if amount == 0:
        raise RowError(f"{name} tidak boleh 0.")
    return amount


def parse_day(text: str) -> date:
    """2026-12-25, or 25/12/2026 when it can only be read one way (spreadsheets like to rewrite dates)."""
    text = text.strip()
    try:
        return date.fromisoformat(text)
    except ValueError:
        pass
    match = re.fullmatch(r"(\d{1,2})[/-](\d{1,2})[/-](\d{4})", text)
    if match:
        first, second, year = (int(g) for g in match.groups())
        if first <= 12 and second <= 12 and first != second:
            raise RowError(f"tanggal_cek '{text}' bisa dibaca dua cara. Tulis tahun dulu, misalnya "
                           f"{year}-{second:02}-{first:02}, atau kosongkan dan pakai --tanggal.")
        day, month = (second, first) if second > 12 else (first, second)
        try:
            return date(year, month, day)
        except ValueError:
            pass
    raise RowError(f"tanggal_cek '{text}' bukan tanggal yang sah. Contoh: 2026-12-25.")


def _is_big_change(old: int | None, new: int) -> bool:
    return bool(old) and abs(new - old) * 100 > LIMIT_PERCENT * old


def _apply(conn: Connection, row: dict[str, str], default_day: date | None, today: date, now: datetime,
           report: CheckReport) -> str | None:
    """One filled-in row. Returns the laptop whose current price changed, if any."""
    low = parse_amount(row["harga_baru"], "harga_baru")
    high = parse_amount(row["harga_tertinggi"], "harga_tertinggi")
    stok, sure = row["stok"].lower(), row["yakin"].lower()
    if low is None and high is None and not stok:
        if row["tanggal_cek"] or sure:
            raise RowError("tanggal_cek atau yakin terisi, tetapi harga_baru dan stok kosong.")
        report.blank += 1
        return None

    if low is None and high is not None:
        raise RowError("harga_tertinggi terisi, tetapi harga_baru kosong.")
    if stok and stok not in F.STOCK_STATES:
        raise RowError(f"stok '{row['stok']}' tidak dikenal. Pilihannya: {', '.join(F.STOCK_STATES)}, atau kosong.")
    if low is None and stok != "habis":
        raise RowError("barangnya tersedia, jadi harga_baru perlu diisi.")
    if sure not in ("", "ya"):
        raise RowError("yakin hanya boleh berisi 'ya' atau kosong.")
    if high is not None and high < low:
        raise RowError("harga_tertinggi lebih kecil daripada harga_baru.")
    day = parse_day(row["tanggal_cek"]) if row["tanggal_cek"] else default_day
    if day is None:
        raise RowError("tanggal_cek kosong. Isi di barisnya, atau pakai --tanggal untuk semua baris.")
    if day > today:
        raise RowError(f"tanggal_cek {day} belum terjadi.")

    if not row["price_id"].isdecimal():
        raise RowError("price_id berubah atau kosong. Jangan ubah kolom ini.")
    price = conn.execute(
        select(prices, models.c.id.label("model_id"), models.c.brand, models.c.series)
        .join(variants, variants.c.id == prices.c.variant_id).join(models, models.c.id == variants.c.model_id)
        .where(prices.c.id == int(row["price_id"]))).mappings().first()
    if price is None:
        raise RowError("harga ini sudah tidak ada di database. Buat daftar baru.")
    now_given = _given(price, f"{price['brand']} {price['series']}")
    if any(row[name] != now_given[name] for name in ("variant_id", "kondisi", "link")):
        raise RowError("variant_id, kondisi, atau link tidak cocok dengan database. Jangan ubah kolom ini.")

    if low is None:
        check = {"variant_id": price["variant_id"], "condition": price["condition"], "source": price["source"],
                 "source_type": price["source_type"], "checked_on": day, "stok": stok}
        if history.record(conn, check, now):
            report.sold_out += 1
        else:
            report.repeated += 1
        return None

    high = low if high is None else high
    note = row["catatan"] or None
    if problem := F.check_value(next(f for f in F.PRICE_FIELDS if f.name == "note"), note):
        raise RowError(problem)
    values = {"low": low, "high": high, "mid": (low + high) // 2, "checked_on": day, "note": note}
    after = {**price, **values, "stok": stok or None}
    if all(price[name] == value for name, value in values.items()) and history.known(conn, after):
        report.repeated += 1
        return None
    if any(row[name] != now_given[name] for name in ("harga_lama", "harga_lama_tertinggi", "cek_terakhir")):
        raise RowError("harga ini sudah berubah di database sejak daftarnya dibuat. Buat daftar baru.")
    if price["checked_on"] and day < price["checked_on"]:
        raise RowError(f"tanggal_cek {day} lebih lama daripada cek terakhir ({price['checked_on']}).")
    if sure != "ya" and (_is_big_change(price["low"], low) or _is_big_change(price["high"], high)):
        old, new = price["low"] or price["high"], low
        report.held.append(f"{now_given['laptop']} ({price['condition']}): Rp{old:,} menjadi Rp{new:,}"
                           .replace(",", ".") + f", {row['link']}")
        return None

    history.record(conn, price, now)
    conn.execute(update(prices).where(prices.c.id == price["id"]).values(updated_at=now, **values))
    history.record(conn, after, now)
    report.updated += 1
    return price["model_id"]


def apply_checks(conn: Connection, rows: Iterable[tuple[int, dict[str, str]]], *, default_day: date | None,
                 today: date) -> CheckReport:
    """Take back a filled-in list, as (line number, row) pairs. The caller must roll back when `errors` is not empty."""
    report, now = CheckReport(), now_utc()
    changed: set[str] = set()
    seen: set[str] = set()
    for line, row in rows:
        held = len(report.held)
        try:
            if row["price_id"] and row["price_id"] in seen:
                raise RowError("price_id ini muncul dua kali.")
            seen.add(row["price_id"])
            model_id = _apply(conn, row, default_day, today, now, report)
        except RowError as exc:
            report.errors.append(f"baris {line} ({row['laptop'] or 'tanpa nama'}): {exc}")
            continue
        if len(report.held) > held:
            report.held[-1] = f"baris {line}, {report.held[-1]}"
        if model_id:
            changed.add(model_id)
    if changed:
        # The admin form saves whole laptops. A new timestamp makes a form opened earlier ask for a reload instead of
        # putting the old price back.
        conn.execute(update(models).where(models.c.id.in_(changed)).values(updated_at=now))
        bump_version(conn)
    return report
