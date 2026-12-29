// Calculation and time zone data from PixelTool (origin/main, 72706f04).
import {
	daysInMonth,
	getBirthDaySign,
	getCuspSigns,
	getSignByDate,
	isCuspDate,
	localToUtc,
	russiaUtcOffset,
	type ZodiacSign
} from '@/lib/utils/zodiac'

export const months =
	'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(
		' '
	)
export const short = 'янв фев мар апр мая июн июл авг сен окт ноя дек'.split(
	' '
)
export const range = (s: ZodiacSign) =>
	s.startDay +
	' ' +
	short[s.startMonth - 1] +
	' — ' +
	s.endDay +
	' ' +
	short[s.endMonth - 1]
export const initial = { day: 8, month: 4, year: 1992, time: '', zone: 3 }
export type Birth = typeof initial

export function updated(b: Birth, change: Partial<Birth>) {
	const next = { ...b, ...change }
	next.day = Math.min(next.day, daysInMonth(next.month, next.year || undefined))
	return next
}
export function calculate({ month, day, year, zone, time }: Birth) {
	const cusp = isCuspDate(month, day)
	if (!year)
		return cusp
			? {
					signs: getCuspSigns(month, day),
					details: false,
					note: 'На эту дату могут приходиться два знака. Выберите год рождения.'
				}
			: { signs: [getSignByDate(month, day)], details: false, note: '' }
	const offset = russiaUtcOffset(zone, year, month, day)
	const {
		signAtStart: first,
		signAtEnd: last,
		ingressUtc
	} = getBirthDaySign(year, month, day, offset)
	if (ingressUtc === null)
		return {
			signs: [first],
			details: cusp,
			note: cusp ? 'В выбранном часовом поясе знак в этот день не менялся.' : ''
		}
	const at = new Date(ingressUtc + offset * 3600000).toISOString().slice(11, 16)
	const [h, m] = time.split(':').map(Number)
	const delta =
		(localToUtc(year, month, day, h * 60 + m, offset) - ingressUtc) / 60000
	const close = Math.abs(delta) < 20
	const signs = !time || close ? [first, last] : [delta < 0 ? first : last]
	const note =
		'Переход из знака ' +
		first.nameGenitive +
		' в знак ' +
		last.nameGenitive +
		' около ' +
		at +
		'. ' +
		(!time
			? 'Укажите местное время рождения.'
			: close
				? 'Между рождением и переходом меньше 20 минут. Погрешность расчёта не позволяет точно выбрать знак.'
				: '')
	return { signs, details: true, note }
}

export const ZONES = [
	{ offset: 2, label: 'Калининград, UTC+2' },
	{ offset: 3, label: 'Москва, UTC+3' },
	{ offset: 4, label: 'Самара, UTC+4' },
	{ offset: 5, label: 'Екатеринбург, UTC+5' },
	{ offset: 6, label: 'Омск, UTC+6' },
	{ offset: 7, label: 'Новосибирск, UTC+7' },
	{ offset: 8, label: 'Иркутск, UTC+8' },
	{ offset: 9, label: 'Якутск, UTC+9' },
	{ offset: 10, label: 'Владивосток, UTC+10' },
	{ offset: 11, label: 'Магадан, UTC+11' },
	{ offset: 12, label: 'Камчатка, UTC+12' }
]
