/** Проверка микрофона и камеры: что пошло не так, слышно ли человека и не чёрная ли картинка. */

export type MediaKind = 'audio' | 'video'
export type Os = 'windows' | 'mac' | 'ios' | 'android' | 'other'
export type MediaTrouble =
	| 'denied'
	| 'missing'
	| 'busy'
	| 'gone'
	| 'unsupported'

export function osOf(userAgent: string, touchPoints = 0): Os {
	if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios'
	if (/android/i.test(userAgent)) return 'android'
	if (/windows/i.test(userAgent)) return 'windows'
	// iPad представляется Маком, но у Мака нет касаний
	if (/macintosh/i.test(userAgent)) return touchPoints > 1 ? 'ios' : 'mac'
	return 'other'
}

export function troubleOf(error: unknown): MediaTrouble {
	const name =
		typeof error === 'object' && error && 'name' in error ? error.name : ''
	switch (name) {
		case 'NotAllowedError':
		case 'SecurityError':
			return 'denied'
		case 'NotFoundError':
		case 'OverconstrainedError':
			return 'missing'
		case 'NotSupportedError':
		case 'TypeError':
			return 'unsupported'
		default:
			return 'busy'
	}
}

const WHAT = {
	audio: {
		one: 'микрофон',
		of: 'микрофона',
		to: 'микрофону',
		menu: 'Микрофон',
		apps: 'Zoom, Discord, Telegram'
	},
	video: {
		one: 'камеру',
		of: 'камеры',
		to: 'камере',
		menu: 'Камера',
		apps: 'Zoom, Telegram, OBS'
	}
}

/** Где разрешение прячется в самой системе. */
const systemPath = (kind: MediaKind, os: Os) => {
	const { menu, to } = WHAT[kind]
	switch (os) {
		case 'windows':
			return `Если не помогло, откройте «Параметры» Windows, «Конфиденциальность и защита» (в Windows 10 «Конфиденциальность»), «${menu}». Включите доступ к ${to}, а ниже «Разрешить классическим приложениям доступ к ${to}»: браузер относится к ним.`
		case 'mac':
			return `Если не помогло, откройте «Системные настройки», «Конфиденциальность и безопасность», «${menu}». Включите свой браузер и запустите его заново. Safari в этом списке нет: в нём откройте меню «Safari», «Настройки», «Веб-сайты», «${menu}».`
		case 'ios':
			return `Если не помогло, откройте «Настройки», «Приложения», свой браузер. В Safari нажмите «${menu}» и выберите «Спрашивать», в других браузерах просто включите «${menu}».`
		case 'android':
			return `Если не помогло, откройте настройки телефона, «Приложения», свой браузер, «Разрешения», «${menu}».`
		default:
			return `Если не помогло, проверьте доступ к ${to} в настройках системы.`
	}
}

export function troubleHelp(
	trouble: MediaTrouble,
	kind: MediaKind,
	os: Os
): { title: string; steps: string[] } {
	const { one, of, apps } = WHAT[kind]
	const audio = kind === 'audio'
	switch (trouble) {
		case 'denied':
			return {
				title: `Браузер не пускает сайт к ${WHAT[kind].to}`,
				steps: [
					os === 'ios'
						? `Нажмите на значок слева от адреса сайта, откройте настройки сайта и разрешите ${one}.`
						: `Нажмите на значок слева от адреса сайта и разрешите ${one}. Потом обновите страницу.`,
					systemPath(kind, os),
					'Если страница открыта внутри Telegram или ВКонтакте, откройте её в обычном браузере.'
				]
			}
		case 'missing':
			return {
				title: audio ? 'Микрофон не найден' : 'Камера не найдена',
				steps: [
					audio
						? 'Подключите микрофон или наушники заново, лучше в другой разъём.'
						: 'Подключите камеру заново, лучше в другой разъём USB.',
					audio
						? 'У наушников с одним штекером и компьютера с двумя гнёздами нужен переходник: без него звук есть, а микрофона нет.'
						: 'На некоторых ноутбуках камеру выключает отдельная кнопка или шторка сбоку.',
					'После подключения нажмите «Попробовать ещё раз».'
				]
			}
		case 'busy':
			return {
				title: audio
					? 'Микрофон есть, но не включается'
					: 'Камера есть, но не включается',
				steps: [
					`Закройте программы, которые могли занять ${one}: ${apps} и другие вкладки браузера.`,
					audio
						? 'Если микрофон или наушники подключены проводом, выньте его на несколько секунд и вставьте снова.'
						: 'Если камера подключена проводом, выньте его на несколько секунд и вставьте снова.',
					'Если не помогло, перезагрузите компьютер или телефон.'
				]
			}
		case 'gone':
			return {
				title: audio ? 'Микрофон отключился' : 'Камера отключилась',
				steps: [
					'Проверьте провод. У беспроводного устройства проверьте заряд.',
					`Если вы сами забрали разрешение, верните его и нажмите «Попробовать ещё раз».`
				]
			}
		case 'unsupported':
			return {
				title: `Этот браузер не даёт сайтам доступ к ${WHAT[kind].to}`,
				steps: [
					'Если страница открыта внутри Telegram, ВКонтакте или другого приложения, откройте её в обычном браузере.',
					`Обновите браузер. Для проверки ${of} подойдёт свежий Chrome, Яндекс Браузер, Safari, Edge или Firefox.`
				]
			}
	}
}

