import { Widget } from './index'
import { Braces, Code, Search, Server } from 'lucide-react'

export const javascriptWidgets: Widget[] = [
	{
		id: 'json-tools',
		searchVolume: 142097,
		icon: Braces,
		category: 'development',
		subcategory: 'javascript',
		translationKey: 'jsonTools',
		path: 'json-tools',
		gradient: 'from-orange-500 to-red-600',
		title: 'JSON: форматирование, проверка и перевод в YAML',
		metaTitle: 'JSON онлайн: форматировать, проверить, перевести в YAML',
		description:
			'Форматирование, проверка и сжатие JSON, перевод в YAML и обратно',
		useCase:
			'Разбор и правка JSON: сделать читаемым, найти синтаксическую ошибку, сжать перед отправкой, перевести в YAML и обратно',
		recommendedTools: ['base64-encoder', 'jwt-decoder', 'text-diff'],
		difficulty: 'beginner',
		updatedAt: '2026-12-11',
		tags: [
			'json',
			'json валидатор',
			'проверить json',
			'yaml',
			'формат',
			'минификация'
		],
		metaDescription:
			'Форматируйте и проверяйте JSON онлайн: читаемый вид с отступами, сжатие, разбор структуры и перевод JSON в YAML и обратно. Вставьте данные, остальное посчитается само.'
	},
	{
		id: 'regex-tester',
		searchVolume: 16655,
		icon: Search,
		category: 'development',
		subcategory: 'javascript',
		translationKey: 'regexTester',
		path: 'regex-tester',
		gradient: 'from-green-500 to-teal-600',
		title: 'Проверка регулярных выражений',
		metaTitle: 'Регулярные выражения онлайн - regex тестер с подсветкой',
		description:
			'Проверяйте регулярные выражения онлайн для JavaScript, PHP и Python: подсветка совпадений и групп захвата сразу по мере ввода.',
		recommendedTools: ['javascript-syntax-checker', 'text-diff'],
		difficulty: 'advanced',
		updatedAt: '2026-12-25',
		tags: [
			'регулярные выражения',
			'regex',
			'проверить регулярное выражение',
			'pattern',
			'match'
		],
		useCase: 'Отладка и тестирование регулярных выражений',
		metaDescription:
			'Тестер регулярных выражений для JavaScript, PHP и Python. Проверяйте и отлаживайте regex онлайн с подсветкой совпадений.'
	},
	{
		id: 'javascript-syntax-checker',
		searchVolume: 899,
		icon: Code,
		category: 'development',
		subcategory: 'javascript',
		translationKey: 'javascriptSyntaxChecker',
		path: 'javascript-syntax-checker',
		gradient: 'from-yellow-500 to-red-600',
		title: 'Проверить JavaScript: синтаксис и ошибки',
		metaTitle: 'Проверить JavaScript онлайн - синтаксис и ошибки в коде',
		description:
			'Проверьте JavaScript онлайн: найдите синтаксические ошибки в коде ES6/ES2020+ и JSX прямо в браузере, без запуска.',
		recommendedTools: ['json-tools', 'regex-tester'],
		difficulty: 'intermediate',
		updatedAt: '2026-11-28',
		tags: [
			'проверка js',
			'проверить javascript',
			'javascript ошибки',
			'js онлайн',
			'синтаксис javascript',
			'es6'
		],
		useCase: 'Проверить JavaScript-код перед выкладкой',
		metaDescription:
			'Проверить JavaScript онлайн: найдите синтаксические ошибки в JS-коде ES6/ES2020+ с поддержкой JSX. Быстрая проверка js в браузере без запуска.'
	},
	{
		id: 'http-status-codes',
		// Вордстат 22.08.2026: «коды ответов http» / «http коды ответов» и
		// смежные формулировки ≈1182/мес — нишевый разработческий справочник,
		// без вычислений, интент однозначный (нет посторонних омонимов).
		searchVolume: 1182,
		icon: Server,
		category: 'development',
		subcategory: 'javascript',
		translationKey: 'httpStatusCodes',
		path: 'http-status-codes',
		gradient: 'from-slate-500 to-zinc-700',
		title: 'Коды ответов HTTP',
		description:
			'Справочник кодов ответа HTTP на русском: что значит код и что делать при ошибке. Есть нестандартные 499 и 520–526 от nginx и Cloudflare.',
		useCase:
			'Быстро посмотреть, что означает конкретный код ответа сервера (например, 403 или 502), и чем он отличается от похожего кода',
		recommendedTools: ['json-tools', 'jwt-decoder'],
		difficulty: 'beginner',
		tags: ['http', 'status', 'codes', 'коды ответов', 'справочник', 'api'],
		metaTitle: 'Коды ответов HTTP: справочник со значениями',
		metaDescription:
			'Справочник кодов ответа HTTP на русском: значение кодов 1xx–5xx, что делать при ошибках 403, 404, 500, 502, коды nginx и Cloudflare. Поиск по номеру или слову.',
		updatedAt: '2026-12-09'
	}
]
