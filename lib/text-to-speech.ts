/**
 * Логика читалки текста голосом (text-to-speech), вынесенная из страницы,
 * чтобы её можно было проверить тестами без браузерного Speech Synthesis API.
 */

/**
 * Максимальная длина одного фрагмента для озвучки.
 *
 * Chrome обрывает одну реплику SpeechSynthesisUtterance примерно через
 * 15 секунд, если голос сетевой (Google русский и т. п.): речь просто
 * замолкает посреди текста, событие onend не приходит. 200 знаков при
 * обычной скорости читаются за 10–13 секунд, поэтому текст режется на
 * предложения не длиннее этого порога и читается очередью.
 */
export const SPEECH_CHUNK_MAX = 200

/** Делит слишком длинный кусок по ближайшему разделителю перед лимитом. */
function splitLong(piece: string, max: number): string[] {
	const result: string[] = []
	let rest = piece.trim()

	while (rest.length > max) {
		const window = rest.slice(0, max + 1)
		// Сначала пробуем запятую, точку с запятой, двоеточие или тире —
		// там пауза в речи естественная. Потом любой пробел. Иначе режем
		// по лимиту (одно «слово» длиннее 200 знаков — ссылка или мусор).
		let cut = Math.max(
			window.lastIndexOf(', '),
			window.lastIndexOf('; '),
			window.lastIndexOf(': '),
			window.lastIndexOf(' – '),
			window.lastIndexOf(' — ')
		)
		if (cut > max / 3) {
			cut += 1
		} else {
			cut = window.lastIndexOf(' ')
			if (cut <= 0) cut = max
		}
		result.push(rest.slice(0, cut).trim())
		rest = rest.slice(cut).trim()
	}

	if (rest) result.push(rest)
	return result
}

/**
 * Режет текст на фрагменты для озвучки: по абзацам, затем по предложениям,
 * затем длинные предложения по запятым и пробелам. Короткие соседние
 * предложения склеиваются, чтобы между ними не было лишних пауз.
 */
export function splitForSpeech(
	text: string,
	max: number = SPEECH_CHUNK_MAX
): string[] {
	const chunks: string[] = []

	for (const paragraph of text.split(/\n+/)) {
		// Точка внутри числа, URL или почты не завершает предложение.
		const sentences =
			paragraph
				.match(/[\s\S]+?(?:[.!?…]+["»”)]*(?=\s|$)|$)/g)
				?.map(s => s.trim())
				.filter(Boolean) ?? []

		let current = ''
		for (const sentence of sentences) {
			for (const piece of splitLong(sentence, max)) {
				if (!current) {
					current = piece
				} else if (current.length + 1 + piece.length <= max) {
					current += ' ' + piece
				} else {
					chunks.push(current)
					current = piece
				}
			}
		}
		if (current) chunks.push(current)
	}

	return chunks
}

/** Название языка голоса по-русски: «ru-RU» → «Русский». */
export function languageLabel(lang: string): string {
	const code = lang.replace('_', '-').split('-')[0].toLowerCase()
	let name: string | undefined
	try {
		name = new Intl.DisplayNames(['ru'], { type: 'language' }).of(code)
	} catch {
		name = undefined
	}
	if (!name || name === code) return lang
	return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * Группирует голоса по языку. Группа русских голосов идёт первой, остальные
 * по алфавиту — раньше список начинался с английских названий языков
 * («ARABIC», «BULGARIAN»…), и русские голоса приходилось искать.
 */
export function groupVoicesByLanguage<T extends { lang: string }>(
	voices: T[]
): [string, T[]][] {
	const groups = new Map<string, T[]>()
	for (const voice of voices) {
		const label = languageLabel(voice.lang)
		const list = groups.get(label)
		if (list) list.push(voice)
		else groups.set(label, [voice])
	}

	const isRussian = (list: T[]) => list[0].lang.toLowerCase().startsWith('ru')

	return [...groups.entries()].sort(([aName, a], [bName, b]) => {
		if (isRussian(a) !== isRussian(b)) return isRussian(a) ? -1 : 1
		return aName.localeCompare(bName, 'ru')
	})
}

/**
 * Предупреждение, если выбранный голос не подходит к тексту по алфавиту:
 * английский голос русский текст либо пропускает, либо читает по буквам.
 * Возвращает null, когда всё в порядке или судить не по чему.
 */
export function voiceMismatchHint(
	text: string,
	voiceLang: string | undefined
): string | null {
	if (!voiceLang) return null
	const cyrillic = (text.match(/[а-яё]/gi) ?? []).length
	const latin = (text.match(/[a-z]/gi) ?? []).length
	if (cyrillic + latin < 10) return null

	const lang = voiceLang.toLowerCase()
	const cyrillicLangs = ['ru', 'uk', 'be', 'bg', 'sr', 'mk', 'kk']
	const voiceIsCyrillic = cyrillicLangs.some(code => lang.startsWith(code))

	if (cyrillic > latin * 2 && !voiceIsCyrillic) {
		return `Текст на кириллице, а голос для языка «${languageLabel(voiceLang)}». Он прочитает с сильным акцентом или пропустит слова, выберите русский голос.`
	}
	if (latin > cyrillic * 2 && voiceIsCyrillic && latin >= 20) {
		return `Текст латиницей, а голос русский: английские слова он прочитает с акцентом. Для иностранного текста выберите голос нужного языка.`
	}
	return null
}

/** Текст ошибки Speech Synthesis API для человека. null — не показывать. */
export function speechErrorMessage(code: string): string | null {
	switch (code) {
		// Остановили сами (кнопка «Стоп», новый запуск) — это не ошибка.
		case 'interrupted':
		case 'canceled':
			return null
		case 'not-allowed':
			return 'Браузер не разрешил запустить звук. Нажмите «Слушать» ещё раз.'
		case 'language-unavailable':
		case 'voice-unavailable':
			return 'Этот голос сейчас недоступен. Выберите другой в списке.'
		case 'network':
			return 'Сетевой голос не загрузился. Проверьте интернет или выберите голос с пометкой «на устройстве».'
		case 'synthesis-unavailable':
			return 'Синтезатор речи в системе не отвечает. Попробуйте другой браузер.'
		default:
			return 'Не получилось озвучить текст. Попробуйте другой голос или браузер.'
	}
}