/** Телефоны называют камеры «camera2 1, facing front», человеку это ни о чём не говорит. */
export function deviceNames(labels: readonly string[], kind: MediaKind) {
	const names = labels.map(label => {
		if (kind === 'video') {
			if (/facing front|front camera|передн/i.test(label))
				return 'Передняя камера'
			if (/facing back|back camera|задн/i.test(label)) return 'Задняя камера'
		}
		// Chrome дописывает в конец номера производителя: «HD Webcam (046d:0825)»
		return (
			label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '').trim() ||
			(kind === 'audio' ? 'Микрофон' : 'Камера')
		)
	})
	return names.map((name, i) => {
		if (names.indexOf(name) === names.lastIndexOf(name)) return name
		return `${name} ${names.slice(0, i + 1).filter(n => n === name).length}`
	})
}

export interface Loudness {
	/** Средняя громкость, дБ. Тишина уходит в -100 */
	level: number
	/** Самый высокий всплеск, от 0 до 1 */
	peak: number
}

export function loudness(samples: Float32Array): Loudness {
	let sum = 0
	let peak = 0
	for (const sample of samples) {
		sum += sample * sample
		peak = Math.max(peak, Math.abs(sample))
	}
	const rms = Math.sqrt(sum / (samples.length || 1))
	return { level: Math.max(-100, 20 * Math.log10(rms || 1e-9)), peak }
}

/** Громкость для полоски, от 0 до 1. Обычная речь попадает в середину. */
export const loudnessBar = (level: number) =>
	Math.min(1, Math.max(0, (level + 60) / 60))

export type Hearing =
	| 'waiting'
	| 'silent'
	| 'faint'
	| 'noise'
	| 'heard'
	| 'loud'

export interface Ear {
	since: number
	/** Сколько мс слышали голос. Набралось достаточно, дальше не меняется */
	voice: number
	/** Самое громкое, что было */
	best: number
	/** Ровный фон: гул, вентилятор. Голос должен быть заметно громче него */
	floor: number
	/** Когда микрофон отдал первый звук */
	soundAt: number | null
	overAt: number | null
	at: number
}

export const newEar = (at: number): Ear => ({
	since: at,
	voice: 0,
	best: -100,
	floor: -100,
	soundAt: null,
	overAt: null,
	at
})

const VOICE_LEVEL = -45
const VOICE_MS = 250
const ABOVE_FLOOR = 8
/** Столько микрофон разгоняется после включения, фон ещё не измерить */
const WARM_MS = 300
/** В речи всегда есть паузы, поэтому фон между ними может медленно подрасти */
const FLOOR_RISE = 6 / 1000
const PATIENCE_MS = 5000
const OVER_MS = 1500

/** Время прошло, а слушать было нечего: вкладка спала или звук стоял на паузе. */
export const skip = (ear: Ear, at: number): Ear => ({
	...ear,
	since: ear.since + at - ear.at,
	at
})

export function listen(ear: Ear, { level, peak }: Loudness, at: number): Ear {
	const step = Math.min(at - ear.at, 100)
	const soundAt = ear.soundAt ?? (level > -99 ? at : null)
	const warming = soundAt === null || at - soundAt < WARM_MS
	const floor = warming ? level : Math.min(level, ear.floor + step * FLOOR_RISE)
	const spoken = level > VOICE_LEVEL && level > floor + ABOVE_FLOOR
	return {
		since: ear.since + (at - ear.at - step),
		voice:
			ear.voice >= VOICE_MS
				? ear.voice
				: spoken
					? ear.voice + step
					: // Отдельные щелчки клавиш не должны сложиться в голос
						Math.max(0, ear.voice - step / 2),
		best: Math.max(ear.best, level),
		floor,
		soundAt,
		overAt: peak >= 0.99 ? at : ear.overAt,
		at
	}
}

export function hearing(ear: Ear): Hearing {
	const { since, voice, best, floor, overAt, at } = ear
	if (overAt !== null && at - overAt < OVER_MS) return 'loud'
	if (voice >= VOICE_MS) return 'heard'
	if (at - since < PATIENCE_MS) return 'waiting'
	if (best < -85) return 'silent'
	return floor > VOICE_LEVEL ? 'noise' : 'faint'
}

/** Средняя яркость кадра, от 0 до 255. */
export function brightness(pixels: Uint8ClampedArray): number {
	let sum = 0
	for (let i = 0; i < pixels.length; i += 4)
		sum += pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114
	return pixels.length ? (sum * 4) / pixels.length : 0
}
export const DARK = 6

/** «2 Мп» для размера кадра. */
export const megapixels = (width: number, height: number) =>
	`${((width * height) / 1e6).toFixed(1).replace('.0', '').replace('.', ',')} Мп`
