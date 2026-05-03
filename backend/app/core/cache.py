import aiosqlite
import json
import re
from datetime import date
from pathlib import Path
from app.models import ProductResult

DB_PATH = Path(__file__).parent.parent.parent / "data" / "cache.db"


def _today() -> str:
    return date.today().isoformat()


def _normalize(query: str) -> str:
    return re.sub(r"\s+", " ", query.strip().lower())


async def _ensure_table(db: aiosqlite.Connection) -> None:
    await db.execute("""
        CREATE TABLE IF NOT EXISTS price_cache (
            query               TEXT NOT NULL,
            cached_date         TEXT NOT NULL,
            india_results       TEXT NOT NULL,
            us_results          TEXT NOT NULL,
            exchange_rate       REAL NOT NULL,
            india_search_query  TEXT,
            us_search_query     TEXT,
            PRIMARY KEY (query, cached_date)
        )
    """)
    await db.commit()


async def get_cached(query: str) -> dict | None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    key = _normalize(query)
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        await _ensure_table(db)
        async with db.execute(
            "SELECT * FROM price_cache WHERE query = ? AND cached_date = ?",
            (key, _today()),
        ) as cursor:
            row = await cursor.fetchone()

    if row is None:
        return None
    return {
        "india_results":       [ProductResult(**r) for r in json.loads(row["india_results"])],
        "us_results":          [ProductResult(**r) for r in json.loads(row["us_results"])],
        "exchange_rate":       row["exchange_rate"],
        "india_search_query":  row["india_search_query"] or query,
        "us_search_query":     row["us_search_query"] or query,
    }


async def set_cached(
    query: str,
    india_results: list[ProductResult],
    us_results: list[ProductResult],
    exchange_rate: float,
    india_search_query: str,
    us_search_query: str,
) -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    key = _normalize(query)
    async with aiosqlite.connect(DB_PATH) as db:
        await _ensure_table(db)
        await db.execute(
            """
            INSERT OR REPLACE INTO price_cache
              (query, cached_date, india_results, us_results, exchange_rate, india_search_query, us_search_query)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                key,
                _today(),
                json.dumps([r.model_dump() for r in india_results]),
                json.dumps([r.model_dump() for r in us_results]),
                exchange_rate,
                india_search_query,
                us_search_query,
            ),
        )
        await db.commit()
