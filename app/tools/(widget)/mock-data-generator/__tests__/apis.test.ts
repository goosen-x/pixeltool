import { describe, expect, it } from 'vitest'
import {
	categoryOrder,
	describeFetchError,
	filterApis,
	formatBytes,
	previewJson,
	publicAPIs
} from '../apis'

describe('publicAPIs', () => {
	it('у каждого API уникальный id, https-адрес и категория из вкладок', () => {
		const ids = new Set(publicAPIs.map(api => api.id))
		expect(ids.size).toBe(publicAPIs.length)
		for (const api of publicAPIs) {
			expect(api.endpoint).toMatch(/^https:\/\//)
			expect(api.documentation).toMatch(/^https:\/\//)
			expect(categoryOrder).toContain(api.category)
		}
	})

	it('без API, которые не открываются из браузера', () => {
		const endpoints = publicAPIs.map(api => api.endpoint).join(' ')
		expect(endpoints).not.toContain('bored-api')
		expect(endpoints).not.toContain('dog-api.kinduff.com')
	})

	it('число в описании совпадает с каталогом', () => {
		expect(publicAPIs).toHaveLength(18)
	})
})

describe('filterApis', () => {
	it('без запроса показывает только выбранную вкладку', () => {
		const list = filterApis(publicAPIs, 'users', '')
		expect(list.length).toBeGreaterThan(0)
		expect(list.every(api => api.category === 'users')).toBe(true)
	})

	it('с запросом ищет по всему каталогу, а не в открытой вкладке', () => {
		const list = filterApis(publicAPIs, 'users', 'погода')
		expect(list.map(api => api.id)).toEqual(['open-meteo'])
	})

	it('находит по адресу и названию вкладки, без учёта регистра', () => {
		expect(filterApis(publicAPIs, 'users', 'POKEAPI').map(a => a.id)).toEqual([
			'pokemon'
		])
		expect(
			filterApis(publicAPIs, 'users', 'товары').every(
				a => a.category === 'products'
			)
		).toBe(true)
	})

	it('пробелы вокруг запроса не мешают, пустой результат возможен', () => {
		expect(filterApis(publicAPIs, 'content', '   ')).toEqual(
			filterApis(publicAPIs, 'content', '')
		)
		expect(filterApis(publicAPIs, 'users', 'zzzqqq')).toEqual([])
	})
})

describe('formatBytes', () => {
	it('пишет единицы по-русски с запятой', () => {
		expect(formatBytes(0)).toBe('0 Б')
		expect(formatBytes(812)).toBe('812 Б')
		expect(formatBytes(1024)).toBe('1 КБ')
		expect(formatBytes(5645)).toBe('5,51 КБ')
		expect(formatBytes(787843)).toBe('769,38 КБ')
		expect(formatBytes(5 * 1024 * 1024)).toBe('5 МБ')
	})
})

describe('describeFetchError', () => {
	it('сетевой сбой объясняет по-русски, без «Failed to fetch»', () => {
		const text = describeFetchError(new TypeError('Failed to fetch'))
		expect(text).toMatch(/Не удалось связаться/)
		expect(text).not.toMatch(/fetch/i)
	})

	it('различает лимит, сбой сервиса и прочие коды', () => {
		expect(describeFetchError(new Error(), 429)).toMatch(/429/)
		expect(describeFetchError(new Error(), 503)).toMatch(/временно/)
		expect(describeFetchError(new Error(), 404)).toBe(
			'Сервис ответил ошибкой 404.'
		)
	})

	it('битый JSON называет прямо', () => {
		expect(describeFetchError(new SyntaxError('Unexpected token'))).toMatch(
			/не JSON/
		)
	})
})

describe('previewJson', () => {
	it('короткий ответ отдаёт целиком', () => {
		expect(previewJson('{"a": 1}')).toEqual({
			text: '{"a": 1}',
			truncated: false
		})
	})

	it('длинный режет по границе строки и помечает обрезку', () => {
		const text = Array.from({ length: 50 }, (_, i) => `  "k${i}": ${i},`).join(
			'\n'
		)
		const result = previewJson(text, 100)
		expect(result.truncated).toBe(true)
		expect(result.text.length).toBeLessThanOrEqual(100)
		expect(text.startsWith(result.text)).toBe(true)
		expect(text[result.text.length]).toBe('\n')
	})
})
