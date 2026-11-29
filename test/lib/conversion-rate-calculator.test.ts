import { describe, it, expect } from 'vitest'
import {
	calculateConversion,
	parseNumber,
	type ConversionInput
} from '@/lib/conversion-rate-calculator'

const base: ConversionInput = {
	mode: 'cr',
	visits: '1500',
	conversions: '30',
	cr: '2',
	target: '100'
}

function ok(input: Partial<ConversionInput>) {
	const out = calculateConversion({ ...base, ...input })
	if (!out.ok) throw new Error(`ожидался результат, получено: ${out.error}`)
	return out.result
}

function err(input: Partial<ConversionInput>) {
	const out = calculateConversion({ ...base, ...input })
	if (out.ok) throw new Error('ожидалась ошибка')
	return out.error
}

describe('parseNumber', () => {
	it('понимает пробелы и запятую, не глотает мусор', () => {
		expect(parseNumber('12 500')).toBe(12500)
		expect(parseNumber('2,5')).toBe(2.5)
		expect(parseNumber('12abc')).toBeNull()
		expect(parseNumber('1.2.3')).toBeNull()
	})
})

describe('режим «конверсия»', () => {
	it('30 действий с 1500 визитов = 2%, 1 из 50', () => {
		const r = ok({})
		expect(r.cr).toBeCloseTo(2)
		expect(r.visitsPerConversion).toBeCloseTo(50)
		expect(r.warning).toBeNull()
	})
	it('45 заказов с 12 000 визитов = 0,375%', () => {
		expect(ok({ visits: '12 000', conversions: '45' }).cr).toBeCloseTo(0.375)
	})
	it('ноль действий даёт 0% без деления на ноль', () => {
		const r = ok({ conversions: '0' })
		expect(r.cr).toBe(0)
		expect(r.visitsPerConversion).toBeNull()
	})
	it('предупреждает, если действий больше визитов', () => {
		expect(ok({ visits: '30', conversions: '1500' }).warning).toMatch(
			/перепутаны/
		)
	})
	it('ошибки ввода', () => {
		expect(err({ visits: '0' })).toMatch(/больше нуля/)
		expect(err({ visits: 'abc' })).toMatch(/введите число/)
		expect(err({ conversions: '-5' })).toMatch(/меньше нуля/)
	})
	it('пустое поле — без ошибки', () => {
		expect(err({ visits: '' })).toBeNull()
	})
})

describe('режим «заявки»', () => {
	it('8000 визитов при CR 2,5% = 200 заявок', () => {
		expect(ok({ mode: 'leads', visits: '8000', cr: '2,5' }).conversions).toBe(
			200
		)
	})
	it('CR вне 0–100% — ошибка', () => {
		expect(err({ mode: 'leads', cr: '0' })).toMatch(/больше нуля/)
		expect(err({ mode: 'leads', cr: '150' })).toMatch(/100%/)
	})
})

describe('режим «трафик»', () => {
	it('100 заявок при CR 2% = 5000 визитов', () => {
		expect(ok({ mode: 'traffic' }).visits).toBe(5000)
	})
	it('округляет вверх: 100 заявок при 3% = 3334, а не 3333', () => {
		const r = ok({ mode: 'traffic', cr: '3' })
		expect(r.visits).toBe(3334)
		expect(r.roundedUp).toBe(true)
	})
	it('не прибавляет лишний визит из-за плавающей точки', () => {
		const r = ok({ mode: 'traffic', target: '30', cr: '0,3' })
		expect(r.visits).toBe(10000)
		expect(r.roundedUp).toBe(false)
		expect(ok({ mode: 'traffic', target: '7', cr: '0,7' }).visits).toBe(1000)
	})
	it('план ноль — ошибка', () => {
		expect(err({ mode: 'traffic', target: '0' })).toMatch(/больше нуля/)
	})
})
