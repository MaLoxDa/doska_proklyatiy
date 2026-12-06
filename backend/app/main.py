from __future__ import annotations

import logging
import sys
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import __version__
from .config import get_settings
from .routers import auth, health, masters, orders, services

API_PREFIX = "/api"
ROBOTS_HEADER = "X-Robots-Tag"
ROBOTS_VALUE = "noindex, nofollow"

logger = logging.getLogger("app")

def configure_logging(level: str = "INFO") -> None:
    handler = logging.StreamHandler(stream=sys.stdout)
    handler.setFormatter(
        logging.Formatter(
            fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
    )

    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(level.upper())

    logging.getLogger("httpx").setLevel(logging.WARNING)
    logging.getLogger("httpcore").setLevel(logging.WARNING)

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    logger.info(
        "Запуск «Доска проклятий» API v%s, режим=%s, cors=%s",
        __version__,
        settings.mode,
        ", ".join(settings.cors_origin_list),
    )
    if not settings.supabase_configured:
        logger.warning(
            "SUPABASE_URL / SUPABASE_KEY не заданы — работаем на встроенном мок-хранилище"
        )
    else:
        logger.info("Supabase настроен: %s", settings.supabase_url)
    yield
    logger.info("Остановка API")

FIELD_LABELS = {
    "body": "Запрос",
    "name": "Имя",
    "email": "Почта",
    "message": "Запрос",
    "service": "Услуга",
    "consent": "Согласие",
}

def _characters_word(count: object) -> str:
    """Согласует слово «символ» с числом: 1 символ, 2 символа, 10 символов."""
    try:
        number = int(count)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return "символов"
    if number % 10 == 1 and number % 100 != 11:
        return "символ"
    if 2 <= number % 10 <= 4 and not 12 <= number % 100 <= 14:
        return "символа"
    return "символов"

def _ru_message(error: dict) -> str:
    """Переводит типовые сообщения pydantic, чтобы клиент видел понятный текст."""
    message = str(error.get("msg", "Некорректное значение"))
    context = error.get("ctx") or {}
    if message.startswith("String should have at least"):
        count = context.get("min_length")
        return f"минимум {count} {_characters_word(count)}"
    if message.startswith("String should have at most"):
        count = context.get("max_length")
        return f"не больше {count} {_characters_word(count)}"
    if "not a valid email address" in message:
        return "некорректный адрес электронной почты"
    if message == "Field required":
        return "обязательное поле"
    if "valid boolean" in message:
        return "нужно подтвердить согласие"
    return message.removeprefix("Value error, ")

def _validation_detail(exc: RequestValidationError) -> tuple[str, list[dict]]:
    errors: list[dict] = []
    for error in exc.errors():
        location = [str(part) for part in error.get("loc", ()) if part not in ("body", "query")]
        field = ".".join(location) or "body"
        errors.append(
            {
                "field": field,
                "message": _ru_message(error),
                "type": error.get("type", "value_error"),
            }
        )
    detail = "; ".join(
        f"{FIELD_LABELS.get(item['field'], item['field'])}: {item['message']}" for item in errors
    )
    return detail or "Некорректные данные запроса", errors

def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title="Доска проклятий — API",
        description=(
            "API сайта эзотерических услуг «Доска проклятий». "
            "Работает в двух режимах: Supabase (если заданы SUPABASE_URL и SUPABASE_KEY) "
            "и mock (встроенные данные, когда облако не настроено)."
        ),
        version=__version__,
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
        contact={"name": "Доска проклятий", "url": "https://doska.localhost"},
        license_info={"name": "Учебный проект"},
        openapi_tags=[
            {"name": "health", "description": "Проверка доступности"},
            {"name": "services", "description": "Каталог услуг"},
            {"name": "masters", "description": "Каталог мастеров"},
            {"name": "orders", "description": "Заявки"},
            {"name": "auth", "description": "Аутентификация через Supabase"},
        ],
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Accept", "Authorization", "Content-Type"],
        expose_headers=[ROBOTS_HEADER],
        max_age=600,
    )

    @app.middleware("http")
    async def add_robots_header(request: Request, call_next):
        response = await call_next(request)
        if request.url.path.startswith(API_PREFIX):
            response.headers[ROBOTS_HEADER] = ROBOTS_VALUE
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        detail, errors = _validation_detail(exc)
        logger.info("422 %s %s — %s", request.method, request.url.path, detail)
        return JSONResponse(
            status_code=422,
            content={"detail": detail, "errors": errors},
        )

    app.include_router(health.router, prefix=API_PREFIX)
    app.include_router(services.router, prefix=API_PREFIX)
    app.include_router(masters.router, prefix=API_PREFIX)
    app.include_router(orders.router, prefix=API_PREFIX)
    app.include_router(auth.router, prefix=API_PREFIX)

    return app

app = create_app()
