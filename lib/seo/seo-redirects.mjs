// SEO Redirects Configuration
//
// Старая интернационализация (/ru/*, /en/*) была удалена — эти URL теперь 404,
// но у них накоплена поисковая история. Редиректим их на новые пути без
// языкового префикса, чтобы сохранить SEO-вес и позиции.
// Слаги инструментов/статей не менялись, поэтому достаточно снять префикс.
// statusCode: 301 (а не permanent:true → 308) — канонический «Moved
// Permanently», однозначно поддерживается Яндексом, на который завязан трафик.
export const SEO_REDIRECTS = [
	{ source: '/ru', destination: '/', statusCode: 301 },
	{ source: '/en', destination: '/', statusCode: 301 },
	{ source: '/ru/:path*', destination: '/:path*', statusCode: 301 },
	{ source: '/en/:path*', destination: '/:path*', statusCode: 301 },

	// Склейка статьи с инструментом: /blog/kalkulyator-bitkoina-v-rubli состояла
	// из 317 слов, и три её раздела («Откуда берётся курс», «Считает в обе
	// стороны», «Почему только три валюты») дословно повторяли три FAQ тула.
	// Заголовок вдобавок начинался с головной фразы инструмента — обе страницы
	// делили один запрос. Единственная уникальная деталь, про расхождение
	// агрегированного курса с ценой конкретной биржи, перенесена в FAQ.
	{
		source: '/blog/kalkulyator-bitkoina-v-rubli',
		destination: '/tools/bitcoin-calculator',
		statusCode: 301
	},

	// Пять статей пересказывали инструмент, на который ссылались: за 90 дней до
	// 24.12.2026 на все пять пришлось 2 клика из Google и ни одного из Яндекса.
	// Чего на страницах инструментов не хватало (уровни коррекции QR, пример
	// расчёта калорий, коэффициенты активности), перенесено туда.
	{
		source: '/blog/kak-sozdat-qr-kod',
		destination: '/tools/qr-generator',
		statusCode: 301
	},
	{
		source: '/blog/kak-poschitat-kalorii-i-kbju',
		destination: '/tools/calorie-calculator',
		statusCode: 301
	},
	{
		source: '/blog/px-rem-converter',
		destination: '/tools/px-rem-converter',
		statusCode: 301
	},
	{
		source: '/blog/html-xml-parser',
		destination: '/tools/html-xml-parser',
		statusCode: 301
	},
	{
		source: '/blog/proverka-javascript',
		destination: '/tools/javascript-syntax-checker',
		statusCode: 301
	},

	// Из заголовка и слага статьи про clamp() убран год: он устаревал каждый
	// январь, хотя содержание вечнозелёное. Старый URL успел проиндексироваться,
	// поэтому ведём его на новый, а не оставляем 404.
	{
		source: '/blog/css-clamp-complete-guide-2025',
		destination: '/blog/css-clamp-complete-guide',
		statusCode: 301
	},

	// Склейка дублей: две пары страниц конкурировали друг с другом за один и тот
	// же спрос. /js-validator и /javascript-syntax-checker имели буквально
	// одинаковый заголовок «JavaScript валидатор»; json-yaml-formatter дублировал
	// json-tools, чей YAML переехал туда отдельной вкладкой. Оставили сильную
	// страницу из каждой пары, слабую ведём на неё.
	{
		source: '/tools/js-validator',
		destination: '/tools/javascript-syntax-checker',
		statusCode: 301
	},
	{
		source: '/tools/json-yaml-formatter',
		destination: '/tools/json-tools',
		statusCode: 301
	},

	// Виджет перепозиционирован под «проверка html» (1071 показов/мес против 187
	// у «html дерево»): к дереву добавились W3C-валидация и анализ семантики/a11y.
	// Слаг html-tree-visualizer → html-checker, старый ведём на новый.
	{
		source: '/tools/html-tree-visualizer',
		destination: '/tools/html-checker',
		statusCode: 301
	},

	// Категория «Утилиты» получила осмысленный слаг: /tools/tools дублировал
	// сегмент и выглядел странно. Старый URL был в sitemap, ведём его на новый.
	{
		source: '/tools/tools',
		destination: '/tools/utilities',
		statusCode: 301
	},

	// js-minifier удалён: спрос на минификацию JS мизерный (<150/мес). Старый URL
	// был в sitemap — ведём на ближайший по смыслу JS-инструмент.
	{
		source: '/tools/js-minifier',
		destination: '/tools/javascript-syntax-checker',
		statusCode: 301
	},

	// Демо-пост «Интерактивные примеры кода» удалён, но страница успела
	// проиндексироваться и без редиректа отдавала 200 с заглушкой
	// «Статья не найдена» вместо настоящего 404.
	{
		source: '/blog/live-code-demo',
		destination: '/blog',
		statusCode: 301
	},

	// php-syntax-checker и mysql-syntax-checker удалены: органического спроса
	// под эти формулировки почти нет (1 и 0 показов/мес по Вордстату),
	// но оба URL были в sitemap и в очереди на переобход — ведём на категорию,
	// а не оставляем 404.
	{
		source: '/tools/php-syntax-checker',
		destination: '/tools/utilities',
		statusCode: 301
	},
	{
		source: '/tools/mysql-syntax-checker',
		destination: '/tools/utilities',
		statusCode: 301
	},

	// seo-markdown-generator удалён (нулевой спрос, см. коммит 885113b), но
	// редирект тогда не завели — Яндекс.Вебмастер до сих пор его знает и
	// получал честный 404 (найдено в отслеживании важных страниц 16.08.2026).
	{
		source: '/tools/seo-markdown-generator',
		destination: '/tools/utilities',
		statusCode: 301
	},

	// flip-text удалён 17.08.2026 как неиспользуемый демо-тул, но успел
	// проиндексироваться и получить внутренние ссылки со страниц
	// flexbox-generator и regex-tester (найдено в GSC «Проверка URL» —
	// 404, ссылающиеся страницы ещё не пересканированы) — ведём на
	// ближайший по смыслу тул той же категории «Текст» вместо 404.
	{
		source: '/tools/flip-text',
		destination: '/tools/fancy-text-generator',
		statusCode: 301
	},

	// Склейка статей с инструментами по данным GSC за 28 дней по 14.12.2026:
	// статья и тул делили один запрос, Google показывал то одну страницу, то
	// другую, и обе стояли ниже, чем стояла бы одна. «Скачать превью с ютуба»:
	// статья 719 показов на 9,4, тул 483 на 9,1. «Сколько дней до нового года»:
	// тул 114 показов, статья 30. Уникальное из статей (ручной способ через
	// адрес картинки, Shorts, «4K»; счёт в уме, расхождение сайтов, каникулы
	// 2027) перенесено в тексты и FAQ инструментов.
	{
		source: '/blog/kak-skachat-prevyu-s-youtube',
		destination: '/tools/youtube-thumbnail-downloader',
		statusCode: 301
	},
	{
		source: '/blog/skolko-dney-do-novogo-goda',
		destination: '/tools/days-until/novyy-god',
		statusCode: 301
	}
]
