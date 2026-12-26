// Публичный ID счётчика Яндекс.Метрики — не секрет, виден в HTML-коде страницы.
// Не через process.env.NEXT_PUBLIC_*: Next.js встраивает эти переменные при
// сборке в GitHub Actions, а номера счётчика там нет (см. deploy.yml).
export const YANDEX_METRIKA_ID = 110360226
