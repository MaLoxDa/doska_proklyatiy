from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, status

from ..schemas import ErrorResponse, LoginRequest, LoginResponse
from ..store import Store, get_store

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post(
    "/login",
    response_model=LoginResponse,
    summary="Вход в личный кабинет",
    responses={
        status.HTTP_401_UNAUTHORIZED: {
            "model": ErrorResponse,
            "description": "Неверная почта или пароль",
        },
    },
)
def login(payload: LoginRequest, store: Store = Depends(get_store)) -> LoginResponse:
    session = store.login(payload.email, payload.password)
    logger.info("Вход: %s (режим %s)", payload.email, session["mode"])
    return LoginResponse(**session)
