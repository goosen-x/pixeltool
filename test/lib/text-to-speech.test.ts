import { describe, expect, it } from 'vitest'
import {
	groupVoicesByLanguage,
	languageLabel,
	SPEECH_CHUNK_MAX,
	speechErrorMessage,
	splitForSpeech,
	voiceMismatchHint
} from '@/lib/text-to-speech'

describe('splitForSpeech', () => {
	it('короткий текст остаётся одним фрагментом', () => {
		expect(splitForSpeech('Привет! Как дела?')).toEqual(['Привет! Как дела?'])
	})

	it.each([
		'Цена 3.14 рубля. Версия 2.0 готова.',
		'Откройте https://example.com и напишите на test@example.com.',
		'... Привет?!',
		'«Привет!» Ответ: «Добрый день».'
	])('сохраняет числа, адреса и пунктуацию: %s', text => {
		expect(splitForSpeech(text)).toEqual([text])
	})

	it('пустой текст и одни пробелы дают пустой список', () => {
		expect(splitForSpeech('')).toEqual([])
		expect(splitForSpeech('   \n\n  ')).toEqual([])
	})

	it('длинный текст режется по предложениям не длиннее лимита', () => {
		const sentence =
			'Жил-был в лесу маленький ёжик, который любил собирать грибы.'
		const text = Array(30).fill(sentence).join(' ')
		const chunks = splitForSpeech(text)

		expect(chunks.length).toBeGreaterThan(1)
		for (const chunk of chunks) {
			expect(chunk.length).toBeLessThanOrEqual(SPEECH_CHUNK_MAX)
			// Резали по границе предложения, а не посреди слова.
			expect(chunk.endsWith('.')).toBe(true)
		}
		expect(chunks.join(' ')).toBe(text)
	})

	it('абзацы не склеиваются в один фрагмент', () => {
		expect(splitForSpeech('Первый абзац.\n\nВторой абзац.')).toEqual([
			'Первый абзац.',
			'Второй абзац.'
		])
	})

	it('предложение без точек длиннее лимита режется по запятым и пробелам', () => {
		const text = Array(40).fill('слово, ещё слово').join(' ')
		const chunks = splitForSpeech(text)

		expect(chunks.length).toBeGreaterThan(1)
		for (const chunk of chunks) {
			expect(chunk.length).toBeLessThanOrEqual(SPEECH_CHUNK_MAX)
			expect(chunk).not.toMatch(/^\s|\s$/)
		}
		expect(chunks.join(' ').replace(/\s+/g, ' ')).toBe(text)
	})

	it('строка без пробелов режется жёстко по лимиту и ничего не теряет', () => {
		const text = 'a'.repeat(450)
		const chunks = splitForSpeech(text)
		expect(chunks.map(c => c.length)).toEqual([200, 200, 50])
		expect(chunks.join('')).toBe(text)
	})

	it('текст без финальной точки не теряет хвост', () => {
		expect(splitForSpeech('Первое. Второе без точки')).toEqual([
			'Первое. Второе без точки'
		])
	})
})

describe('languageLabel', () => {
	it('называет язык по-русски с заглавной буквы', () => {
		expect(languageLabel('ru-RU')).toBe('Русский')
		expect(languageLabel('en-US')).toBe('Английский')
		expect(languageLabel('en_GB')).toBe('Английский')
	})
})

describe('groupVoicesByLanguage', () => {
	it('ставит русские голоса первыми, остальные по алфавиту', () => {
		const groups = groupVoicesByLanguage([
			{ name: 'Samantha', lang: 'en-US' },
			{ name: 'Anna', lang: 'de-DE' },
			{ name: 'Milena', lang: 'ru-RU' },
			{ name: 'Daniel', lang: 'en-GB' },
			{ name: 'Google русский', lang: 'ru-RU' }
		])

		expect(groups.map(([label]) => label)).toEqual([
			'Русский',
			'Английский',
			'Немецкий'
		])
		expect(groups[0][1].map(v => v.name)).toEqual(['Milena', 'Google русский'])
		expect(groups[1][1]).toHaveLength(2)
	})
})

describe('voiceMismatchHint', () => {
	it('предупреждает, если русский текст читает английский голос', () => {
		expect(
			voiceMismatchHint('Привет, как у тебя дела сегодня?', 'en-US')
		).toMatch(/кириллице/)
	})

	it('молчит, когда язык голоса совпадает с текстом', () => {
		expect(voiceMismatchHint('Привет, как у тебя дела?', 'ru-RU')).toBeNull()
		expect(
			voiceMismatchHint('Hello, how are you doing today?', 'en-US')
		).toBeNull()
	})

	it('молчит на коротком тексте и без выбранного голоса', () => {
		expect(voiceMismatchHint('Да', 'en-US')).toBeNull()
		expect(voiceMismatchHint('Привет, как у тебя дела?', undefined)).toBeNull()
	})

	it('русский текст с парой английских слов не считается чужим', () => {
		expect(
			voiceMismatchHint('Откройте Chrome и нажмите кнопку на панели', 'ru-RU')
		).toBeNull()
	})

	it('подсказывает про английский текст с русским голосом', () => {
		expect(
			voiceMismatchHint('The quick brown fox jumps over the lazy dog', 'ru-RU')
		).toMatch(/латиницей/)
	})
})

describe('speechErrorMessage', () => {
	it('не показывает ошибку, когда речь остановили сами', () => {
		expect(speechErrorMessage('interrupted')).toBeNull()
		expect(speechErrorMessage('canceled')).toBeNull()
	})

	it('объясняет остальные ошибки по-русски', () => {
		expect(speechErrorMessage('network')).toMatch(/интернет/)
		expect(speechErrorMessage('что-то новое')).toMatch(/другой голос/)
	})
})
