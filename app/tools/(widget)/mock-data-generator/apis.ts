// Каталог публичных API и чистая логика инструмента — отдельно от
// компонента, чтобы покрыть тестом.

export type ApiCategory =
	| 'users'
	| 'content'
	| 'products'
	| 'geographic'
	| 'entertainment'
	| 'utilities'

export interface ApiEndpoint {
	id: string
	name: string
	description: string
	endpoint: string
	category: ApiCategory
	documentation: string
}

// Каждый адрес проверен на ответ 200 и заголовок Access-Control-Allow-Origin
// (02.12.2026): запрос идёт прямо из браузера, без CORS ответ не прочитать.
// Bored API убран — он перестал отдавать CORS-заголовок, и в браузере всегда
// падал с «Failed to fetch». Dog API переехал на dogapi.dog: старый адрес
// отвечает редиректом без CORS, браузер такой редирект не пропускает.
export const publicAPIs: ApiEndpoint[] = [
	{
		id: 'jsonplaceholder-users',
		name: 'Список пользователей',
		description: '10 тестовых пользователей с адресом, телефоном и компанией',
		endpoint: 'https://jsonplaceholder.typicode.com/users',
		category: 'users',
		documentation: 'https://jsonplaceholder.typicode.com/'
	},
	{
		id: 'randomuser',
		name: 'Случайные пользователи',
		description: '5 случайных людей с фото, email и адресом',
		endpoint: 'https://randomuser.me/api/?results=5',
		category: 'users',
		documentation: 'https://randomuser.me/documentation'
	},
	{
		id: 'jsonplaceholder-posts',
		name: 'Записи блога',
		description: '100 записей с заголовком и текстом',
		endpoint: 'https://jsonplaceholder.typicode.com/posts',
		category: 'content',
		documentation: 'https://jsonplaceholder.typicode.com/'
	},
	{
		id: 'dummyjson-quotes',
		name: 'Случайная цитата',
		description: 'Цитата на английском с автором',
		endpoint: 'https://dummyjson.com/quotes/random',
		category: 'content',
		documentation: 'https://dummyjson.com/docs/quotes'
	},
	{
		id: 'lorem-picsum',
		name: 'Изображения Lorem Picsum',
		description: '10 фото-заглушек с автором и размерами',
		endpoint: 'https://picsum.photos/v2/list?page=1&limit=10',
		category: 'content',
		documentation: 'https://picsum.photos/'
	},
	{
		id: 'advice-slip',
		name: 'Совет дня',
		description: 'Случайный короткий совет на английском',
		endpoint: 'https://api.adviceslip.com/advice',
		category: 'content',
		documentation: 'https://api.adviceslip.com/'
	},
	{
		id: 'fakestoreapi',
		name: 'Товары Fake Store',
		description: '5 товаров с ценой, категорией, картинкой и рейтингом',
		endpoint: 'https://fakestoreapi.com/products?limit=5',
		category: 'products',
		documentation: 'https://fakestoreapi.com/docs'
	},
	{
		id: 'dummyjson-products',
		name: 'Товары DummyJSON',
		description: '5 товаров с остатками, скидкой, отзывами и фото',
		endpoint: 'https://dummyjson.com/products?limit=5',
		category: 'products',
		documentation: 'https://dummyjson.com/docs/products'
	},
	{
		id: 'dummyjson-recipes',
		name: 'Рецепты DummyJSON',
		description: '5 рецептов с ингредиентами, шагами и калорийностью',
		endpoint: 'https://dummyjson.com/recipes?limit=5',
		category: 'content',
		documentation: 'https://dummyjson.com/docs/recipes'
	},
	{
		id: 'countries-dataset',
		name: 'Страны мира',
		description: 'Все страны: названия, столицы, валюты, языки (около 800 КБ)',
		endpoint:
			'https://cdn.jsdelivr.net/gh/mledoze/countries@master/dist/countries.json',
		category: 'geographic',
		documentation: 'https://github.com/mledoze/countries'
	},
	{
		id: 'open-meteo',
		name: 'Погода сейчас',
		description: 'Текущая погода в Лондоне от Open-Meteo',
		endpoint:
			'https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true',
		category: 'geographic',
		documentation: 'https://open-meteo.com/en/docs'
	},
	{
		id: 'pokemon',
		name: 'Список покемонов',
		description: '10 покемонов: имя и ссылка на подробности',
		endpoint: 'https://pokeapi.co/api/v2/pokemon?limit=10',
		category: 'entertainment',
		documentation: 'https://pokeapi.co/docs/v2'
	},
	{
		id: 'rickandmorty',
		name: 'Персонажи «Рика и Морти»',
		description: '20 персонажей сериала с картинками и пагинацией',
		endpoint: 'https://rickandmortyapi.com/api/character',
		category: 'entertainment',
		documentation: 'https://rickandmortyapi.com/documentation'
	},
	{
		id: 'chucknorris',
		name: 'Шутки о Чаке Норрисе',
		description: 'Случайная шутка на английском',
		endpoint: 'https://api.chucknorris.io/jokes/random',
		category: 'entertainment',
		documentation: 'https://api.chucknorris.io/'
	},
	{
		id: 'dog-facts',
		name: 'Факты о собаках',
		description: '5 случайных фактов на английском',
		endpoint: 'https://dogapi.dog/api/v2/facts?limit=5',
		category: 'entertainment',
		documentation: 'https://dogapi.dog/docs/api-v2'
	},
	{
		id: 'cat-facts',
		name: 'Факты о кошках',
		description: '5 фактов на английском с пагинацией',
		endpoint: 'https://catfact.ninja/facts?limit=5',
		category: 'entertainment',
		documentation: 'https://catfact.ninja/'
	},
	{
		id: 'jsonplaceholder-todos',
		name: 'Список задач',
		description: '10 задач с отметкой «выполнено»',
		endpoint: 'https://jsonplaceholder.typicode.com/todos?_limit=10',
		category: 'utilities',
		documentation: 'https://jsonplaceholder.typicode.com/'
	},
	{
		id: 'httpbin',
		name: 'Эхо запроса (httpbin)',
		description: 'Возвращает заголовки и IP вашего же запроса',
		endpoint: 'https://httpbin.org/get',
		category: 'utilities',
		documentation: 'https://httpbin.org/'
	}
]

