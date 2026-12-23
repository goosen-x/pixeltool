import { Widget } from './index'
import { FileCode, FileImage, GitBranch, Globe } from 'lucide-react'

export const htmlWidgets: Widget[] = [
	{
		id: 'html-tree',
		searchVolume: 1071,
		icon: GitBranch,
		category: 'development',
		subcategory: 'html',
		translationKey: 'htmlTree',
		path: 'html-checker',
		gradient: 'from-purple-500 to-indigo-500',
		title: 'Проверка HTML: ошибки, валидность и структура',
		metaTitle: 'Проверка HTML онлайн: код на ошибки, валидность, дерево',
		description:
			'Проверка HTML на ошибки: W3C, семантика, доступность, отчёт в PDF',
		useCase:
			'Проверка HTML-кода на ошибки: валидация W3C, семантика и доступность, структура тегов и заголовков по коду, ссылке или файлу',
		recommendedTools: [
			'css-specificity',
			'html-xml-parser',
			'flexbox-generator',
			'http-status-codes'
		],
		difficulty: 'intermediate',
		tags: ['html', 'проверка', 'валидатор', 'линтинг', 'ошибки', 'дерево'],
		metaDescription:
			'Проверить HTML-код на ошибки онлайн: валидатор W3C и линтинг разметки, семантика, доступность, порядок заголовков. Вставьте код, адрес или файл - оценка по категориям и отчёт в PDF.',
		updatedAt: '2026-12-01'
	},
	{
		id: 'html-xml-parser',
		searchVolume: 670,
		icon: FileCode,
		category: 'development',
		subcategory: 'html',
		translationKey: 'htmlXmlParser',
		path: 'html-xml-parser',
		gradient: 'from-amber-500 to-orange-600',
		title: 'Форматирование HTML и XML онлайн',
		metaTitle: 'Форматировать HTML и XML онлайн: beautify и минификация',
		description: 'Форматирование и минификация HTML и XML с подсветкой ошибок',
		useCase:
			'Привести HTML или XML в читаемый вид с отступами или сжать минификацией. Всё в браузере, результат появляется сразу',
		recommendedTools: ['html-tree', 'json-tools', 'javascript-syntax-checker'],
		difficulty: 'intermediate',
		updatedAt: '2026-07-15',
		tags: ['html', 'xml', 'форматирование', 'beautify', 'минификация'],
		metaDescription:
			'Форматировать HTML и XML онлайн: beautify с отступами или минификация в одну строку. Вставьте код - результат сразу, работает в браузере, ничего не отправляется на сервер.'
	},
	{
		id: 'favicon-generator',
		searchVolume: 5945,
		icon: FileImage,
		category: 'development',
		subcategory: 'html',
		translationKey: 'faviconGenerator',
		path: 'favicon-generator',
		gradient: 'from-blue-500 to-purple-600',
		title: 'Фавикон: сделать favicon.ico из картинки',
		metaTitle: 'Favicon онлайн: сделать favicon.ico и подключить его',
		description:
			'Из PNG, JPG, SVG или WebP: favicon.ico, PNG всех размеров и код для <head>',
		useCase:
			'Сделать иконку сайта: получить favicon.ico, набор PNG под браузеры и мобильные, узнать каким тегом это подключается',
		recommendedTools: ['color-converter', 'image-size-checker', 'html-tree'],
		difficulty: 'beginner',
		updatedAt: '2026-12-22',
		tags: [
			'favicon',
			'фавикон',
			'ico',
			'png в ico',
			'ico конвертер',
			'иконка сайта',
			'иконка для сайта'
		],
		metaDescription:
			'Сделайте фавикон онлайн: конвертер PNG и JPG в настоящий favicon.ico плюс PNG всех размеров одним архивом. Готовый код link rel icon для вставки в head.'
	},
	{
		id: 'opengraph-validator',
		searchVolume: 1207,
		path: 'opengraph-validator',
		translationKey: 'openGraphValidator',
		icon: Globe,
		gradient: 'from-blue-500 to-purple-600',
		category: 'development',
		subcategory: 'html',
		title: 'Превью ссылки: проверка Open Graph для соцсетей',
		metaTitle: 'Превью ссылки онлайн: проверить Open Graph и og:image',
		description:
			'Превью ссылки для Telegram и соцсетей, разбор тегов Open Graph',
		tags: [
			'превью ссылки',
			'предпросмотр ссылок',
			'open graph',
			'og image',
			'og картинка',
			'соцсети'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-22',
		useCase:
			'Проверить и настроить превью ссылки в соцсетях: Open Graph, og:image, предпросмотр для Telegram, Facebook, Twitter и WhatsApp',
		metaDescription:
			'Превью и предпросмотр ссылки онлайн: как страница выглядит при репосте в Telegram, Facebook и Twitter. Разбор Open Graph и og:image плюс готовые теги для вставки.',
		recommendedTools: [
			'html-tree',
			'favicon-generator',
			'utm-builder',
			'http-status-codes'
		]
	}
]
