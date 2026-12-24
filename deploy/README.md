# Выкладка PixelTool

Сайт выкладывает GitHub Actions (`.github/workflows/deploy.yml`) после push в
`main` или `dev`. На сервере goosen работает `scripts/deploy-container.sh`.

| Ветка  | Адрес                         | Контейнер           | Порт (у кандидата) | Переменные на сервере         | База                |
| ------ | ----------------------------- | ------------------- | ------------------ | ----------------------------- | ------------------- |
| `main` | https://pixeltool.pro         | `pixeltool`         | 3000 (3001)        | `~/pixeltool/.env.production` | `pixeltool`         |
| `dev`  | https://preview.pixeltool.pro | `pixeltool-preview` | 3002 (3003)        | `~/pixeltool/.env.preview`    | `pixeltool_preview` |

`.env.production` пишется заново из секретов репозитория на каждой выкладке,
править его на сервере бесполезно. `.env.preview` лежит только на сервере, в нём
одна строка с `DATABASE_URL`.

## Как выложить

1. Ветка от `dev`, PR в `dev`. GitHub проверит типы, линтер и тесты, соберёт
   образ.
2. После слияния изменения минут через пять появятся на превью. Там их и
   смотреть.
3. Релиз: PR из `dev` в `main`, слить кнопкой «Create a merge commit». После
   squash история `dev` и `main` разойдётся, и следующий релиз придётся
   разбирать руками.

Роботы Goose Radar пушат статьи прямо в `main`, мимо превью. Проверки теперь
идут и для них: красный линтер или упавший тест остановит выкладку, сайт
останется на старой версии.

На сервере рядом с рабочим контейнером поднимается кандидат. Он должен ответить
на `/api/health` (приложение работает, база доступна, версия та самая) и отдать
несколько страниц. Потом старый контейнер останавливается, на его место встаёт
новый. Сайт в этот момент недоступен несколько секунд, так было и раньше. Если
новый не поднялся, скрипт сам возвращает старый.

После переключения `scripts/check-environment.mjs` проверяет сайт снаружи, и на
проде уходит IndexNow. Если красная именно эта проверка, сайт уже на новой
версии, откатывать её надо руками.

## Как откатить

Сначала вернуть сайт. Actions → Deploy → последний хороший запуск → «Выкладка» →
Re-run job. Образ уже собран, хватит пары минут. Перезапустить можно запуск не
старше 30 дней.

Без GitHub то же самое делается из папки проекта:

```sh
# что лежит на сервере, новые сверху
ssh goosen "docker images ghcr.io/goosen-x/pixeltool --format '{{.CreatedSince}}  {{.Tag}}'"
# выложить нужную версию
ssh goosen 'DEPLOY_ENV=production IMAGE=ghcr.io/goosen-x/pixeltool TAG=<тег> sh -s' < scripts/deploy-container.sh
```

Для превью нужны `DEPLOY_ENV=preview` и тег с `preview-`. Если другая выкладка
ещё идёт, команда ждёт её до пяти минут.

Потом вернуть код в `main`: `git revert -m 1 <коммит слияния>`. Без этого плохая
версия вернётся ночью, вместе с первой же статьёй роботов. Перед следующим
релизом этот revert надо отменить ещё одним `git revert`, иначе изменения в
`main` не вернутся.

На сервере лежат 5 последних образов каждого окружения, в ghcr.io лежат все.
Вернуться можно к любой версии, которую выложила эта схема. Более старые она не
поднимет, у них нет `/api/health`. Базу откат не трогает: `lib/db/schema.sql`
только добавляет таблицы и колонки.

Первая выкладка прода по новой схеме откатывается иначе. Actions → последний
запуск в `main` до слияния → Re-run all jobs. GitHub заново соберёт прежний код
и выложит его прежним способом, это около четырёх минут. Одно задание `deploy`
перезапускать нельзя, оно возьмёт образ `latest`, а там уже новая версия. Потом
`git revert -m 1 <коммит слияния>` в `main`, он вернёт и старый `deploy.yml`.

Если выкладка оборвалась посреди переключения и сайт лежит, её надо
перезапустить, скрипт сам уберёт остатки. Быстрее вернуть старый контейнер, он
остановлен и переименован:

```sh
ssh goosen "flock -w 300 ~/pixeltool/.deploy-production.lock sh -c '
  if docker inspect pixeltool-previous >/dev/null; then
    docker rm -f pixeltool
    docker rename pixeltool-previous pixeltool
  fi
  docker start pixeltool'"
```

Отмена запуска в GitHub не останавливает скрипт на сервере. Пока он работает,
команда ждёт, но не дольше пяти минут. Если `pixeltool-previous` уже нет, она
только запустит `pixeltool`.

