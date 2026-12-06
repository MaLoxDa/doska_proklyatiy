from __future__ import annotations

import json
import logging
import os
import re
import tempfile
import threading
from pathlib import Path
from typing import Any

try:  # блокировки файла есть только на Linux — на Windows остаётся threading
    import fcntl
except ImportError:  # pragma: no cover - Windows
    fcntl = None  # type: ignore[assignment]

from .config import Settings, get_settings

logger = logging.getLogger(__name__)

# Демо-хранилище заявок живёт в файле, а не в памяти процесса: uvicorn поднимает
# два воркера, и заявка, созданная в одном, должна быть видна во втором.
MOCK_ORDERS_PATH = Path(
    os.environ.get("MOCK_ORDERS_PATH")
    or (Path(tempfile.gettempdir()) / "doska-mock-orders.json")
)

MOCK_SERVICES: list[dict[str, Any]] = [
    {
        "slug": "lyubovnaya-magiya",
        "title": "Любовная магия",
        "short": "Отношения и примирение",
        "category": "Ритуалы",
        "format": "Онлайн, в переписке",
        "term": "После обсуждения запроса",
        "price": "от 3 000 ₽",
        "about": (
            "Работа с отношениями: примирение после ссоры, возврат интереса, разбор "
            "повторяющихся сценариев. Мастер сначала уточняет ситуацию и говорит, какой "
            "обряд подходит, а от какого лучше отказаться."
        ),
        "needs": (
            "Кратко опишите ситуацию и укажите, как с вами связаться. Фотографии и другие "
            "материалы можно отправить мастеру позже."
        ),
        "masterSlug": "elena",
    },
    {
        "slug": "denezhnye-ritualy",
        "title": "Денежные ритуалы",
        "short": "Денежные вопросы и благополучие",
        "category": "Ритуалы",
        "format": "Онлайн, в переписке",
        "term": "После обсуждения запроса",
        "price": "от 2 500 ₽",
        "about": (
            "Ритуалы на деньги и работу: долги, поиск источника дохода, страх потерять "
            "стабильность. Мастер объясняет, что входит в обряд, сколько он длится и что "
            "нужно делать самостоятельно."
        ),
        "needs": (
            "Опишите, что происходит с деньгами и работой сейчас, и какой результат вы "
            "считаете реалистичным. Мастер предложит формат и сроки."
        ),
        "masterSlug": "elena",
    },
    {
        "slug": "zashchitnye-obryady",
        "title": "Защитные обряды",
        "short": "Защитные практики и обереги",
        "category": "Ритуалы",
        "format": "Онлайн, в переписке",
        "term": "После обсуждения запроса",
        "price": "от 2 000 ₽",
        "about": (
            "Личная консультация по защитным практикам и оберегам. Мастер уточнит ситуацию "
            "и расскажет, как проходит работа, какие материалы понадобятся и как понять, "
            "что защита действует."
        ),
        "needs": (
            "Кратко опишите ситуацию и укажите, как с вами связаться. Фотографии и другие "
            "материалы можно отправить мастеру позже."
        ),
        "masterSlug": "aleksey",
    },
    {
        "slug": "snyatie-proklyatiy",
        "title": "Снятие проклятий",
        "short": "Диагностика и очищение",
        "category": "Ритуалы",
        "format": "Онлайн, в переписке и по видеосвязи",
        "term": "От трёх дней",
        "price": "от 5 000 ₽",
        "about": (
            "Диагностика состояния и очищение. Работа начинается с разбора: мастер "
            "проверяет запрос, объясняет, нужна ли чистка вообще, и только потом "
            "предлагает обряд."
        ),
        "needs": (
            "Расскажите, что изменилось в жизни и когда вы это заметили. Если уже "
            "обращались к другим мастерам, укажите, чем закончилась работа."
        ),
        "masterSlug": "aleksey",
    },
    {
        "slug": "konsultaciya-po-taro",
        "title": "Консультация по Таро",
        "short": "Личный разбор и прогноз",
        "category": "Консультации",
        "format": "Онлайн, в переписке",
        "term": "В течение двух дней",
        "price": "от 1 500 ₽",
        "about": (
            "Разбор одной темы: отношения, работа, выбор. Мастер раскладывает карты, "
            "объясняет значения и отвечает на вопросы по раскладу. Это консультация, а не "
            "предсказание судьбы."
        ),
        "needs": (
            "Сформулируйте один конкретный вопрос и укажите, какие решения вы уже "
            "рассматривали. Так разбор будет точнее."
        ),
        "masterSlug": "mariya",
    },
    {
        "slug": "amulet-obereg",
        "title": "Амулет-оберег",
        "short": "Индивидуальный оберег",
        "category": "Амулеты",
        "format": "Изготовление и доставка",
        "term": "От пяти дней",
        "price": "от 2 500 ₽",
        "about": (
            "Индивидуальный амулет под ваш запрос: материал, символ и способ ношения "
            "обсуждаются заранее. Мастер присылает фото готовой работы и рекомендации по "
            "обращению с оберегом."
        ),
        "needs": (
            "Опишите, от чего должен защищать амулет, и есть ли аллергия на материалы. "
            "Доставку обсуждает мастер."
        ),
        "masterSlug": "aleksey",
    },
]

