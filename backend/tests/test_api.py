"""Проверки API: валидация заявки, изоляция заявок по почте, заголовки."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

ORDER = {
    "name": "Тестовый клиент",
    "email": "client@example.com",
    "message": "Нужна консультация по поводу повторяющихся ситуаций.",
    "service": "lyubovnaya-magiya",
    "consent": True,
}


def _post(**overrides) -> object:
    payload = {**ORDER, **overrides}
    return client.post("/api/orders", json=payload)


def test_health_returns_mode() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "mode": "mock"}


def test_orders_require_email() -> None:
    """Без почты список заявок не отдаётся: иначе кабинет стал бы публичным."""

    response = client.get("/api/orders")

    assert response.status_code == 422


def test_orders_return_only_own_email() -> None:
    first = "one@example.com"
    second = "two@example.com"
    assert _post(email=first).status_code == 201
    assert _post(email=second).status_code == 201

    own = client.get("/api/orders", params={"email": first})
    assert own.status_code == 200
    assert own.json(), "ожидалась хотя бы одна заявка этого клиента"
    assert all(order["email"] == first for order in own.json())

    foreign = client.get("/api/orders", params={"email": "nobody@example.com"})
    assert foreign.status_code == 200
    assert foreign.json() == []


def test_order_rejects_missing_consent() -> None:
    response = _post(consent=False)

    assert response.status_code == 422


def test_order_rejects_unknown_service() -> None:
    response = _post(service="nesushchestvuyushchaya-usluga")

    assert response.status_code == 422


def test_order_rejects_short_message() -> None:
    response = _post(message="мало")

    assert response.status_code == 422


def test_api_responses_are_closed_from_indexing() -> None:
    for path in ("/api/health", "/api/services", "/api/masters"):
        response = client.get(path)
        assert response.status_code == 200
        assert response.headers.get("X-Robots-Tag") == "noindex, nofollow"
