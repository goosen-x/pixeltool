# <img src="public/favicon-512x512.png" alt="" width="20" height="20" style="vertical-align: middle;"/> PixelTool

<img align="right" width="400" src="public/images/readme-demo.gif" alt="PixelTool"/>

**Всё нужное под рукой**

Больше 130 бесплатных онлайн-инструментов для повседневных и рабочих задач — прямо в
браузере, без установки и регистрации.

<a href="https://pixeltool.pro"><img src="https://img.shields.io/badge/Visit pixeltool.pro-355981?style=for-the-badge&logo=virustotal&logoColor=53B5CA" alt="Website"/></a>
<a href="https://github.com/goosen-x/pixeltool/blob/main/LICENSE"><img src="https://img.shields.io/github/license/goosen-x/pixeltool?style=for-the-badge&color=53B5CA&logoColor=355981" alt="License"/></a>
<a href="https://github.com/goosen-x/pixeltool/releases"><img src="https://img.shields.io/github/v/release/goosen-x/pixeltool?style=for-the-badge&color=53B5CA&logoColor=355981" alt="Release"/></a>

[Все инструменты](https://pixeltool.pro/tools) ·
[Блог](https://pixeltool.pro/blog)

<br clear="both"/>

## Что это

Под каждую мелкую задачу — сгенерировать QR-код, посчитать проценты, сжать JSON,
выбрать случайное число — обычно приходится гуглить отдельный сайт и продираться
через рекламу. PixelTool держит такие инструменты в одном месте и открывает их
мгновенно: ничего не устанавливать, никуда не регистрироваться, файлы не
покидают браузер.

- **Разработка** — форматтеры, генераторы CSS, JWT, regex, favicon
- **Текст** — счётчики, сравнение текстов, эмодзи, транслит
- **Изображения и PDF** — сжатие, конвертация, объединение и подпись PDF
- **Рандомайзер** — случайные числа, жеребьёвка, кубик, колесо фортуны
- **Безопасность** — пароли, UUID, base64
- **Финансы** — проценты, сложный процент, НДС
- **Стройка** — кирпич, ламинат, обои
- **Здоровье**, **Математика**, **Дата и время**, **Маркетинг**, **Авто**, **Эзотерика**,
  **Развлечения**, **Утилиты** — остальное по мелочи

## Запуск проекта

Нужны Node.js 20+ и pnpm 9.9.0 (`corepack enable`, версия закреплена в `packageManager`).

```bash
git clone https://github.com/goosen-x/pixeltool
cd pixeltool
pnpm install

cp .env.example .env.local
# заполнить переменные — см. комментарии в .env.example

pnpm dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Полезные команды:

```bash
pnpm build       # production-сборка
pnpm test        # тесты (Vitest)
pnpm typecheck   # проверка типов
pnpm lint        # ESLint
pnpm check:all   # безопасность, импорты, бандл, скорость, доступность, внутренние ссылки
```

Шаблон нового инструмента со всеми правилами оформления —
[`app/tools/(widget)/_template/page.tsx`](<app/tools/(widget)/_template/page.tsx>).

## Участие в разработке

Открыт для issues и pull request'ов — нашли баг, есть идея для инструмента или
предложение по коду, welcome.

Куда отправлять правки и где их смотреть, написано в [CONTRIBUTING.md](CONTRIBUTING.md).

## Контакты

Дмитрий Борисенко —
[dmitryborisenko.msk@gmail.com](mailto:dmitryborisenko.msk@gmail.com)

## Лицензия

[MIT](LICENSE)
