export type HttpStatusClass = '1xx' | '2xx' | '3xx' | '4xx' | '5xx'

export interface HttpStatusCode {
	code: number
	/** Название из спецификации (RFC 9110 и смежных) или от вендора */
	title: string
	/** Короткий перевод названия, по нему тоже ищут */
	ru: string
	description: string
	/** Что делать, если код вернулся при открытии сайта или запросе к API */
	hint?: string
	/** Код не из стандарта: его придумал конкретный сервер или CDN */
	vendor?: string
}

export const HTTP_STATUS_CLASS_LABELS: Record<HttpStatusClass, string> = {
	'1xx': 'Информационные',
	'2xx': 'Успешно',
	'3xx': 'Редиректы',
	'4xx': 'Ошибка клиента',
	'5xx': 'Ошибка сервера'
}

export const HTTP_STATUS_CLASSES: HttpStatusClass[] = [
	'1xx',
	'2xx',
	'3xx',
	'4xx',
	'5xx'
]

export function statusClassOf(code: number): HttpStatusClass {
	return `${Math.floor(code / 100)}xx` as HttpStatusClass
}

export const HTTP_STATUS_CODES: HttpStatusCode[] = [
	{
		code: 100,
		title: 'Continue',
		ru: 'Продолжайте',
		description:
			'Сервер получил заголовки запроса, клиент может отправлять тело запроса дальше.'
	},
	{
		code: 101,
		title: 'Switching Protocols',
		ru: 'Переключение протоколов',
		description:
			'Сервер согласился сменить протокол по запросу клиента, например на WebSocket.'
	},
	{
		code: 102,
		title: 'Processing',
		ru: 'Идёт обработка',
		description:
			'Расширение WebDAV: запрос принят и долго обрабатывается, клиенту не стоит обрывать соединение по таймауту. Устарел, сейчас почти не встречается.'
	},
	{
		code: 103,
		title: 'Early Hints',
		ru: 'Ранние подсказки',
		description:
			'Предварительные заголовки, пока сервер готовит основной ответ. Браузер по ним заранее начинает грузить стили и скрипты.'
	},
	{
		code: 200,
		title: 'OK',
		ru: 'Успешно',
		description: 'Запрос выполнен успешно, тело ответа содержит результат.'
	},
	{
		code: 201,
		title: 'Created',
		ru: 'Создано',
		description:
			'Запрос выполнен, и в результате создан новый ресурс. Типичный ответ на POST.'
	},
	{
		code: 202,
		title: 'Accepted',
		ru: 'Принято',
		description:
			'Запрос принят к обработке, но она ещё не завершена. Обычно так отвечают на запуск фоновой задачи.'
	},
	{
		code: 203,
		title: 'Non-Authoritative Information',
		ru: 'Информация не из первоисточника',
		description:
			'Запрос выполнен, но прокси между клиентом и сервером изменил ответ.'
	},
	{
		code: 204,
		title: 'No Content',
		ru: 'Нет содержимого',
		description:
			'Запрос выполнен успешно, но отвечать нечем: тело ответа пустое. Частый ответ на DELETE.'
	},
	{
		code: 205,
		title: 'Reset Content',
		ru: 'Сбросить содержимое',
		description:
			'Запрос выполнен, клиенту стоит очистить форму или сбросить представление документа.'
	},
	{
		code: 206,
		title: 'Partial Content',
		ru: 'Частичное содержимое',
		description:
			'Сервер отдал только часть файла по заголовку Range. Так работают докачка файлов и перемотка видео.'
	},
	{
		code: 207,
		title: 'Multi-Status',
		ru: 'Несколько статусов',
		description:
			'Расширение WebDAV: в теле ответа лежат отдельные статусы для нескольких ресурсов сразу.'
	},
	{
		code: 300,
		title: 'Multiple Choices',
		ru: 'Несколько вариантов',
		description:
			'У ресурса несколько представлений (например, на разных языках), клиенту нужно выбрать одно. На практике встречается редко.'
	},
	{
		code: 301,
		title: 'Moved Permanently',
		ru: 'Перемещено навсегда',
		description:
			'Ресурс окончательно переехал на новый адрес из заголовка Location. Поисковики переносят вес страницы на новый URL.'
	},
	{
		code: 302,
		title: 'Found',
		ru: 'Временно перемещено',
		description:
			'Временный редирект: сейчас ресурс отдаётся с другого адреса, но исходный URL остаётся основным.'
	},
	{
		code: 303,
		title: 'See Other',
		ru: 'Смотрите другой адрес',
		description:
			'Результат нужно забрать GET-запросом по адресу из Location. Классика после отправки формы: POST, затем 303 на страницу «Спасибо», и обновление страницы не отправит форму повторно.'
	},
	{
		code: 304,
		title: 'Not Modified',
		ru: 'Не изменялось',
		description:
			'Ресурс не изменился с прошлого запроса, браузер берёт копию из своего кэша. Это не ошибка.'
	},
	{
		code: 307,
		title: 'Temporary Redirect',
		ru: 'Временный редирект',
		description:
			'Как 302, но метод запроса менять нельзя: POST после перехода останется POST.'
	},
	{
		code: 308,
		title: 'Permanent Redirect',
		ru: 'Постоянный редирект',
		description:
			'Как 301, но метод запроса менять нельзя: POST после перехода останется POST.'
	},
	{
		code: 400,
		title: 'Bad Request',
		ru: 'Неверный запрос',
		description:
			'Сервер не смог разобрать запрос: неверный синтаксис, битый JSON, слишком длинные cookie.',
		hint: 'На сайте: очистите cookie этого сайта и обновите страницу. В API: проверьте тело и заголовки запроса.'
	},
	{
		code: 401,
		title: 'Unauthorized',
		ru: 'Не авторизован',
		description:
			'Сервер не знает, кто вы: нужно войти или передать токен. Несмотря на название, речь об аутентификации.',
		hint: 'Войдите заново. В API: проверьте заголовок Authorization и срок действия токена.'
	},
	{
		code: 402,
		title: 'Payment Required',
		ru: 'Требуется оплата',
		description:
			'Зарезервирован под платёжные системы. Некоторые сервисы отвечают им, когда закончился оплаченный лимит или подписка.'
	},
	{
		code: 403,
		title: 'Forbidden',
		ru: 'Доступ запрещён',
		description:
			'Сервер понял, кто вы, но доступ к ресурсу всё равно запрещён. Повторный вход не поможет.',
		hint: 'Посетителю: проверьте адрес, отключите VPN (часть сайтов закрыта для чужих стран). Владельцу: права на файлы, правила в .htaccess или nginx, блокировка файрвола.'
	},
	{
		code: 404,
		title: 'Not Found',
		ru: 'Не найдено',
		description:
			'По этому адресу ничего нет: страницу удалили, перенесли или в ссылке опечатка.',
		hint: 'Проверьте адрес, откройте главную страницу сайта и найдите нужное через поиск или меню.'
	},
	{
		code: 405,
		title: 'Method Not Allowed',
		ru: 'Метод не разрешён',
		description:
			'Ресурс не принимает этот HTTP-метод, например POST на адрес, который понимает только GET. Разрешённые методы перечислены в заголовке Allow.'
	},
	{
		code: 406,
		title: 'Not Acceptable',
		ru: 'Неприемлемо',
		description:
			'Сервер не может отдать ответ в формате, который клиент просит в заголовке Accept.'
	},
	{
		code: 407,
		title: 'Proxy Authentication Required',
		ru: 'Нужна авторизация на прокси',
		description:
			'Как 401, только логин требует прокси-сервер между вами и сайтом.',
		hint: 'Проверьте настройки прокси в системе или браузере, логин и пароль к нему.'
	},
	{
		code: 408,
		title: 'Request Timeout',
		ru: 'Время ожидания истекло',
		description:
			'Сервер не дождался от клиента полного запроса за отведённое время.',
		hint: 'Обновите страницу. Если повторяется, дело в медленном или нестабильном соединении.'
	},
	{
		code: 409,
		title: 'Conflict',
		ru: 'Конфликт',
		description:
			'Запрос противоречит текущему состоянию ресурса: запись уже существует или её успели изменить параллельно.'
	},
	{
		code: 410,
		title: 'Gone',
		ru: 'Удалено',
		description:
			'Ресурс был, но удалён навсегда. В отличие от 404, сервер прямо говорит, что возвращать его не будут, и поисковики быстрее выкидывают такой адрес из индекса.'
	},
	{
		code: 411,
		title: 'Length Required',
		ru: 'Нужна длина',
		description:
			'Сервер требует заголовок Content-Length, а в запросе его нет.'
	},
	{
		code: 412,
		title: 'Precondition Failed',
		ru: 'Условие не выполнено',
		description:
			'Не выполнилось условие из заголовков If-Match или If-Unmodified-Since: ресурс успели изменить.'
	},
	{
		code: 413,
		title: 'Content Too Large',
		ru: 'Слишком большой запрос',
		description:
			'Тело запроса больше лимита сервера. Частая причина: загрузка большого файла. В старых спецификациях называется Payload Too Large.',
		hint: 'Уменьшите файл. Владельцу nginx: поднимите client_max_body_size (по умолчанию 1 МБ).'
	},
	{
		code: 414,
		title: 'URI Too Long',
		ru: 'Слишком длинный адрес',
		description:
			'Адрес запроса длиннее, чем сервер готов обработать. Обычно это GET с огромной строкой параметров, которые стоило отправить через POST.'
	},
	{
		code: 415,
		title: 'Unsupported Media Type',
		ru: 'Неподдерживаемый тип данных',
		description:
			'Сервер не умеет обрабатывать формат тела запроса.',
		hint: 'В API: проверьте заголовок Content-Type, например application/json.'
	},
	{
		code: 416,
		title: 'Range Not Satisfiable',
		ru: 'Диапазон недостижим',
		description:
			'Запрошенный в заголовке Range кусок файла выходит за его пределы. Бывает при докачке файла, который на сервере уже заменили.'
	},
	{
		code: 417,
		title: 'Expectation Failed',
		ru: 'Ожидание не выполнено',
		description: 'Сервер не может выполнить требование из заголовка Expect.'
	},
	{
		code: 418,
		title: "I'm a teapot",
		ru: 'Я чайник',
		description:
			'Первоапрельская шутка 1998 года (RFC 2324): чайник отказывается варить кофе. Код зарезервирован, и некоторые сервисы отвечают им ботам.'
	},
	{
		code: 421,
		title: 'Misdirected Request',
		ru: 'Запрос не по адресу',
		description:
			'Запрос пришёл на сервер, который не обслуживает этот домен. Бывает с HTTP/2, когда несколько сайтов делят одно соединение.'
	},
	{
		code: 422,
		title: 'Unprocessable Content',
		ru: 'Данные не прошли проверку',
		description:
			'Запрос синтаксически верен, но данные не прошли проверку по смыслу: пустое обязательное поле, неверный email. Раньше назывался Unprocessable Entity.'
	},
	{
		code: 423,
		title: 'Locked',
		ru: 'Заблокировано',
		description: 'Расширение WebDAV: ресурс заблокирован для изменений.'
	},
	{
		code: 425,
		title: 'Too Early',
		ru: 'Слишком рано',
		description:
			'Сервер не стал обрабатывать запрос, пришедший до завершения TLS-рукопожатия, чтобы его нельзя было повторить злоумышленнику.'
	},
	{
		code: 426,
		title: 'Upgrade Required',
		ru: 'Нужно обновить протокол',
		description:
			'Сервер работает только по другому протоколу, нужный указан в заголовке Upgrade.'
	},
	{
		code: 428,
		title: 'Precondition Required',
		ru: 'Нужно условие',
		description:
			'Сервер требует условный запрос с If-Match, чтобы два клиента не затёрли изменения друг друга.'
	},
	{
		code: 429,
		title: 'Too Many Requests',
		ru: 'Слишком много запросов',
		description:
			'Превышен лимит запросов за период времени. Сколько ждать, сервер часто пишет в заголовке Retry-After.',
		hint: 'Подождите несколько минут и повторите. В скрипте: добавьте паузы между запросами.'
	},
	{
		code: 431,
		title: 'Request Header Fields Too Large',
		ru: 'Слишком большие заголовки',
		description:
			'Заголовки запроса больше лимита сервера. Чаще всего разрослись cookie.',
		hint: 'Очистите cookie этого сайта и обновите страницу.'
	},
	{
		code: 444,
		title: 'No Response',
		ru: 'Нет ответа',
		vendor: 'nginx',
		description:
			'Внутренний код nginx: сервер закрыл соединение, ничего не ответив. Так отсекают ботов и подозрительные запросы. Клиент видит обрыв соединения, а не сам код.'
	},
	{
		code: 451,
		title: 'Unavailable For Legal Reasons',
		ru: 'Недоступно по юридическим причинам',
		description:
			'Ресурс закрыт по требованию закона или суда. Номер отсылает к роману «451 градус по Фаренгейту».'
	},
	{
		code: 499,
		title: 'Client Closed Request',
		ru: 'Клиент закрыл соединение',
		vendor: 'nginx',
		description:
			'Внутренний код nginx: клиент не дождался ответа и оборвал соединение. Встречается в логах, а не в браузере.',
		hint: 'Владельцу: сервер отвечает слишком долго. Ищите медленные запросы к бэкенду или базе.'
	},
	{
		code: 500,
		title: 'Internal Server Error',
		ru: 'Внутренняя ошибка сервера',
		description:
			'Общая ошибка на стороне сервера без уточнения причины: что-то сломалось в его коде или настройках.',
		hint: 'Посетителю: обновите страницу через пару минут, от вас тут ничего не зависит. Владельцу: смотрите лог ошибок сервера, частые причины в .htaccess и PHP.'
	},
	{
		code: 501,
		title: 'Not Implemented',
		ru: 'Не реализовано',
		description:
			'Сервер не поддерживает функцию, нужную для запроса, например незнакомый HTTP-метод.'
	},
	{
		code: 502,
		title: 'Bad Gateway',
		ru: 'Плохой шлюз',
		description:
			'Прокси или шлюз (nginx, CDN) получил некорректный ответ от сервера за ним, либо тот вообще не ответил.',
		hint: 'Посетителю: подождите и обновите страницу. Владельцу: проверьте, запущено ли приложение за nginx (PHP-FPM, Node.js) и что в его логах.'
	},
	{
		code: 503,
		title: 'Service Unavailable',
		ru: 'Сервис недоступен',
		description:
			'Сервер временно не может обработать запрос: перегружен или на обслуживании.',
		hint: 'Подождите и повторите. Владельцу: проверьте нагрузку и лимиты хостинга.'
	},
	{
		code: 504,
		title: 'Gateway Timeout',
		ru: 'Шлюз не дождался ответа',
		description:
			'Прокси или шлюз не дождался ответа от сервера за ним за отведённое время.',
		hint: 'Посетителю: обновите страницу позже. Владельцу: ищите медленные запросы или поднимите proxy_read_timeout в nginx.'
	},
	{
		code: 505,
		title: 'HTTP Version Not Supported',
		ru: 'Версия HTTP не поддерживается',
		description: 'Сервер не поддерживает версию HTTP из запроса.'
	},
	{
		code: 507,
		title: 'Insufficient Storage',
		ru: 'Не хватает места',
		description:
			'Расширение WebDAV: на сервере закончилось место для сохранения данных.'
	},
	{
		code: 508,
		title: 'Loop Detected',
		ru: 'Обнаружен цикл',
		description:
			'Расширение WebDAV: сервер наткнулся на бесконечный цикл при обработке. Некоторые хостинги так же отвечают при превышении лимита ресурсов.'
	},
	{
		code: 511,
		title: 'Network Authentication Required',
		ru: 'Нужен вход в сеть',
		description:
			'Чтобы выйти в интернет, нужно авторизоваться в сети. Типичный случай: Wi-Fi в кафе, метро или гостинице со страницей входа.',
		hint: 'Откройте любой сайт по http:// или страницу входа сети и авторизуйтесь.'
	},
	{
		code: 520,
		title: 'Web Server Returned an Unknown Error',
		ru: 'Неизвестная ошибка сервера',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: сервер сайта вернул пустой или непонятный ответ.',
		hint: 'Владельцу: проверьте логи сервера, нет ли падений и слишком больших заголовков ответа.'
	},
	{
		code: 521,
		title: 'Web Server Is Down',
		ru: 'Сервер выключен',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: сервер сайта отказался принимать соединение.',
		hint: 'Владельцу: убедитесь, что веб-сервер запущен и файрвол не блокирует IP-адреса Cloudflare.'
	},
	{
		code: 522,
		title: 'Connection Timed Out',
		ru: 'Истекло время соединения',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: не удалось установить соединение с сервером сайта, он не ответил вовремя.',
		hint: 'Владельцу: проверьте нагрузку на сервер и правила файрвола.'
	},
	{
		code: 523,
		title: 'Origin Is Unreachable',
		ru: 'Сервер недоступен',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: до сервера сайта не доходят пакеты. Часто виноват неверный IP в DNS-записях.'
	},
	{
		code: 524,
		title: 'A Timeout Occurred',
		ru: 'Тайм-аут ответа',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: соединение установлено, но сервер не ответил за 100 секунд.',
		hint: 'Владельцу: долгие операции выносите в фон, а клиенту отвечайте сразу.'
	},
	{
		code: 525,
		title: 'SSL Handshake Failed',
		ru: 'Ошибка SSL-рукопожатия',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: не удалось договориться о шифровании с сервером сайта.'
	},
	{
		code: 526,
		title: 'Invalid SSL Certificate',
		ru: 'Неверный SSL-сертификат',
		vendor: 'Cloudflare',
		description:
			'Код Cloudflare: сертификат на сервере сайта просрочен, самоподписан или выдан на другой домен.',
		hint: 'Владельцу: продлите или перевыпустите сертификат, например через Let’s Encrypt.'
	}
]