MOCK_MASTERS: list[dict[str, Any]] = [
    {
        "slug": "mariya",
        "name": "Мария",
        "specialization": "Таро и личные консультации",
        "description": "Помогает разобраться в отношениях и личных вопросах",
        "quote": (
            "«Помогаю разобраться в отношениях, личных вопросах и жизненных ситуациях. "
            "Работаю с картами Таро и нумерологией.»"
        ),
        "rating": 4.9,
        "experience": 8,
        "price": "от 2 500 ₽",
        "category": "Консультации",
    },
    {
        "slug": "aleksey",
        "name": "Алексей",
        "specialization": "Защитные практики",
        "description": "Работает с оберегами и защитными обрядами",
        "quote": (
            "«Собираю защиту под конкретную ситуацию: оберег, обряд или работа с домом. "
            "Сначала диагностика, потом действия.»"
        ),
        "rating": 4.8,
        "experience": 12,
        "price": "от 2 000 ₽",
        "category": "Ритуалы",
    },
    {
        "slug": "elena",
        "name": "Елена",
        "specialization": "Ритуалы и консультации",
        "description": "Принимает запросы о работе, деньгах и отношениях",
        "quote": (
            "«Работаю с денежными и любовными запросами. Не обещаю чудес: объясняю, что "
            "реально сделать в вашей ситуации.»"
        ),
        "rating": 4.7,
        "experience": 6,
        "price": "от 2 500 ₽",
        "category": "Ритуалы",
    },
]

KNOWN_SERVICE_SLUGS: frozenset[str] = frozenset(service["slug"] for service in MOCK_SERVICES)

SERVICES_TABLE = "services"
MASTERS_TABLE = "masters"
ORDERS_TABLE = "orders"
_STATUS_LABELS = {
    "new": "Ожидает ответа",
    "in_progress": "В работе",
    "completed": "Завершён",
    "cancelled": "Отменён",
}
USERS_TABLE = "users"
MESSAGES_TABLE = "messages"

_FIRST_MOCK_ORDER_ID = 101

class DemoModeError(RuntimeError):
    pass

class AuthUnavailableError(RuntimeError):
    pass

class InvalidCredentialsError(RuntimeError):
    pass

def _normalize_title(value: str) -> str:
    text = value.lower().replace("ё", "е")
    text = re.sub(r"\bпо\b", " ", text)
    text = re.sub(r"[^а-яa-z0-9 ]+", " ", text)
    return " ".join(text.split())
def _slugify(value: str) -> str:
    table = str.maketrans(
        "абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
        "abvgdeejziyklmnoprstufhccss_y_eua",
    )
    text = value.lower().translate(table)
    cleaned = [char if char.isalnum() else "-" for char in text]
    slug = "".join(cleaned)
    while "--" in slug:
        slug = slug.replace("--", "-")
    return slug.strip("-")

def _money(value: Any) -> str:
    try:
        number = int(float(value))
    except (TypeError, ValueError):
        return ""
    return f"{number:,}".replace(",", " ")

