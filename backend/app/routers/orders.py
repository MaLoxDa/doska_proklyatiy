from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, Query, status
from pydantic import EmailStr

from ..schemas import ErrorResponse, OrderCreate, OrderCreated, OrderOut
from ..store import Store, get_store

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/orders", tags=["orders"])

@router.get(
    "",
    response_model=list[OrderOut],
    summary="Заявки одного клиента",
    responses={
        422: {
            "model": ErrorResponse,
            "description": "Не передана или некорректна почта клиента",
        }
    },
)
def list_orders(
    email: EmailStr = Query(..., description="Почта клиента, чьи заявки нужно показать"),
    store: Store = Depends(get_store),
) -> list[OrderOut]:
    """Отдаёт только заявки указанной почты.

    Без параметра email эндпоинт отвечает 422: чужие заявки через него не читаются,
    иначе личный кабинет превращался бы в публичный список клиентов.
    """
    return [OrderOut(**order) for order in store.list_orders(str(email))]

@router.post(
    "",
    response_model=OrderCreated,
    status_code=status.HTTP_201_CREATED,
    summary="Отправить заявку",
    responses={
        422: {
            "model": ErrorResponse,
            "description": "Ошибка валидации (в том числе consent=false)",
        }
    },
)
def create_order(payload: OrderCreate, store: Store = Depends(get_store)) -> OrderCreated:
    order_id = store.create_order(payload.model_dump(mode="json"))
    logger.info(
        "Новая заявка #%s: услуга=%s, режим=%s", order_id, payload.service, store.mode
    )
    return OrderCreated(id=order_id, status="accepted")
