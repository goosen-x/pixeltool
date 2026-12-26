# Выкладка PixelTool

Сайт собирает и выкладывает GitHub Actions (`.github/workflows/deploy.yml`) после push в `main` или `dev`. Последнее слово за сервером goosen: там стоит скрипт `/root/pixeltool/ci/deploy.sh`, его копия лежит рядом в `goosen-deploy.sh`.

| Ветка  | Адрес                         | Контейнер                             | Переменные на сервере             | База                   |
| ------ | ----------------------------- | ------------------------------------- | --------------------------------- | ---------------------- |
| `main` | https://pixeltool.pro         | `pixeltool`, 127.0.0.1:3000           | `/root/pixeltool/.env.production` | `pixeltool-db`         |
| `dev`  | https://preview.pixeltool.pro | `pixeltool-preview`, 172.25.0.10:3000 | `/root/pixeltool-preview/.env`    | `pixeltool-preview-db` |

Как править сайт, написано в [CONTRIBUTING.md](../CONTRIBUTING.md).

## Кто что может

- В `dev` отправляет любой, у кого есть доступ к репозиторию.
- В `main` чужая правка попадает только запросом на слияние, который подтвердил Дмитрий. Так настроено правило ветки (Settings → Rules), владельца кода называет `.github/CODEOWNERS`. Сам Дмитрий и роботы Goose Radar отправляют в `main` напрямую.
- Остальные ветки и метки создают и меняют только они. Для чужих черновиков открыта приставка `evgen/`. Без этого согласие обходится сбоку: ветку `Main` компьютер Mac примет за `main`, метка `origin/main` её перекроет, и ночной робот отправит чужой код от имени Дмитрия. А в чужую ветку можно дописать коммит перед самым слиянием.
- В секретах репозитория один ключ, `DEPLOY_KEY`. Он умеет только попросить сервер о выкладке. Пароли, токены и доступ к базе лежат на сервере, в GitHub их нет: секреты репозитория может прочитать каждый, у кого есть доступ на запись.

Как вливать:

- чужой запрос: Files changed → Approve → Merge pull request. Обход правил (галочка в форме слияния или `--admin`) для чужих запросов не нужен: с ним пройдёт и коммит, добавленный в последнюю секунду;
- свой запрос GitHub подтвердить не даёт, поэтому он идёт в обход, но только на проверенном коммите: `gh pr merge <номер> --merge --admin --match-head-commit <коммит>`.

Сервер не верит тому, что ему прислали, и сам спрашивает у GitHub, что это за запуск. На сайт выкладывается только запуск `main`, который отправил и запустил `goosen-x`, и только пока правила включены. Образ берётся по отпечатку, который эта же сборка записала в имя артефакта `image-…`. Метка в реестре ничего не решает.

Код в `dev` никто не смотрел, поэтому превью отделено от сайта. Его сеть не выходит наружу, ключей у него нет, на диск оно не пишет, а при нехватке памяти система остановит его первым. База превью лежит в памяти: после перезапуска она пустая, таблицы сайт создаёт сам.

## Что происходит при выкладке

Рядом с рабочим контейнером поднимается кандидат на порту 3001. Он должен ответить на `/api/health` (приложение работает, база доступна, версия та самая) и отдать несколько страниц. Потом старый контейнер останавливается, на его место встаёт новый, это пара секунд. Если новый не поднялся или сам скрипт остановили посреди дела, он возвращает старый и следит, что тот отвечает. Не успеет только при внезапной перезагрузке сервера: тогда старый контейнер поднимает следующая выкладка или первая команда из раздела «Если Actions недоступен». У превью кандидата нет, старый контейнер сразу меняется на новый: так на сервере хватает памяти. Если на диске меньше 15 ГБ или образ занимает больше 4 ГБ, скрипт отказывается и ничего не меняет. Журнал неудачной версии сайта остаётся на сервере в `/root/pixeltool/ci/failed.log`: репозиторий открыт, и вывод Actions видят все.

После переключения `scripts/check-environment.mjs` проверяет сайт снаружи. Если красная именно эта проверка, новая версия уже работает, и откатывать её надо руками.

Потом `dev` догоняет `main`. Если правки разошлись, задание пишет предупреждение, и слить их надо руками.

О новых страницах поисковикам сообщает Goose Radar, раз в час.

## Как откатить

Сначала вернуть сайт. Actions → Deploy → последний хороший запуск ветки `main` → «Выкладка» → Re-run job. Образ уже собран, хватит минуты. Перезапустить можно запуск не старше 30 дней. У запусков до слияния №26 нет отпечатка образа, их версию возвращают командами ниже.

