# Saiko Swag — публикация на Render

1. Сначала проверь в pgAdmin облачную базу: SELECT COUNT(*) FROM items; — 10 товаров.
2. Замени в своём проекте server.js, db.js и .env.example файлами из этого архива.
   Не меняй существующий .env: он по-прежнему нужен для запуска на localhost.
3. Загрузи изменённые файлы в тот же GitHub-репозиторий. .env и node_modules загружать нельзя.
4. На Render нажми New → Web Service, подключи GitHub-репозиторий.
   Language: Node; Region: Frankfurt (EU Central); Build Command: npm ci;
   Start Command: npm start; Instance Type: Free.
   Root Directory оставь пустым, если package.json находится в корне репозитория.
5. В Environment Variables добавь отдельно:
   - PUBLIC_DEPLOY = true
   - DATABASE_URL = Internal Database URL облачной БД saiko-swag-db (из её Connections)
   - ADMIN_USER = admin
   - ADMIN_PASSWORD = придумай новый уникальный пароль (минимум 12 символов).
   Никаких кавычек вокруг значений в панели Render.
   PORT Render задаст автоматически. Локальные PGHOST/PGPASSWORD сюда не нужны.
   Не публикуй DATABASE_URL и ADMIN_PASSWORD.
6. Убедись, что выбран бесплатный план, и нажми Deploy Web Service.
7. После успешного деплоя открой URL, который выдаст Render.
   - / и /catalog.html — общедоступный сайт.
   - /admin.html — браузер запросит логин и пароль администратора.
   - GET /api/messages, POST /api/products и DELETE /api/products/:id защищены.
8. Открой ссылку в приватном окне и убедись, что без пароля админка и
   /api/messages возвращают 401. Потом войди с правильным паролем, проверь товары
   и отправку тестового обращения. Не используй реальные персональные данные
   клиентов в учебном проекте.

База может перестать работать после окончания бесплатного периода. У бесплатного
веб-сервиса может быть задержка первого запуска после простоя.
Локальный режим по-прежнему работает через npm.cmd start.
