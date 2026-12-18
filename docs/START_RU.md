# Как запустить Saikō Swag

1. Распакуй архив. Открой полученную папку (ту, где находятся package.json и server.js) в VS Code.
2. Открой pgAdmin, зайди в PostgreSQL. Нажми правой кнопкой на Databases → Create → Database. Название: saiko_swag. Если база уже есть, используй её.
3. Выбери именно saiko_swag → Query Tool. Открой database/schema.sql, нажми F5. Затем открой database/seed.sql, снова F5. Если ранее уже запускал старый seed, дополнительно выполни database/upgrade_from_midterm.sql.
4. В терминале VS Code (PowerShell) выполни:

```powershell
npm install
Copy-Item .env.example .env
```

5. Открой появившийся файл .env. Поменяй PGPASSWORD на пароль, который указал при установке PostgreSQL. PGUSER обычно postgres. Не загружай .env в GitHub.
6. Запусти:

```powershell
npm start
```

7. Открой http://localhost:3000 — главная. http://localhost:3000/admin.html — админка. Не закрывай терминал, пока сайт работает.

Если появляется Cannot connect to PostgreSQL: проверь, что PostgreSQL запущен, база называется saiko_swag, и пароль/порт в .env правильные.

## Перед сдачей

- Заменить старые файлы в том же GitHub-репозитории новым содержимым архива, не создавая новый репозиторий. Старые страницы в корне, старую папку js/data, и старые schema.sql/seed.sql удалить, если они остались: новые страницы теперь в public/.
- Убедиться, что .env и node_modules не попали на GitHub, а .env.example присутствует.
- Проверить, что сайт работает на localhost. GitHub Pages не запустит сервер и PostgreSQL.
- В README сверить реальные замечания преподавателя и распределение работы между участниками.
- Презентация для защиты: docs/presentation.pdf. План выступления: docs/defense.md.