def _short_text(text: str, limit: int = 70) -> str:
    sentence = text.split(".")[0].strip()
    if len(sentence) > limit:
        sentence = sentence[: limit - 1].rstrip() + "…"
    return sentence

def _only_client(rows: list[dict[str, Any]], email: str | None) -> list[dict[str, Any]]:
    """Оставляет заявки только того клиента, чья почта передана. Без почты — пусто."""
    if not email:
        return []
    wanted = email.strip().lower()
    return [row for row in rows if str(row.get("email", "")).strip().lower() == wanted]

def _service_payload(row: dict[str, Any], master_slugs: dict[Any, str] | None = None) -> dict[str, Any] | None:
    title = str(row.get("title") or "").strip()
    slug = row.get("slug") or (_slugify(title) if title else "") or (
        f"service-{row['id']}" if row.get("id") is not None else ""
    )
    if not slug:
        return None

    description = str(row.get("description") or row.get("about") or "")
    price = row.get("price") or (f"от {_money(row['price_from'])} ₽" if row.get("price_from") is not None else "")
    master_id = row.get("master_id")
    master_slug = row.get("masterSlug") or row.get("master_slug") or ""
    if not master_slug and master_id is not None and master_slugs:
        master_slug = master_slugs.get(master_id, "")

    return {
        "slug": slug,
        "title": title,
        "short": row.get("short") or _short_text(description),
        "category": row.get("category", ""),
        "format": row.get("format") or "Онлайн, в переписке",
        "term": row.get("term") or "После обсуждения запроса",
        "price": price,
        "about": description,
        "needs": row.get("needs") or "Кратко опишите ситуацию и укажите, как с вами связаться.",
        "masterSlug": master_slug,
    }

def _master_payload(row: dict[str, Any], users: dict[Any, dict[str, Any]] | None = None) -> dict[str, Any] | None:
    user = (users or {}).get(row.get("user_id"), {})
    name = str(row.get("name") or row.get("full_name") or user.get("full_name") or "").strip()
    slug = row.get("slug") or (_slugify(name) if name else "") or (
        f"master-{row['id']}" if row.get("id") is not None else ""
    )
    if not slug:
        return None

    rating = row.get("rating", 0)
    experience = row.get("experience", row.get("experience_years", 0))
    try:
        rating_value = float(rating)
    except (TypeError, ValueError):
        rating_value = 0.0
    try:
        experience_value = int(experience)
    except (TypeError, ValueError):
        experience_value = 0

    description = str(row.get("description") or "")
    return {
        "slug": slug,
        "name": name or "Мастер",
        "specialization": row.get("specialization", ""),
        "description": description,
        "quote": row.get("quote") or (f"«{description}»" if description else ""),
        "rating": rating_value,
        "experience": experience_value,
        "price": row.get("price", ""),
        "category": row.get("category", ""),
    }

