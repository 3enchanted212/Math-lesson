# Публикация урока (Netlify + GitHub), ~10 минут

1. github.com → New repository → загрузите ВСЁ содержимое этой папки (Add file → Upload files), включая папку netlify.
2. netlify.com → Add new site → Import an existing project → выберите репозиторий → Deploy.
3. Site configuration → Environment variables → добавьте ANTHROPIC_API_KEY (ключ из console.anthropic.com). Затем Deploys → Trigger deploy.
4. Откройте сайт → «AI Math Assistant» → «Режим ИИ».

Без ключа сайт работает полностью в локальном режиме. Ключ в код не вставляйте.
