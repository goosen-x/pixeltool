import { formatDay, getBirthDaySign, type ZodiacSign } from './utils/zodiac'

// Recent examples use the same local day and minute precision as the widget.
// Moscow has stayed at UTC+3 over this period.
export const exampleYears = [2023, 2024, 2025, 2026]

export function signTransition(sign: ZodiacSign, year: number) {
	const month = sign.startMonth
	for (let day = sign.startDay - 3; day <= sign.startDay + 2; day++) {
		const { ingressUtc, signAtEnd } = getBirthDaySign(year, month, day, 3)
		if (ingressUtc === null || signAtEnd.id !== sign.id) continue
		const time = new Date(ingressUtc + 3 * 3600000).toISOString().slice(11, 16)
		return { year, month, day, date: formatDay(month, day), time }
	}
	throw new Error('Missing solar transition for ' + sign.id + ' ' + year)
}

export function daytimeExample(sign: ZodiacSign) {
	const result = exampleYears
		.map(year => signTransition(sign, year))
		.find(t => t.time >= '07:00' && t.time <= '17:00')
	if (!result) throw new Error('Missing daytime example for ' + sign.id)
	return result
}