/** Слова, которые люди добавляют к коду, но которые ничего не уточняют */
const NOISE_WORDS = new Set([
	'ошибка',
	'ошибки',
	'код',
	'кода',
	'коды',
	'ответа',
	'ответ',
	'статус',
	'http',
	'https',
	'error',
	'status',
	'code'
])

function normalize(text: string): string {
	return text.toLowerCase().replace(/ё/g, 'е')
}

/**
 * Грубое отсечение окончания, чтобы «запрещен», «редиректы» и «удалена»
 * находили «запрещён», «редирект» и «удалён».
 */
function stem(token: string): string {
	return token.length >= 6 ? token.slice(0, -2) : token
}

function tokenMatches(item: HttpStatusCode, token: string, haystack: string) {
	if (/^\d+$/.test(token)) return String(item.code).startsWith(token)
	if (/^\dxx$/.test(token)) return statusClassOf(item.code) === token
	return haystack.includes(stem(token))
}

/**
 * Поиск по справочнику: «ошибка 404», «403 forbidden», «4xx», «запрещен».
 * Каждое значимое слово должно найтись в коде, названии, переводе или описании.
 */
export function searchStatusCodes(
	query: string,
	activeClass: HttpStatusClass | null = null,
	codes: HttpStatusCode[] = HTTP_STATUS_CODES
): HttpStatusCode[] {
	const tokens = normalize(query)
		.split(/[^\p{L}\p{N}']+/u)
		.filter(token => token && !NOISE_WORDS.has(token))

	return codes.filter(item => {
		if (activeClass && statusClassOf(item.code) !== activeClass) return false
		if (tokens.length === 0) return true
		const haystack = normalize(
			[item.title, item.ru, item.description, item.vendor ?? ''].join(' ')
		)
		return tokens.every(token => tokenMatches(item, token, haystack))
	})
}
