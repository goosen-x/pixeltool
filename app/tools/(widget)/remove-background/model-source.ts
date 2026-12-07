// Откуда браузер берёт модель и wasm для @imgly/background-removal.
//
// По умолчанию библиотека качает их с staticimgly.com, а это Cloudflare.
// У российских провайдеров соединения с Cloudflare режутся примерно на 16 КБ:
// resources.json (20 КБ) ещё приходит, а каждый 4-мегабайтный кусок модели
// виснет до net::ERR_TIMED_OUT. Без VPN инструмент не работал вообще:
// прогресс стоял на месте, через пару минут выпадала общая ошибка
// (проверено 08.12.2026 headless Chrome без прокси). С нашего сервера тот же
// кусок качается меньше чем за секунду, поэтому файлы идут через свой
// маршрут model/[version]/[file]/route.ts.

// Должна совпадать с версией пакета @imgly/background-removal: имена кусков
// в resources.json привязаны к версии (проверяет тест).
export const IMGLY_DATA_VERSION = '1.7.0'

export const UPSTREAM_BASE =
	'https://staticimgly.com/@imgly/background-removal-data'

export const MODEL_PROXY_PATH = `/tools/remove-background/model/${IMGLY_DATA_VERSION}/`

const VERSION_RE = /^\d+\.\d+\.\d+$/
// Куски называются sha256-хешем содержимого, плюс сам индекс resources.json.
// Больше ничего не проксируем, чтобы маршрут не стал открытым прокси.
const FILE_RE = /^(?:resources\.json|[0-9a-f]{64})$/

export function upstreamUrl(version: string, file: string): string | null {
	if (!VERSION_RE.test(version) || !FILE_RE.test(file)) return null
	return `${UPSTREAM_BASE}/${version}/dist/${file}`
}

// Сколько примерно качается при первом запуске на CPU: модель isnet_quint8
// (44 348 940 байт) + ort-wasm-simd-threaded.wasm (11 819 815) + .mjs (25 539).
// Библиотека сообщает размер файла только после первого докачанного куска,
// поэтому без этой оценки полоса прыгала назад: сначала 33% от wasm, потом
// 7%, когда «появлялась» модель.
export const EXPECTED_DOWNLOAD_BYTES = 56_194_294

export function downloadPercent(
	parts: Iterable<{ current: number; total: number }>
): number | null {
	let current = 0
	let total = 0
	let seen = false
	for (const part of parts) {
		current += part.current
		total += part.total
		seen = true
	}
	if (!seen) return null
	const denominator = Math.max(total, EXPECTED_DOWNLOAD_BYTES)
	return Math.min(100, Math.round((current / denominator) * 100))
}
