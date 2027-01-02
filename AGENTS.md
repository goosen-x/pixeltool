<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Инструменты PixelTool

При создании любого нового инструмента, включая просьбу по картинке, обязательно применяй `new-tool` с начала задачи. До проектирования, изменений файлов и делегирования открой `.agents/skills/new-tool/SKILL.md` и `.agents/skills/write-tool-seo/SKILL.md`. Если агент запущен в отдельной рабочей копии без локальных навыков, найди их в основной копии через `git worktree list`. Для интерфейса используй GooseUI. Вспомогательная иллюстрация должна объяснять результат на примере, без изображения работающих кнопок и без дублирования виджета. Перед завершением проверь мобильную и широкую версии и запусти тесты страницы. При изменении существующего инструмента применяй раздел 4 `write-tool-seo` к странице целиком. Проверь 3–5 разделов и не менее 500 слов, минимум три содержательных абзаца, практический пример или историческую справку, таблицу, список, поясняющую схему с содержательным alt, три внутренние ссылки и не менее пяти разных вопросов с ответами. Для обсуждения идей и ревью весь процесс создания не нужен.
