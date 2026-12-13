from datetime import datetime, timezone

import httpx
import pytest

from app.api.dependencies import get_current_user
from app.api.routes import research
from app.core.database import SessionLocal
from app.main import app
from app.models.db_models import CatalogSnapshot, Submission
from app.services import catalog_service
from app.services.catalog_service import parse_models, parse_nodes


def test_normalise_feeds():
    assert parse_nodes(
        {
            "n8n": {
                "nodes": [
                    "dist/nodes/Google/Gmail/GmailTrigger.node.js",
                    "https://example.org",
                    "../test",
                    33,
                ]
            }
        }
    ) == [
        {
            "id": "GmailTrigger",
            "path": "nodes/Google/Gmail/GmailTrigger.node.ts",
            "trigger": True,
        }
    ]
    model = {
        "mode": "chat",
        "litellm_provider": "openai",
        "input_cost_per_token": 2e-7,
        "output_cost_per_token": 0.000003,
        "supports_vision": True,
    }
    result = parse_models(
        {
            "example": model,
            "invalid": dict(model, input_cost_per_token=-1),
            "old": dict(model, deprecation_date="2025-01-01"),
            "nonchat": dict(model, mode="embedding"),
            "unsupported": dict(model, litellm_provider="unknown"),
        },
        "2025-01-01",
    )
    assert result == [
        {
            "id": "example",
            "provider": "OpenAI",
            "input": 0.2,
            "output": 3,
            "vision": True,
            "tools": False,
        }
    ]


def test_refresh_once_then_keep_previous_data_on_failure(client, monkeypatch):
    calls = []

    async def fetch(source, day):
        calls.append(source)
        if len(calls) > 1:
            raise httpx.ReadTimeout("timeout")
        return [{"id": "test"}]

    monkeypatch.setattr(catalog_service, "fetch_rows", fetch)
    day = datetime.now(timezone.utc).date().isoformat()
    for _ in range(2):
        data = client.get("/catalog/nodes").json()["data"]
        assert data == {"checked": day, "stale": False, "items": [{"id": "test"}]}
    assert calls == ["nodes"]
    with SessionLocal() as db:
        db.get(CatalogSnapshot, "nodes").checked = "2020-01-01"
        db.commit()
    for _ in range(2):
        result = client.get("/catalog/nodes").json()["data"]
        assert result["stale"] and result["items"] == data["items"]
    assert calls == ["nodes", "nodes"]
    assert client.get("/catalog/models").status_code == 503
    assert client.get("/catalog/arbitrary").status_code == 422


@pytest.fixture
def signed_in():
    app.dependency_overrides[get_current_user] = lambda: "owner"
    yield
    app.dependency_overrides.pop(get_current_user)


def test_new_private_routes_require_clerk(client):
    assert (
        client.post("/research/interviews", json={"notes": "late quote"}).status_code
        == 401
    )
    assert (
        client.get("/audit/history/00000000-0000-0000-0000-000000000000").status_code
        == 401
    )


def test_history_is_scoped_to_owner(client, signed_in):
    with SessionLocal() as db:
        item = Submission(
            user_id="owner",
            business_name="Test",
            industry="Retail",
            team_size="10",
            process_description="Example",
            internal_notes="internal",
        )
        db.add(item)
        db.commit()
        path = f"/audit/history/{item.id}"
    assert client.get(path).json()["data"] == {
        "business_name": "Test",
        "audit_result": None,
        "agent_runs": [],
    }
    app.dependency_overrides[get_current_user] = lambda: "other"
    assert client.get(path).status_code == 404


def test_research_validates_note_references(client, signed_in, monkeypatch):
    class AI:
        groq_enabled = True

        async def generate_json(self, prompt):
            return {
                "need": "A quicker reply",
                "evidence": [2],
                "question": "When was the last delay?",
                "experiment": "Time ten quotes",
            }

    monkeypatch.setattr(research, "GeminiService", AI)

    def send(notes):
        return client.post("/research/interviews", json={"notes": notes})

    assert send(" ").status_code == 422
    assert send("Late quote\nLate quote").status_code == 502
    assert send("Late quote\nNo reply").json()["data"]["evidence"] == [2]
    AI.groq_enabled = AI.gemini_enabled = False
    assert send("Late quote").status_code == 503
