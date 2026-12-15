import { describe, expect, it } from 'vitest'
import {
	charsMatch,
	computeTypingStats,
	countCorrectChars,
	diffKeystrokes,
	looksLikeWrongLayout,
	typingLevel
} from '../typing-speed-stats'

describe('typing-speed-stats: совпадение символов', () => {
	it('«е» засчитывается вместо «ё» и наоборот', () => {
		expect(charsMatch('е', 'ё')).toBe(true)
		expect(charsMatch('Е', 'Ё')).toBe(true)
		expect(charsMatch('ё', 'е')).toBe(true)
		expect(charsMatch('а', 'ё')).toBe(false)
	})

	it('считает верные символы с учётом «ё»', () => {
		expect(countCorrectChars('растет', 'растёт')).toBe(6)
		expect(countCorrectChars('рвстет', 'растёт')).toBe(5)
	})
})

describe('typing-speed-stats: нажатия и опечатки', () => {
	const target = 'кот спит'

	it('новый верный символ это нажатие без ошибки', () => {
		expect(diffKeystrokes('ко', 'кот', target)).toEqual({
			keystrokes: 1,
			mistakes: 0
		})
	})

	it('неверный символ это ошибка', () => {
		expect(diffKeystrokes('ко', 'коь', target)).toEqual({
			keystrokes: 1,
			mistakes: 1
		})
	})

	it('стирание не считается ни нажатием, ни исправлением', () => {
		expect(diffKeystrokes('коь', 'ко', target)).toEqual({
			keystrokes: 0,
			mistakes: 0
		})
	})

	it('исправленная опечатка остаётся в точности', () => {
		// «коь» → стёрли → «кот»: 4 нажатия, 1 ошибка
		let keystrokes = 0
		let mistakes = 0
		let prev = ''
		for (const next of ['к', 'ко', 'коь', 'ко', 'кот']) {
			const d = diffKeystrokes(prev, next, target)
			keystrokes += d.keystrokes
			mistakes += d.mistakes
			prev = next
		}
		expect({ keystrokes, mistakes }).toEqual({ keystrokes: 4, mistakes: 1 })
		const stats = computeTypingStats({
			correctChars: countCorrectChars(prev, target),
			keystrokes,
			mistakes,
			elapsedMs: 60000
		})
		expect(stats.accuracy).toBe(75)
	})
})

describe('typing-speed-stats: скорость', () => {
	it('300 верных знаков за минуту = 300 зн/мин и 60 слов/мин', () => {
		expect(
			computeTypingStats({
				correctChars: 300,
				keystrokes: 300,
				mistakes: 0,
				elapsedMs: 60000
			})
		).toEqual({ cpm: 300, wpm: 60, accuracy: 100 })
	})

	it('192 знака за 48 секунд = 240 зн/мин и 48 слов/мин', () => {
		const stats = computeTypingStats({
			correctChars: 192,
			keystrokes: 200,
			mistakes: 8,
			elapsedMs: 48000
		})
		expect(stats.cpm).toBe(240)
		expect(stats.wpm).toBe(48)
		expect(stats.accuracy).toBe(96)
	})

	it('без времени скорость нулевая, а не бесконечная', () => {
		expect(
			computeTypingStats({
				correctChars: 0,
				keystrokes: 0,
				mistakes: 0,
				elapsedMs: 0
			})
		).toEqual({ cpm: 0, wpm: 0, accuracy: 100 })
	})

	it('уровни совпадают с таблицей на странице', () => {
		expect(typingLevel(100)).toBe('уровень новичка')
		expect(typingLevel(200)).toBe('средний уровень')
		expect(typingLevel(320)).toBe('уровень профи')
	})
})

describe('typing-speed-stats: раскладка', () => {
	it('латиница вместо кириллицы это подозрение на раскладку', () => {
		expect(looksLikeWrongLayout('h', 'р')).toBe(true)
		expect(looksLikeWrongLayout('р', 'р')).toBe(false)
		expect(looksLikeWrongLayout(',', '.')).toBe(false)
	})
})

describe('typing-speed-stats: правки в середине', () => {
	it.each([
		['коь спит', 'кот спит', 1, 0],
		['кот спит', 'коь спит', 1, 1],
		['кот спит', 'кт спит', 0, 0],
		['кт спит', 'кот спит', 1, 0]
	])(
		'%s → %s: учитывает только введённый фрагмент',
		(prev, next, keystrokes, mistakes) => {
			expect(diffKeystrokes(prev, next, 'кот спит')).toEqual({
				keystrokes,
				mistakes
			})
		}
	)
})

describe('typing-speed-stats: примеры TypingClub и Typing.com', () => {
	it.each([
		[68, 20000, 204, 41],
		[60, 20000, 180, 36],
		[68, 23500, 174, 35],
		[300, 120000, 150, 30]
	])('%i верных знаков за %i мс', (correctChars, elapsedMs, cpm, wpm) => {
		expect(
			computeTypingStats({
				correctChars,
				elapsedMs,
				keystrokes: 76,
				mistakes: 8
			})
		).toMatchObject({ cpm, wpm })
	})
})
