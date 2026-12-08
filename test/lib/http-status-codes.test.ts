import { describe, expect, it } from 'vitest'
import {
	HTTP_STATUS_CODES,
	searchStatusCodes,
	statusClassOf
} from '@/lib/data/http-status-codes'

const codesOf = (query: string, cls: Parameters<typeof searchStatusCodes>[1] = null) =>
	searchStatusCodes(query, cls).map(item => item.code)

describe('searchStatusCodes', () => {
	it('находит код по запросу со словом «ошибка»', () => {
		expect(codesOf('ошибка 404')).toEqual([404])
		expect(codesOf('код ответа 502')).toEqual([502])
		expect(codesOf('Error 500')).toEqual([500])
	})

	it('находит по номеру и английскому названию вместе', () => {
		expect(codesOf('403 forbidden')).toEqual([403])
		expect(codesOf('bad gateway')).toEqual([502])
	})

	it('ищет по русскому переводу без учёта ё и окончаний', () => {
		expect(codesOf('доступ запрещен')).toContain(403)
		expect(codesOf('редиректы')).toEqual(
			expect.arrayContaining([302, 307, 308])
		)
	})

	it('понимает префикс номера и класс вида 4xx', () => {
		expect(codesOf('52')).toEqual([520, 521, 522, 523, 524, 525, 526])
		expect(codesOf('1xx')).toEqual([100, 101, 102, 103])
	})

	it('находит нестандартные коды по имени вендора', () => {
		expect(codesOf('cloudflare 522')).toEqual([522])
		expect(codesOf('nginx')).toEqual(expect.arrayContaining([444, 499]))
	})

	it('пустой запрос и одни шумовые слова отдают весь список', () => {
		expect(codesOf('')).toHaveLength(HTTP_STATUS_CODES.length)
		expect(codesOf('ошибка http')).toHaveLength(HTTP_STATUS_CODES.length)
	})

	it('учитывает фильтр по классу', () => {
		expect(codesOf('', '3xx').every(code => statusClassOf(code) === '3xx')).toBe(true)
		expect(codesOf('404', '5xx')).toEqual([])
	})
})

describe('HTTP_STATUS_CODES', () => {
	it('отсортирован по возрастанию без дублей', () => {
		const codes = HTTP_STATUS_CODES.map(item => item.code)
		expect(codes).toEqual([...new Set(codes)].sort((a, b) => a - b))
	})

	it('использует названия из RFC 9110', () => {
		const titleOf = (code: number) =>
			HTTP_STATUS_CODES.find(item => item.code === code)?.title
		expect(titleOf(413)).toBe('Content Too Large')
		expect(titleOf(422)).toBe('Unprocessable Content')
		expect(titleOf(303)).toBe('See Other')
	})
})