Потом вернуть код: `git revert -m 1 <коммит слияния>` в `main`. Без этого плохая версия вернётся ночью вместе с первой же статьёй роботов. Перед следующим релизом этот revert надо отменить ещё одним `git revert`, иначе изменения в `main` не вернутся.

Базу откат не трогает: `lib/db/schema.sql` только добавляет таблицы и колонки.

### Если Actions недоступен

Три последние версии сайта лежат на самом сервере с метками `site-<коммит>`. Метки `preview-…` на сайт не ставьте: это непроверенный код из `dev`.

```sh
docker ps -a --filter name=pixeltool # есть pixeltool-previous? Тогда хватит: docker stop pixeltool; docker start pixeltool-previous
docker images 'ghcr.io/goosen-x/pixeltool:site-*' --format '{{.Tag}} {{.CreatedSince}}' # новые сверху
docker stop pixeltool && docker rename pixeltool pixeltool-broken
docker run -d --name pixeltool --pull never --restart unless-stopped --network pixeltool-net \
  --env-file /root/pixeltool/.env.production -p 127.0.0.1:3000:3000 ghcr.io/goosen-x/pixeltool:site-<коммит>
```

## Как поменять скрипт или переменные

Правка `goosen-deploy.sh` в репозитории на сервере ничего не меняет. Порядок такой: правка, `python3 deploy/goosen-deploy.test.py`, слияние в `main`, потом

```sh
scp deploy/goosen-deploy.sh goosen:/root/pixeltool/ci/deploy.sh
```

Выкладке, которая идёт в эту минуту, замена не мешает: скрипт читается целиком до первого шага.

Переменные сайта правятся прямо в `/root/pixeltool/.env.production` и начинают действовать со следующей выкладки. Чтобы применить сразу, перезапустите последнее задание «Выкладка» ветки `main`.

## Если настраивать заново

1. DNS: A-запись `preview.pixeltool.pro` на адрес goosen.
2. Сеть и база превью, команды ниже. Перед ними в `/root/pixeltool-preview` нужны три файла: `db.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`), `site.sql` (роль `site` без прав суперпользователя и передача ей базы и схемы `public`, владелец файла 70:70) и `.env` для самого превью со строкой `DATABASE_URL` под этой ролью.
3. `nginx-pixeltool-preview.conf` в `/etc/nginx/sites-available/preview.pixeltool.pro.conf`. Сначала включается только блок с портом 80, потом `certbot certonly --webroot -w /var/www/pixeltool-preview -d preview.pixeltool.pro --deploy-hook 'systemctl reload nginx'`, потом весь файл.
4. Ключ `ssh-keygen -t ed25519`. Открытая часть в `authorized_keys` одной строкой с началом `restrict,command="/root/pixeltool/ci/deploy.sh"`, закрытая в секрет репозитория `DEPLOY_KEY`.
5. Четыре правила в Settings → Rules, в обход каждого идут администратор и ключ роботов Goose Radar (Deploy keys):
   - `main`: запрос на слияние, одно подтверждение, согласие владельца кода, подтверждение нужно и последней отправке, запрет удаления и перезаписи истории;
   - `dev`: запрет удаления и перезаписи истории;
   - все остальные ветки, кроме `evgen/**/*`: запрет создания, изменения и удаления;
   - все метки: то же самое.
6. Окружения GitHub: `Production` только для ветки `main`, `Preview` только для `dev`.

```sh
cd /root/pixeltool-preview
docker network create --internal --subnet 172.25.0.0/24 --ip-range 172.25.0.128/25 pixeltool-preview
docker run -d --name pixeltool-preview-db --restart unless-stopped --network pixeltool-preview \
  --env-file db.env -e POSTGRES_INITDB_ARGS=--wal-segsize=1 \
  --user 70:70 --cap-drop ALL --security-opt no-new-privileges --read-only \
  --memory 256m --memory-swap 256m --cpus 0.5 --pids-limit 100 --oom-score-adj 800 \
  --tmpfs /var/lib/postgresql/data:size=160m,uid=70,gid=70,mode=700 --tmpfs /tmp:size=16m --tmpfs /var/run/postgresql:size=1m,uid=70,gid=70 \
  -v /root/pixeltool-preview/site.sql:/docker-entrypoint-initdb.d/site.sql:ro --log-opt max-size=10m --log-opt max-file=2 \
  postgres:16-alpine -c shared_buffers=32MB -c max_connections=40 -c min_wal_size=5MB -c max_wal_size=32MB
```
