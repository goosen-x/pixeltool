import { addVat, extractVat } from '@/lib/utils/tax'

export type Mode = 'add' | 'extract'

// Ограничение сохраняет точность копеек и читаемость суммы прописью.
const MAX_AMOUNT = 999_999_999_999.99

export function calculateVat(amount: string, rate: number, mode: Mode) {
	const normalized = amount
		.replace(/[\s\u00a0\u202f]/g, '')
		// Сумму часто вставляют из документа вместе с валютой: «120 000 руб.»
		.replace(/(руб(лей|ля|ль)?\.?|р\.?|₽)$/i, '')
		.replace(',', '.')
	if (!normalized) return { error: null, result: null }
	// «1000,» пропускаем: это ещё не ошибка, человек дописывает копейки
	if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(normalized)) {
		return {
			error:
				'Введите сумму от нуля, не более двух знаков после запятой. Например, 12 345,67.',
			result: null
		}
	}
	const value = Number(normalized)
	if (value > MAX_AMOUNT) {
		return { error: 'Максимальная сумма: 999 999 999 999,99 ₽.', result: null }
	}

	// Считаем в копейках, округляем налог и получаем остаток вычитанием.
	// Так сумма без налога и НДС всегда сходятся с итогом до копейки.
	const cents = Math.round(value * 100)
	const raw = mode === 'add' ? addVat(cents, rate) : extractVat(cents, rate)
	const vat = Math.round(raw.vat)
	return {
		error: null,
		result: {
			net: (mode === 'add' ? cents : cents - vat) / 100,
			vat: vat / 100,
			gross: (mode === 'add' ? cents + vat : cents) / 100
		}
	}
}
