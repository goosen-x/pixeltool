import { describe, it, expect } from 'vitest'
import {
	calculateConversion,
	formatConversionNumber,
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
	it('при нулевой конверсии прогнозирует ноль действий', () => {
		const r = ok({ mode: 'leads', cr: '0' })
		expect(r.conversions).toBe(0)
		expect(r.visitsPerConversion).toBeNull()
	})
	it('при нескольких действиях за визит допускает CR выше 100%', () => {
		const r = ok({ mode: 'leads', visits: '100', cr: '150' })
		expect(r.conversions).toBe(150)
		expect(r.warning).toMatch(/несколько/)
	})
	it('отрицательная конверсия недопустима', () => {
		expect(err({ mode: 'leads', cr: '-1' })).toMatch(/меньше нуля/)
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

describe('граничные значения', () => {
	it('не превращает маленькую конверсию и прогноз в ноль', () => {
		expect(
			formatConversionNumber(ok({ visits: '100000', conversions: '1' }).cr)
		).toBe('0,001')
		expect(formatConversionNumber(0.00001, 1)).toBe('0,00001')
		expect(formatConversionNumber(0)).toBe('0')
	})
	it('объясняет, почему при CR 0% нельзя рассчитать трафик', () => {
		expect(err({ mode: 'traffic', cr: '0' })).toMatch(
			/нельзя рассчитать трафик/
		)
	})
	it('считает трафик при нескольких действиях за визит', () => {
		expect(ok({ mode: 'traffic', cr: '150', target: '150' }).visits).toBe(100)
	})
	it('округляет вверх даже при малой дробной части', () => {
		expect(ok({ mode: 'traffic', target: '1', cr: '99,99999' }).visits).toBe(2)
	})
	it('для положительного плана нужен хотя бы один визит', () => {
		expect(
			ok({ mode: 'traffic', target: '1', cr: '100000000000000000000' }).visits
		).toBe(1)
	})
	it('не выводит бесконечность при переполнении', () => {
		expect(
			err({
				visits: '1' + '0'.repeat(308),
				conversions: '1',
				mode: 'leads',
				cr: '100'
			})
		).toMatch(/Слишком большие/)
	})
})
