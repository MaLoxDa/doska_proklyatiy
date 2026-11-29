# Скриншоты к отчёту по деплою

Все картинки, на которые ссылается отчёт (`../doska-proklyatiy-deploy/README.md`, раздел 5).
Файл кладётся в эту папку с точно таким именем — и он сразу появляется в отчёте.

| Файл | Что на нём должно быть |
| --- | --- |
| `docker-compose-ps.png` | вывод `docker compose ps` (три сервиса запущены) |
| `https-site.png` | сайт `https://doska.localhost` в браузере, **виден замок** в адресной строке |
| `network-api.png` | F12 → Network → запрос `services` (`/api/services`) → заголовки ответа с `x-robots-tag` |
| `docker-ps.png` | вывод `docker ps` с контейнерами `doska-*` и портами |
| `github-actions.png` | зелёный прогон workflow в GitHub → Actions |

Дополнительные картинки (на них отчёт не ссылается, можно не трогать):
`docker-compose-logs.png`, `nginx-response-headers.png`, `doska.localhost_*.png` — снимки всех страниц сайта.
