"""The price history: every price that was ever checked, kept after `prices` has moved on.

`prices` holds what a laptop costs now, so its rows are edited and deleted. This table only grows. Nothing in the
application updates or deletes it, and every function takes the caller's connection, so a price and its history are
saved together or not at all.

One row is one check: the same price seen on another day is a new row, the same check written twice is not. That is
decided by a fingerprint of the whole row with a UNIQUE constraint on it. A plain UNIQUE over the columns would not do,
because SQL treats two NULLs as different and some of these columns may be empty.
"""
from __future__ import annotations

import hashlib
import json
from collections.abc import Mapping
from datetime import datetime
from typing import Any

from sqlalchemy import Connection, select
from sqlalchemy.dialects import postgresql, sqlite

from .fields import HISTORY_FIELDS
from .tables import price_history, prices

NAMES = tuple(f.name for f in HISTORY_FIELDS)


def _values(row: Mapping[str, Any]) -> dict[str, Any]:
    return {name: row.get(name) for name in NAMES}


def fingerprint(row: Mapping[str, Any]) -> str:
    """Rows as the database holds them: whole rupiah, and dates as dates (never text)."""
    content = [v.isoformat() if hasattr(v, "isoformat") else v for v in _values(row).values()]
    return hashlib.sha256(json.dumps(content, ensure_ascii=False).encode()).hexdigest()


def differs(before: Mapping[str, Any], after: Mapping[str, Any]) -> bool:
    """True when the price itself changed. An edited note alone is not a new check."""
    return _values(before) != _values(after)


def known(conn: Connection, row: Mapping[str, Any]) -> bool:
    """True when exactly this check is already in the history."""
    query = select(price_history.c.id).where(price_history.c.fingerprint == fingerprint(row))
    return conn.execute(query).first() is not None


def record(conn: Connection, row: Mapping[str, Any], now: datetime) -> bool:
    """Add one check. False when exactly this check is already there."""
    dialect = postgresql if conn.dialect.name == "postgresql" else sqlite
    added = conn.execute(
        dialect.insert(price_history)
        .values(created_at=now, fingerprint=fingerprint(row), **_values(row))
        .on_conflict_do_nothing(index_elements=["fingerprint"])
        .returning(price_history.c.id)  # rowcount is not reliable here on Postgres
    ).first()
    return added is not None


def record_stored(conn: Connection, where: Any, now: datetime) -> int:
    """Copy rows of `prices` into the history, for example just before they are deleted. Returns how many were new."""
    rows = conn.execute(select(prices).where(where).order_by(prices.c.id)).mappings().all()
    return sum(record(conn, row, now) for row in rows)
