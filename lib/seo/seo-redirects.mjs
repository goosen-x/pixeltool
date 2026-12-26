// SEO Redirects Configuration
//
// Старая интернационализация (/ru/*, /en/*) была удалена — эти URL теперь 404,
// но у них накоплена поисковая история. Редиректим их на новые пути без
// языкового префикса, чтобы сохранить SEO-вес и позиции.
// Слаги инструментов/статей не менялись, поэтому достаточно снять префикс.
// statusCode: 301 (а не permanent:true → 308) — канонический «Moved
// Permanently», однозначно поддерживается Яндексом.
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

	// Пять статей пересказывали инструмент, на который ссылались. Чего на
	// страницах инструментов не хватало (уровни коррекции QR, пример расчёта
	// калорий, коэффициенты активности), перенесено туда.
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

	// Виджет перепозиционирован под «проверка html»: к дереву добавились
	// W3C-валидация и анализ семантики/a11y. Слаг html-tree-visualizer →
	// html-checker, старый ведём на новый.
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

	// js-minifier удалён. Старый URL был в sitemap, ведём на ближайший по смыслу
	// JS-инструмент.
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

	// php-syntax-checker и mysql-syntax-checker удалены, но оба URL были в
	// sitemap: ведём на категорию, а не оставляем 404.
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

	// seo-markdown-generator удалён, но поисковик его помнит: ведём на категорию,
	// а не оставляем 404.
	{
		source: '/tools/seo-markdown-generator',
		destination: '/tools/utilities',
		statusCode: 301
	},

	// Демо-тул flip-text удалён, но успел проиндексироваться и получить
	// внутренние ссылки со страниц flexbox-generator и regex-tester: ведём на
	// ближайший по смыслу тул той же категории «Текст» вместо 404.
	{
		source: '/tools/flip-text',
		destination: '/tools/fancy-text-generator',
		statusCode: 301
	},

	// Склейка статей с инструментами: статья и тул делили один запрос («скачать
	// превью с ютуба», «сколько дней до нового года»). Поисковик в таком случае
	// показывает то одну страницу, то другую, и обе стоят ниже, чем стояла бы
	// одна. Уникальное из статей перенесено в тексты и FAQ инструментов.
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
