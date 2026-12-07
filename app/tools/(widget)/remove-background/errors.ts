// Текст ошибки под конкретную причину. Раньше на всё была одна фраза
// «попробуйте другой файл», хотя чаще ломалась загрузка модели, и другой
// файл тут не помогал.

const HEIC_RE = /\.(heic|heif)$/i

export function isHeic(file: Pick<File, 'name' | 'type'>): boolean {
	return /image\/hei[cf]/i.test(file.type) || HEIC_RE.test(file.name)
}

export interface ProcessingError {
	text: string
	// С HEIC и при нехватке памяти повтор с тем же файлом ничего не даст.
	canRetry: boolean
}

export function describeError(
	error: unknown,
	file: Pick<File, 'name' | 'type'>
): ProcessingError {
	if (isHeic(file)) {
		return {
			text: 'Браузер не открывает HEIC, формат фото с айфона. Сохраните снимок как JPG и загрузите снова.',
			canRetry: false
		}
	}

	const message =
		error instanceof Error ? `${error.name} ${error.message}` : String(error)
	if (/fetch|network|load failed|timed? ?out|abort/i.test(message)) {
		return {
			text: 'Не удалось скачать модель: оборвалось соединение. Проверьте интернет и попробуйте ещё раз.',
			canRetry: true
		}
	}
	if (/memory|allocation|out of bounds|RangeError/i.test(message)) {
		return {
			text: 'Устройству не хватило памяти на это фото. Уменьшите его, например до 2000 пикселей по длинной стороне, и загрузите снова.',
			canRetry: false
		}
	}
	return {
		text: 'Не получилось обработать фото. Попробуйте другой файл или обновите страницу.',
		canRetry: true
	}
}
