import { describe, it, expect } from 'vitest'
import {
	bytesToBase64,
	bytesToText,
	decodeBase64,
	describeMime,
	textToBase64,
	toDataUrl
} from '@/lib/utils/base64'

const PNG_1PX =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

const decodeText = (value: string) => {
	const result = decodeBase64(value)
	if (!result.ok) throw new Error(result.error)
	return bytesToText(result.bytes)
}

describe('кодирование', () => {
	it('совпадает с эталонными векторами RFC 4648', () => {
		expect(textToBase64('f')).toBe('Zg==')
		expect(textToBase64('fo')).toBe('Zm8=')
		expect(textToBase64('foobar')).toBe('Zm9vYmFy')
	})

	it('кириллица и эмодзи идут через UTF-8, как в Node Buffer', () => {
		expect(textToBase64('Привет')).toBe(
			Buffer.from('Привет').toString('base64')
		)
		expect(textToBase64('🚀 ok')).toBe(Buffer.from('🚀 ok').toString('base64'))
	})

	it('URL-безопасный вариант и перенос по 76 символов', () => {
		expect(textToBase64('??>', { urlSafe: true })).toBe('Pz8-')
		expect(textToBase64('ÿÿ', { urlSafe: true })).toBe('w7_Dvw')
		const long = textToBase64('a'.repeat(120), { lineBreaks: true })
		expect(long.split('\n').map(line => line.length)).toEqual([76, 76, 8])
	})

	it('большой файл кодируется кусками без переполнения стека', () => {
		const bytes = new Uint8Array(300_000).fill(65)
		expect(bytesToBase64(bytes)).toBe(Buffer.from(bytes).toString('base64'))
	})
})

describe('раскодирование', () => {
	it('обычная строка и кириллица', () => {
		expect(decodeText('SGVsbG8sIFdvcmxkIQ==')).toBe('Hello, World!')
		expect(decodeText('0J/RgNC40LLQtdGC')).toBe('Привет')
	})

	it('сохраняет BOM при декодировании UTF-8 и обратном кодировании', () => {
		const input = Buffer.from('\uFEFFПривет').toString('base64')
		const result = decodeBase64(input)
		if (!result.ok) throw new Error(result.error)
		const text = bytesToText(result.bytes, { preserveBOM: true })
		expect(bytesToText(result.bytes)).toBe('Привет')
		expect(text).toBe('\uFEFFПривет')
		expect(textToBase64(text!)).toBe(input)
	})

	it('прощает потерянные = и переносы строк', () => {
		expect(decodeText('Zm9v\nYmE')).toBe('fooba')
	})

	it('URL-безопасный вариант распознаётся без переключателя', () => {
		// payload из JWT: {"sub":"1234567890","name":"Иван"}
		const payload = Buffer.from('{"sub":"1234567890","name":"Иван"}').toString(
			'base64url'
		)
		expect(decodeText(payload)).toBe('{"sub":"1234567890","name":"Иван"}')
	})

	it('data URL целиком: префикс снимается, тип берётся из него', () => {
		const result = decodeBase64(`data:image/png;base64,${PNG_1PX}`)
		expect(result.ok && result.mime).toBe('image/png')
		expect(result.ok && bytesToText(result.bytes)).toBeNull()
	})

	it('без префикса картинка узнаётся по сигнатуре', () => {
		const result = decodeBase64(PNG_1PX)
		expect(result.ok && result.mime).toBe('image/png')
		expect(describeMime('image/png').ext).toBe('png')
	})

	it('ошибки: чужой символ, обрезанная строка, смесь алфавитов', () => {
		expect(decodeBase64('abc$').ok).toBe(false)
		expect(decodeBase64('Zm9vY').ok).toBe(false)
		expect(decodeBase64('ab+c-d__').ok).toBe(false)
		expect(decodeBase64('data:text/plain,hello').ok).toBe(false)
	})
})

describe('toDataUrl', () => {
	it('собирает строку для src и подставляет тип по умолчанию', () => {
		expect(toDataUrl('AAA', 'image/png')).toBe('data:image/png;base64,AAA')
		expect(toDataUrl('AAA', null)).toBe(
			'data:application/octet-stream;base64,AAA'
		)
	})
})
