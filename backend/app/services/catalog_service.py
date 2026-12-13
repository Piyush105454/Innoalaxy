"""Daily snapshots of public metadata. Upstream code is never executed."""

import asyncio
import json
import logging
import math
import re
from datetime import datetime, timezone
from typing import Literal

import httpx
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.db_models import CatalogSnapshot

Source = Literal["nodes", "models"]
URLS = {
    "nodes": "https://raw.githubusercontent.com/n8n-io/n8n/master/packages/nodes-base/package.json",
    "models": "https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json",
}
PROVIDERS = {
    "openai": "OpenAI",
    "anthropic": "Anthropic",
    "gemini": "Google",
    "mistral": "Mistral",
    "groq": "Groq",
    "deepseek": "DeepSeek",
    "cohere_chat": "Cohere",
    "xai": "xAI",
    "perplexity": "Perplexity",
    "cerebras": "Cerebras",
    "together_ai": "Together AI",
}
logger = logging.getLogger(__name__)


def parse_nodes(data: dict) -> list[dict]:
    paths = data.get("n8n", {}).get("nodes", [])
    rows = []
    for path in paths:
        if not isinstance(path, str) or not re.fullmatch(
            r"dist/nodes/(?:[\w-]+/)+[\w-]+\.node\.js", path
        ):
            continue
        name = path.split("/")[-1].split(".")[0]
        if name.startswith(("E2eTest", "DebugHelper", "N8nTraining")):
            continue
        rows.append(
            {"id": name, "trigger": "Trigger" in name, "path": path[5:-2] + "ts"}
        )
    return sorted(rows, key=lambda row: row["id"].lower())


def parse_models(data: dict, day: str) -> list[dict]:
    rows = []
    for name, item in data.items():
        if not isinstance(item, dict) or item.get("mode") != "chat":
            continue
        provider = PROVIDERS.get(item.get("litellm_provider"))
        if not provider or not re.fullmatch(r"[a-zA-Z0-9._:/-]{1,120}", name):
            continue
        if item.get("deprecation_date") and str(item["deprecation_date"]) <= day:
            continue
        costs = [item.get(f"{key}_cost_per_token") for key in ("input", "output")]
        if not all(
            type(x) in (int, float) and math.isfinite(x) and 0 <= x < 1 for x in costs
        ):
            continue
        rows.append(
            {
                "id": name,
                "provider": provider,
                "input": round(costs[0] * 1_000_000, 6),
                "output": round(costs[1] * 1_000_000, 6),
                "vision": item.get("supports_vision") is True,
                "tools": item.get("supports_function_calling") is True,
            }
        )
    return sorted(rows, key=lambda row: (row["provider"], row["id"]))


async def fetch_rows(source: Source, day: str) -> list[dict]:
    async with httpx.AsyncClient(timeout=10) as client:
        async with client.stream("GET", URLS[source]) as response:
            response.raise_for_status()
            raw = bytearray()
            async for chunk in response.aiter_bytes():
                raw.extend(chunk)
                if len(raw) > 16_000_000:
                    raise ValueError("Catalog too large")
            data = json.loads(raw)
    if not isinstance(data, dict):
        raise ValueError("Expected an object")
    rows = parse_nodes(data) if source == "nodes" else parse_models(data, day)
    if len(rows) < 25:
        raise ValueError("Incomplete catalog")
    return rows


async def catalog(db: Session, source: Source) -> dict:
    now = datetime.now(timezone.utc)
    day = now.date().isoformat()
    stamp = int(now.timestamp())
    # Commit the refresh lease before network I/O. Other workers can serve the
    # last good version while the lease holder downloads a fresh copy.
    row = db.get(CatalogSnapshot, source)
    if row is None:
        db.add(CatalogSnapshot(source=source, checked="", items=[], retry_at=0))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
    lease = stamp + 60
    claimed = db.execute(
        update(CatalogSnapshot)
        .where(
            CatalogSnapshot.source == source,
            CatalogSnapshot.checked < day,
            CatalogSnapshot.retry_at <= stamp,
        )
        .values(retry_at=lease)
    ).rowcount
    db.commit()
    if claimed:
        try:
            items = await asyncio.wait_for(fetch_rows(source, day), timeout=20)
            values = {"items": items, "checked": day, "retry_at": 0}
        except (httpx.HTTPError, ValueError, TypeError, AttributeError, TimeoutError):
            logger.warning("Refresh failed for %s, keeping previous data", source)
            values = {"retry_at": stamp + 1800}
        db.execute(
            update(CatalogSnapshot)
            .where(CatalogSnapshot.source == source, CatalogSnapshot.retry_at == lease)
            .values(**values)
        )
        db.commit()
    row = db.get(CatalogSnapshot, source)
    return {"checked": row.checked, "items": row.items, "stale": row.checked != day}
