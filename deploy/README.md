# Отчет по развертыванию проекта «Доска проклятий»

Основной проект: https://github.com/MaLoxDa/doska_proklyatiy

Репозиторий деплоя: https://github.com/MaLoxDa/doska-proklyatiy-deploy

## 0. Как эти репозитории связаны

Исходники фронтенда, бэкенда и тесты лежат в основном проекте. В этом репозитории —
только то, что нужно для развёртывания: `docker-compose.yml`, конфиг nginx, скриншоты и этот отчёт.

`docker-compose.yml` собирает образы из основного проекта, поэтому по умолчанию ожидает,
что он склонирован уровнем выше (папка `deploy` внутри проекта). Если репозиторий деплоя
лежит отдельно, укажите путь к проекту переменной `PROJECT_PATH`:

```
work/
  doska_proklyatiy/          основной проект (frontend, backend, .env)
  doska-proklyatiy-deploy/   этот репозиторий
```

```bash
cd doska-proklyatiy-deploy
PROJECT_PATH=../doska_proklyatiy docker compose up --build -d
```

В Windows PowerShell переменная задаётся так:
`$env:PROJECT_PATH="..\doska_proklyatiy"; docker compose up --build -d`

## 1. Схема архитектуры проекта

Архитектура построена по схеме «фронтенд и бэкенд отдельно» с обратным прокси:

`Браузер (https) -> Nginx (порт 443) -> Frontend Next.js (порт 8080) и Backend FastAPI (порт 8000) -> Supabase (облачная БД)`

## 2. Таблица сервисов

| Название сервиса | Технология | Внутренний порт | Продакшен-сервер |
| --- | --- | --- | --- |
| `frontend` | Next.js 15, React, TypeScript | 8080 | статика, её отдаёт nginx |
| `backend` | Python 3.12, FastAPI | 8000 | `uvicorn` без `--reload` |
| `nginx` | Nginx 1.27 (alpine) | 80, 443 | Nginx |
| База данных | Supabase (PostgreSQL, облако) | — | отдельного сервиса нет |

## 3. Переменные окружения и секреты

* `NEXT_PUBLIC_SITE_URL` (адрес сайта для canonical и sitemap)
* `NEXT_PUBLIC_API_URL` (адрес API, `/api`)
* `SUPABASE_URL` (адрес проекта Supabase)
* `SUPABASE_KEY` (публикуемый ключ Supabase)
* `APP_ENV` (режим работы: `production`)
* `APP_PORT` (порт приложения)
* `TAG` (тег образов в GHCR)
* `.env` (файл с реальными значениями, в репозиторий не попадает)
* `certs/*.pem`, `certs/*-key.pem` (SSL-сертификаты для Nginx)

## 4. Команды для запуска и остановки проекта

* **Запуск (с пересборкой):** `docker compose up --build -d`
* **Проверка состояния:** `docker compose ps`
* **Просмотр логов:** `docker compose logs -f`
* **Остановка:** `docker compose down`

## 5. Скриншоты

### 5.1. Вывод команды `docker compose ps`
![docker compose ps](screenshots/docker-compose-ps.png)

### 5.2. Страница проекта с замком HTTPS
![Сайт с HTTPS](screenshots/https-site.png)

### 5.3. Вкладка Network с запросом к API и заголовками
![Network API](screenshots/network-api.png)

### 5.4. Список контейнеров
![Контейнеры](screenshots/docker-ps.png)

### 5.5. Успешное выполнение workflow GitHub Actions
![GitHub Actions](screenshots/github-actions.png)

## 6. Список ошибок и способы их устранения

1. **Ошибка `open() "/run/nginx.pid" failed (13: Permission denied)`** — nginx запущен от пользователя `nginx`, а pid писался в `/run`. Исправлено своим `nginx.conf`: `pid /tmp/nginx.pid;` и временные файлы в `/tmp`.
2. **Ошибка `unknown directive "worker_processes"`** — конфиг сохранён в UTF-8 с BOM. Исправлено пересохранением файлов без BOM.
3. **Ошибка `host not found in upstream "frontend"`** — проверка `nginx -t` на этапе сборки не видит сеть compose. Исправлено: проверка конфигурации перенесена на запуск контейнера.
4. **Ошибка `cannot load certificate ... doska.localhost.pem`** — сертификаты исключены в `.dockerignore`. Исправлено: `certs` копируются в образ nginx при сборке.
5. **Контейнер `doska-frontend` перезапускался с кодом 1** — nginx слушал порт 80 от непривилегированного пользователя. Исправлено: frontend слушает 8080, внешний nginx проксирует на `frontend:8080`.
6. **Заголовок `X-Robots-Tag` дублировался** — его ставили и nginx, и FastAPI. Исправлено добавлением `proxy_hide_header X-Robots-Tag;` в nginx.
7. **`/api/health` отвечал `mode: "mock"` при заполненном `.env`** — в `docker-compose.yml` переменные `SUPABASE_URL` и `SUPABASE_KEY` были продублированы через `${SUPABASE_URL:-}`, а в окружении хоста их нет, поэтому пустые значения перекрывали `env_file`. Исправлено: переменные берутся только из `.env`, `/api/health` отвечает `mode: "supabase"`.
8. **Заявка не появлялась в «Моих заказах»** — демо-хранилище жило в памяти процесса, а uvicorn запускает два воркера: заявка, созданная в первом, не видна второму. Исправлено: хранилище пишется в файл с блокировкой, поэтому заявки видны из любого воркера.
9. **`/sitemap.xml` вёл на адреса со слешем** (`/uslugi/`) — сборка идёт с `trailingSlash: false`, и такой адрес отдавал 403 вместо 200. Исправлено: карта содержит адреса без завершающего слеша, как и `canonical` на страницах.

## 7. Что изменить для публикации на реальном сервере

1. Заменить локальный сертификат `mkcert` на Let's Encrypt (`certbot`) и настроить автопродление.
2. Привязать реальный домен вместо `*.localhost`, открыть порты 80 и 443.
3. Вернуть в `docker-compose.yml` тома для конфига nginx и сертификатов (сейчас они копируются в образ, потому что на учебной машине bind-mount папок Windows не работает).
4. Подставить реальные `SUPABASE_URL` и `SUPABASE_KEY` из панели Supabase.
5. Включить резервное копирование базы и мониторинг.