class Store:

    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()
        self._client: Any = None
        self._client_ready = False
        self._client_lock = threading.Lock()
        self._orders_lock = threading.Lock()

    @property
    def mode(self) -> str:
        return self._settings.mode

    @property
    def supabase_configured(self) -> bool:
        return self._settings.supabase_configured

    @property
    def client(self) -> Any | None:
        if not self._settings.supabase_configured:
            return None
        with self._client_lock:
            if not self._client_ready:
                self._client_ready = True
                try:
                    from supabase import ClientOptions, create_client

                    options = ClientOptions(
                        postgrest_client_timeout=self._settings.supabase_timeout,
                    )
                    self._client = create_client(
                        str(self._settings.supabase_url),
                        str(self._settings.supabase_key),
                        options,
                    )
                    logger.info(
                        "Клиент Supabase создан (таймаут %s c), запись и чтение идут в облако",
                        self._settings.supabase_timeout,
                    )
                except Exception:
                    logger.exception(
                        "Не удалось создать клиент Supabase — переходим на мок-данные"
                    )
                    self._client = None
            return self._client

    def _select(self, table: str) -> list[dict[str, Any]] | None:
        client = self.client
        if client is None:
            return None
        try:
            response = client.table(table).select("*").execute()
            rows = response.data or []
            logger.debug("Таблица %s: получено строк %s", table, len(rows))
            return list(rows)
        except Exception:
            logger.exception(
                "Не удалось прочитать таблицу %s из Supabase — отдаём мок-данные", table
            )
            return None

    def list_services(self) -> list[dict[str, Any]]:
        rows = self._select(SERVICES_TABLE)
        if rows is None:
            return [dict(service) for service in MOCK_SERVICES]
        master_slugs: dict[Any, str] = {}
        master_rows = self._select(MASTERS_TABLE) or []
        for master_row in master_rows:
            payload = _master_payload(master_row)
            if payload and master_row.get("id") is not None:
                master_slugs[master_row["id"]] = payload["slug"]
        services = [payload for row in rows if (payload := _service_payload(row, master_slugs))]
        if not services:
            logger.warning("Таблица services пуста — отдаём встроенные мок-услуги")
            return [dict(service) for service in MOCK_SERVICES]
        return services

    def get_service(self, slug: str) -> dict[str, Any] | None:
        return next((service for service in self.list_services() if service["slug"] == slug), None)

    def list_masters(self) -> list[dict[str, Any]]:
        rows = self._select(MASTERS_TABLE)
        if rows is None:
            return [dict(master) for master in MOCK_MASTERS]
        users: dict[Any, dict[str, Any]] = {}
        client = self.client
        if client is not None:
            try:
                user_rows = client.table(USERS_TABLE).select("id,email,full_name").execute().data or []
                users = {user["id"]: user for user in user_rows}
            except Exception:
                logger.exception("Не удалось прочитать таблицу users — имена мастеров будут пустыми")
        masters = [payload for row in rows if (payload := _master_payload(row, users))]
        if not masters:
            logger.warning("Таблица masters пуста — отдаём встроенных мок-мастеров")
            return [dict(master) for master in MOCK_MASTERS]
        return masters

    def get_master(self, slug: str) -> dict[str, Any] | None:
        return next((master for master in self.list_masters() if master["slug"] == slug), None)

    def create_order(self, payload: dict[str, Any]) -> int:
        row = {
            "name": payload["name"],
            "email": str(payload["email"]),
            "message": payload["message"],
            "service": payload["service"],
            "consent": bool(payload["consent"]),
        }

        client = self.client
        if client is not None:
            try:
                order_id = self._create_db_order(client, row)
                logger.info("Заявка #%s сохранена в Supabase (услуга %s)", order_id, row["service"])
                return order_id
            except Exception:
                logger.exception(
                    "Не удалось сохранить заявку в Supabase — пишем во встроенное хранилище"
                )

        order_id = self._create_mock_order(row)
        logger.info("Заявка #%s сохранена в мок-хранилище (услуга %s)", order_id, row["service"])
        return order_id

    def _create_db_order(self, client: Any, row: dict[str, Any]) -> int:
        service_rows = client.table(SERVICES_TABLE).select("id,title").execute().data or []
        wanted = _normalize_title(
            next(
                (service["title"] for service in MOCK_SERVICES if service["slug"] == row["service"]),
                row["service"],
            )
        )
        service_id = None
        for service in service_rows:
            title = _normalize_title(str(service.get("title", "")))
            if title == wanted or title.startswith(wanted) or wanted.startswith(title):
                service_id = service["id"]
                break
        if service_id is None:
            raise ValueError(f"Услуга {row['service']} не найдена в таблице services")

        user_rows = (
            client.table(USERS_TABLE)
            .select("id,email")
            .eq("email", row["email"])
            .execute()
            .data
            or []
        )
        if user_rows:
            user_id = user_rows[0]["id"]
        else:
            created_user = (
                client.table(USERS_TABLE)
                .insert({"email": row["email"], "full_name": row["name"], "role": "client"})
                .execute()
                .data
                or []
            )
            user_id = created_user[0]["id"]

        created_order = (
            client.table(ORDERS_TABLE)
            .insert({"client_id": user_id, "service_id": service_id, "status": "new"})
            .execute()
            .data
            or []
        )
        order_id = created_order[0]["id"]

        client.table(MESSAGES_TABLE).insert(
            {"order_id": order_id, "sender_id": user_id, "text": row["message"]}
        ).execute()

        return str(order_id)

    def _read_mock_orders(self) -> list[dict[str, Any]]:
        try:
            with MOCK_ORDERS_PATH.open(encoding="utf-8") as handle:
                data = json.load(handle)
        except FileNotFoundError:
            return []
        except (json.JSONDecodeError, OSError):
            logger.warning("Файл демо-заявок повреждён, начинаю с пустого списка")
            return []
        if not isinstance(data, list):
            return []
        return [row for row in data if isinstance(row, dict)]

    def _write_mock_orders(self, orders: list[dict[str, Any]]) -> None:
        temp_path = MOCK_ORDERS_PATH.with_suffix(".tmp")
        temp_path.write_text(json.dumps(orders, ensure_ascii=False, indent=2), encoding="utf-8")
        temp_path.replace(MOCK_ORDERS_PATH)

    def _create_mock_order(self, row: dict[str, Any]) -> int:
        with self._orders_lock:
            lock_path = MOCK_ORDERS_PATH.with_suffix(".lock")
            with lock_path.open("a+") as lock_file:
                if fcntl is not None:
                    fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
                try:
                    orders = self._read_mock_orders()
                    order_id = max(
                        [int(order.get("id", 0)) for order in orders] + [_FIRST_MOCK_ORDER_ID - 1]
                    ) + 1
                    orders.append({"id": order_id, **row})
                    self._write_mock_orders(orders)
                finally:
                    if fcntl is not None:
                        fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)
            return order_id

    @property
    def mock_orders(self) -> list[dict[str, Any]]:
        with self._orders_lock:
            return self._read_mock_orders()

    def list_orders(self, email: str | None = None) -> list[dict[str, Any]]:
        client = self.client
        if client is not None:
            try:
                orders = (
                    client.table(ORDERS_TABLE)
                    .select("id,client_id,service_id,status")
                    .order("id", desc=True)
                    .limit(50)
                    .execute()
                    .data
                    or []
                )
                if orders:
                    users = {
                        user["id"]: user
                        for user in (
                            client.table(USERS_TABLE)
                            .select("id,email,full_name")
                            .execute()
                            .data
                            or []
                        )
                    }
                    services = {
                        service["id"]: service
                        for service in (
                            client.table(SERVICES_TABLE).select("id,title").execute().data or []
                        )
                    }
                    messages: dict[Any, str] = {}
                    for message in (
                        client.table(MESSAGES_TABLE)
                        .select("order_id,text")
                        .execute()
                        .data
                        or []
                    ):
                        messages.setdefault(message["order_id"], message["text"])

                    rows = [
                        {
                            "id": order["id"],
                            "name": (users.get(order.get("client_id")) or {}).get("full_name") or "",
                            "email": (users.get(order.get("client_id")) or {}).get("email") or "",
                            "message": messages.get(order["id"], ""),
                            "service": (services.get(order.get("service_id")) or {}).get("title") or "",
                            "status": _STATUS_LABELS.get(str(order.get("status")), "Ожидает ответа"),
                        }
                        for order in orders
                    ]
                    return _only_client(rows, email)
                logger.info("В таблице orders пока нет строк — показываю демо-хранилище")
            except Exception:
                logger.exception("Не удалось прочитать заявки из Supabase — отдаём локальные")

        orders = self.mock_orders
        orders.reverse()
        return _only_client(orders, email)

    def login(self, email: str, password: str) -> dict[str, Any]:
        client = self.client
        if client is not None:
            try:
                response = client.auth.sign_in_with_password({"email": email, "password": password})
                user = getattr(response, "user", None)
                session = getattr(response, "session", None)
                logger.info("Успешный вход через Supabase: %s", email)
                return {
                    "email": getattr(user, "email", None) or email,
                    "mode": "supabase",
                    "access_token": getattr(session, "access_token", None),
                    "refresh_token": getattr(session, "refresh_token", None),
                    "expires_in": getattr(session, "expires_in", None),
                }
            except Exception:
                logger.warning("Supabase не пустил %s — вход в демо-режиме", email)

        logger.info("Демо-вход: %s", email)
        return {
            "email": email,
            "mode": "demo",
            "access_token": None,
            "refresh_token": None,
            "expires_in": None,
        }

def get_store() -> Store:
    return _store

_store = Store()
