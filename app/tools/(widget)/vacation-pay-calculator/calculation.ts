import { AVERAGE_MONTH_DAYS, calculateVacation } from '@/lib/utils/labor'
import { calculateNdfl } from '@/lib/utils/tax'

/** Строгий разбор: незавершённый или смешанный с текстом ввод не даёт результата. */
function numberFromInput(value: string): number | null {
	const normalized = value.replace(/\s/g, '').replace(',', '.')
	if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null
	const number = Number(normalized)
	return Number.isFinite(number) ? number : null
}

export function calculateVacationForm(input: {
	earnings: string
	fullMonths: string
	partialDays: string
	days: string
	incomeBefore: string
}) {
	const earnings = numberFromInput(input.earnings)
	const fullMonths = numberFromInput(input.fullMonths)
	const partialDays = numberFromInput(input.partialDays)
	const days = numberFromInput(input.days)
	const incomeBefore = numberFromInput(input.incomeBefore)
	if (earnings === null)
		return { error: 'Введите заработок до НДФЛ: ноль или положительное число.' }
	if (fullMonths === null || !Number.isInteger(fullMonths) || fullMonths > 12)
		return { error: 'Полных месяцев должно быть целое число от 0 до 12.' }
	if (
		partialDays === null ||
		partialDays > (12 - fullMonths) * AVERAGE_MONTH_DAYS
	)
		return {
			error:
				'Проверьте учтённые дни: на каждый оставшийся месяц приходится не больше 29,3 дня. При 12 полных месяцах введите 0.'
		}
	if (days === null || !Number.isInteger(days) || days <= 0)
		return {
			error: 'Введите целое число оплачиваемых дней отпуска больше нуля.'
		}
	if (incomeBefore === null)
		return {
			error:
				'Введите облагаемый доход с начала года: ноль или положительное число.'
		}
	const result = calculateVacation({
		yearEarnings: earnings,
		fullMonths,
		partialDays,
		vacationDays: days
	})
	if (!result)
		return {
			error:
				'Укажите хотя бы один полный месяц или учтённые дни в неполных месяцах.'
		}
	// Начисление округляем до копеек; НДФЛ исчисляется нарастающим итогом в рублях.
	const gross = Math.round(result.gross * 100) / 100
	const before = calculateNdfl(incomeBefore)
	const after = calculateNdfl(incomeBefore + gross)
	if (!before || !after || !Number.isFinite(gross))
		return {
			error:
				'Суммы слишком велики для расчёта. Проверьте заработок и число дней.'
		}
	const tax = Math.round(after.tax) - Math.round(before.tax)
	return { result: { ...result, gross, tax, net: gross - tax } }
}