## Чем превью отличается от прода

- Закрыто от поиска. Заголовок `X-Robots-Tag` и `robots.txt` отдаёт nginx
  (`deploy/nginx-pixeltool-preview.conf`), canonical и sitemap ведут на само
  превью.
- Нет Метрики и рекламы, их отключает сборка с `DEPLOY_ENV=preview`.
- Нет ключей Telegram и почты. Формы работают, но заявки и отзывы остаются в
  базе превью. IndexNow не отправляется.
- Случайный фильм отвечает ошибкой, пока в `.env.preview` нет
  `KINOPOISK_API_KEY`.
- Контейнеру дано 512 МБ памяти, у прода лимита нет.

## Чтобы dev не отставала

Статьи попадают в `main` каждую ночь, поэтому `dev` отстаёт, даже если её никто
не трогает. Догнать перед началом работы можно одной командой:

```sh
git fetch origin && git push origin origin/main:dev
```

Она сработает, если в `dev` нет невыпущенных коммитов. Если есть, `main`
вливается в `dev` обычным `git merge`.

Чтобы не помнить об этом, в конец `deploy.yml` можно добавить задачу. После
каждой удачной выкладки прода она двигает `dev` на `main`, а при своих коммитах
в `dev` вливает `main` туда. На конфликте задача краснеет, тогда слить надо
руками. Превью от неё не пересобирается: push с `GITHUB_TOKEN` не запускает
другие workflow.

```yaml
sync-dev:
  name: dev догоняет main
  if: github.ref == 'refs/heads/main'
  needs: deploy
  runs-on: ubuntu-latest
  permissions:
    contents: write
  steps:
    - env:
        GH_TOKEN: ${{ github.token }}
      run: |
        gh api -X PATCH "repos/$GITHUB_REPOSITORY/git/refs/heads/dev" -f sha="$GITHUB_SHA" ||
          gh api "repos/$GITHUB_REPOSITORY/merges" -f base=dev -f head=main
```

## Разовая настройка

Проду эти шаги не нужны, без них не поднимется только превью. Делать по порядку,
до первого push в `dev`.

1. DNS: A-запись `preview.pixeltool.pro` на адрес goosen.

2. База и `.env.preview`, на goosen:

   ```sh
   PW=$(openssl rand -hex 24)
   docker exec -i pixeltool-db psql -U pixeltool -d postgres -v ON_ERROR_STOP=1 <<SQL &&
   CREATE ROLE pixeltool_preview LOGIN PASSWORD '$PW';
   CREATE DATABASE pixeltool_preview OWNER pixeltool_preview;
   SQL
   (umask 077; echo "DATABASE_URL=postgresql://pixeltool_preview:$PW@pixeltool-db:5432/pixeltool_preview" > ~/pixeltool/.env.preview)
   ```

   Таблицы сайт создаст сам при первом запросе.

3. nginx и сертификат. Сначала включается только блок с портом 80: пока
   сертификата нет, второй блок не пройдёт `nginx -t`.

   ```sh
   scp deploy/nginx-pixeltool-preview.conf goosen:/etc/nginx/sites-available/preview.pixeltool.pro.conf
   ```

   Дальше на goosen:

   ```sh
   cd /etc/nginx
   mkdir -p /var/www/pixeltool-preview
   sed '/^}/q' sites-available/preview.pixeltool.pro.conf > sites-enabled/preview-acme.conf
   nginx -t && systemctl reload nginx
   certbot certonly --webroot -w /var/www/pixeltool-preview -d preview.pixeltool.pro --deploy-hook 'systemctl reload nginx'
   rm sites-enabled/preview-acme.conf
   ln -sf /etc/nginx/sites-available/preview.pixeltool.pro.conf sites-enabled/
   nginx -t && systemctl reload nginx
   ```

4. Ветка `dev`. Она стоит с сентября 2025 года, `main` ушла вперёд на 1109
   коммитов. Своих коммитов у `dev` 33, и все они уже есть в `main` под другими
   номерами. Обычное слияние даст конфликты в 149 файлах и ничего нового,
   поэтому ветку проще один раз переставить, а старую оставить тегом:

   ```sh
   git fetch origin
   git cherry origin/main origin/dev | grep '^+' # пусто: в main есть всё, что было в dev
   git push origin origin/dev:refs/tags/archive/dev-2025-09
   git push --force-with-lease=dev:b75c0f5d5a6dc91d3f28cd88146ad0a290bf92db origin ci/preview-rollback:dev
   ```

   Последний push выложит превью. Когда оно проверено, PR из `dev` в `main`
   станет первой выкладкой прода по новой схеме.
