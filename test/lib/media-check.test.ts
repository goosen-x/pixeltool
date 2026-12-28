import { describe, expect, it } from 'vitest'
import {
	brightness,
	deviceNames,
	hearing,
	listen,
	loudness,
	loudnessBar,
	megapixels,
	newEar,
	osOf,
	skip,
	troubleHelp,
	troubleOf,
	type Loudness,
	type MediaKind,
	type MediaTrouble,
	type Os
} from '@/lib/utils/media-check'

/** Слушаем одно и то же столько секунд, 50 раз в секунду. */
const hear = (sound: Loudness, seconds: number, ear = newEar(0)) => {
	for (let i = 0; i < seconds * 50; i++) ear = listen(ear, sound, ear.at + 20)
	return ear
}
/** Речь: слог, короткая пауза, слог. Перед ней полсекунды фона. */
const speak = (seconds: number, ear = newEar(0), background = noise) => {
	ear = hear(background, 0.5, ear)
	for (let i = 0; i < seconds * 4; i++)
		ear = hear(background, 0.07, hear(voice, 0.18, ear))
	return ear
}
const silence = { level: -100, peak: 0 }
const noise = { level: -62, peak: 0.004 }
const voice = { level: -28, peak: 0.3 }
const shout = { level: -6, peak: 1 }

describe('слышно ли человека', () => {
	it.each([
		['только включили', silence, 1, 'waiting'],
		['полная тишина', silence, 6, 'silent'],
		['слышен только шум', noise, 6, 'faint'],
		['ровный гул громче порога', { level: -40, peak: 0.02 }, 6, 'noise'],
		['крик', shout, 1, 'loud']
	] as const)('%s', (_, sound, seconds, answer) => {
		expect(hearing(hear(sound, seconds))).toBe(answer)
	})

	it('обычная речь', () => {
		expect(hearing(speak(1.5))).toBe('heard')
	})

	it('речь поверх гула, если она громче', () => {
		expect(hearing(speak(1.5, newEar(0), { level: -42, peak: 0.02 }))).toBe(
			'heard'
		)
	})

	it('гул после пустоты на старте не становится голосом', () => {
		const started = hear(silence, 0.3)
		expect(hearing(hear({ level: -40, peak: 0.02 }, 6, started))).toBe('noise')
	})

	it('отдельные щелчки клавиш не складываются в голос', () => {
		let ear = hear(noise, 0.5)
		for (let i = 0; i < 30; i++) ear = hear(noise, 0.2, hear(voice, 0.04, ear))
		expect(hearing(ear)).toBe('faint')
	})

	it('пауза в звуке не считается тишиной', () => {
		const ear = skip(hear(noise, 1), 60000)
		expect(hearing(ear)).toBe('waiting')
		expect(hearing(listen(ear, noise, 120000))).toBe('waiting')
	})

	it('человек замолчал, а ответ остаётся', () => {
		expect(hearing(hear(silence, 20, speak(1.5)))).toBe('heard')
	})

	it('после крика ответ возвращается к обычному', () => {
		expect(hearing(speak(2, hear(shout, 1)))).toBe('heard')
	})

	it('вкладка спала минуту: это не минута голоса', () => {
		const ear = listen(newEar(0), voice, 60000)
		expect(ear.voice).toBeLessThanOrEqual(100)
	})
})

describe('громкость', () => {
	it('считает тишину, синус и предел', () => {
		expect(loudness(new Float32Array(64))).toEqual(silence)
		expect(loudness(new Float32Array(0))).toEqual(silence)
		const sine = Float32Array.from({ length: 1000 }, (_, i) =>
			Math.sin((i * Math.PI) / 50)
		)
		expect(loudness(sine).level).toBeCloseTo(-3, 0)
		expect(loudness(sine).peak).toBeCloseTo(1)
	})

	it('полоска не выходит за края', () => {
		expect([-100, -60, -30, 0].map(loudnessBar)).toEqual([0, 0, 0.5, 1])
	})
})

describe('что пошло не так', () => {
	it.each([
		['NotAllowedError', 'denied'],
		['SecurityError', 'denied'],
		['NotFoundError', 'missing'],
		['OverconstrainedError', 'missing'],
		['NotReadableError', 'busy'],
		['AbortError', 'busy'],
		['NotSupportedError', 'unsupported']
	])('%s', (name, trouble) => {
		expect(troubleOf(new DOMException('', name))).toBe(trouble)
	})

	it('на каждую беду есть совет для каждой системы', () => {
		const troubles: MediaTrouble[] = [
			'denied',
			'missing',
			'busy',
			'gone',
			'unsupported'
		]
		const systems: Os[] = ['windows', 'mac', 'ios', 'android', 'other']
		for (const kind of ['audio', 'video'] as MediaKind[])
			for (const trouble of troubles)
				for (const os of systems) {
					const { title, steps } = troubleHelp(trouble, kind, os)
					expect(title).not.toBe('')
					expect(steps.length).toBeGreaterThan(1)
					expect([title, ...steps].join(' ')).not.toMatch(
						kind === 'audio' ? /камер/i : /микрофон/i
					)
				}
	})

	it('узнаёт систему, iPad не путает с Mac', () => {
		const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
		expect([osOf(mac), osOf(mac, 5)]).toEqual(['mac', 'ios'])
		expect(osOf('Mozilla/5.0 (Linux; Android 15)')).toBe('android')
		expect(osOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows')
	})
})

describe('названия устройств', () => {
	it('у телефона вместо номеров передняя и задняя', () => {
		expect(
			deviceNames(
				[
					'camera2 1, facing front',
					'camera2 0, facing back',
					'camera2 2, facing back'
				],
				'video'
			)
		).toEqual(['Передняя камера', 'Задняя камера 1', 'Задняя камера 2'])
	})

	it('номер производителя убирает, пустое название заменяет', () => {
		expect(deviceNames(['HD Webcam (046d:0825)', ''], 'video')).toEqual([
			'HD Webcam',
			'Камера'
		])
		expect(deviceNames(['', ''], 'audio')).toEqual(['Микрофон 1', 'Микрофон 2'])
	})
})

describe('картинка', () => {
	it('яркость чёрного, белого и пустого кадра', () => {
		expect(brightness(new Uint8ClampedArray([0, 0, 0, 255]))).toBe(0)
		expect(
			brightness(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255]))
		).toBeCloseTo(127.5)
		expect(brightness(new Uint8ClampedArray())).toBe(0)
	})

	it('мегапиксели', () => {
		expect(megapixels(1920, 1080)).toBe('2,1 Мп')
		expect(megapixels(2000, 1000)).toBe('2 Мп')
		expect(megapixels(640, 480)).toBe('0,3 Мп')
	})
})