export const categoryOrder: ApiCategory[] = [
	'users',
	'content',
	'products',
	'geographic',
	'entertainment',
	'utilities'
]

export const categoryLabels: Record<ApiCategory, string> = {
	users: 'Пользователи',
	content: 'Контент',
	products: 'Товары',
	geographic: 'География',
	entertainment: 'Развлечения',
	utilities: 'Утилиты'
}

/**
 * Список под выбранной вкладкой. Пока строка поиска пуста — API этой
 * категории; когда в ней что-то есть — совпадения по всему каталогу.
 * Раньше поиск шёл только внутри открытой вкладки: «погода» на вкладке
 * «Пользователи» давала «Ничего не найдено», хотя такой API есть.
 */
export function filterApis(
	apis: ApiEndpoint[],
	category: ApiCategory,
	query: string
): ApiEndpoint[] {
	const q = query.trim().toLowerCase()
	if (!q) return apis.filter(api => api.category === category)
	return apis.filter(api =>
		[api.name, api.description, api.endpoint, categoryLabels[api.category]]
			.join(' ')
			.toLowerCase()
			.includes(q)
	)
}

/** Размер ответа по-русски: «812 Б», «5,51 КБ», «769,38 КБ». */
export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} Б`
	const units = ['КБ', 'МБ', 'ГБ']
	let value = bytes / 1024
	let i = 0
	while (value >= 1024 && i < units.length - 1) {
		value /= 1024
		i++
	}
	const rounded = Math.round(value * 100) / 100
	return `${String(rounded).replace('.', ',')} ${units[i]}`
}

/**
 * Понятное сообщение вместо «HTTP error! status: 503» и «Failed to fetch»,
 * которые раньше выводились как есть, по-английски.
 */
export function describeFetchError(error: unknown, status?: number): string {
	if (error instanceof DOMException && error.name === 'TimeoutError') {
		return 'Сервис не ответил за 15 секунд. Попробуйте ещё раз или выберите другой API.'
	}
	if (status === 429) {
		return 'Сервис ответил 429: слишком много запросов. Подождите минуту и загрузите заново.'
	}
	if (status !== undefined && status >= 500) {
		return `Сервис временно не работает (ошибка ${status}). Это сбой на его стороне, попробуйте позже.`
	}
	if (status !== undefined) {
		return `Сервис ответил ошибкой ${status}.`
	}
	if (error instanceof SyntaxError) {
		return 'Сервис ответил не JSON. Откройте адрес в новой вкладке, чтобы посмотреть, что он вернул.'
	}
	return 'Не удалось связаться с сервисом. Проверьте интернет; если не помогло, сервис может быть недоступен или заблокирован блокировщиком рекламы, VPN или сетью.'
}

/** Сколько символов JSON выводим на страницу. Больше браузер рисует с задержкой. */
export const PREVIEW_CHARS = 60_000

export function previewJson(
	text: string,
	limit = PREVIEW_CHARS
): { text: string; truncated: boolean } {
	if (text.length <= limit) return { text, truncated: false }
	const cut = text.lastIndexOf('\n', limit)
	return { text: text.slice(0, cut > 0 ? cut : limit), truncated: true }
}
