import { describe, expect, it } from 'vitest'
import { calculateVat } from './calculation'

describe('Калькулятор НДС', () => {
	// Формулы ФНС: база × ставка / 100; итог × ставка / (100 + ставка).
	it.each([
		['1000', 20, 'add', { net: 1000, vat: 200, gross: 1200 }],
		['1200', 20, 'extract', { net: 1000, vat: 200, gross: 1200 }],
		['1000', 22, 'add', { net: 1000, vat: 220, gross: 1220 }],
		['1220', 22, 'extract', { net: 1000, vat: 220, gross: 1220 }],
		['1100', 10, 'extract', { net: 1000, vat: 100, gross: 1100 }],
		['1050', 5, 'extract', { net: 1000, vat: 50, gross: 1050 }],
		['1000', 7, 'add', { net: 1000, vat: 70, gross: 1070 }]
	] as const)(
		'считает %s при ставке %s, режим %s',
		(amount, rate, mode, expected) => {
			expect(calculateVat(amount, rate, mode)).toEqual({
				error: null,
				result: expected
			})
		}
	)

	it('принимает русскую запись с пробелами и запятой', () => {
		expect(calculateVat('12\u00a0345\u202f678,90', 0, 'add').result).toEqual({
			net: 12345678.9,
			vat: 0,
			gross: 12345678.9
		})
	})

	it.each(['120 000 ₽', '120 000 руб.', '120000 рублей', '120000,', '120000р'])(
		'понимает сумму из документа или недописанную: %s',
		amount => {
			expect(calculateVat(amount, 22, 'extract').result).toEqual({
				net: 98360.66,
				vat: 21639.34,
				gross: 120000
			})
		}
	)

	it.each(['120000 штук', '100,25,50', '1e6', '-1', 'Infinity', '0.001', '.'])(
		'отклоняет ошибочную сумму %s целиком',
		amount => {
			const calculation = calculateVat(amount, 22, 'extract')
			expect(calculation.result).toBeNull()
			expect(calculation.error).toBeTruthy()
		}
	)

	it('различает пустое поле и нулевую сумму', () => {
		expect(calculateVat(' ', 22, 'add')).toEqual({ error: null, result: null })
		expect(calculateVat('0', 22, 'add').result).toEqual({
			net: 0,
			vat: 0,
			gross: 0
		})
	})

	it('округляет налог до сложения, чтобы копейки сходились', () => {
		expect(calculateVat('0,15', 10, 'add').result).toEqual({
			net: 0.15,
			vat: 0.02,
			gross: 0.17
		})
		expect(calculateVat('120000', 22, 'extract').result).toEqual({
			net: 98360.66,
			vat: 21639.34,
			gross: 120000
		})
	})

	it('ограничивает сумму, чтобы не терять копейки и разряды прописью', () => {
		expect(calculateVat('1000000000000', 22, 'add').error).toBeTruthy()
		expect(calculateVat('999999999999,99', 22, 'add').result).toEqual({
			net: 999999999999.99,
			vat: 220000000000,
			gross: 1219999999999.99
		})
	})
})
