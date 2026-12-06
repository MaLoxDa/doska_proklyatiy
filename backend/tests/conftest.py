"""Общие настройки тестов.

Тесты всегда идут в режиме mock: переменные Supabase принудительно пустые,
чтобы прогон не ходил в облако и не зависел от локального `.env`.
"""

from __future__ import annotations

import os
import sys
from pathlib import Path

os.environ["SUPABASE_URL"] = ""
os.environ["SUPABASE_KEY"] = ""
os.environ.setdefault("APP_ENV", "test")

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))
