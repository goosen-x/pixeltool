import {
	dayKind,
	formatHours,
	formatPeriod,
	MONTH_NAMES,
	monthGrid,
	normHours,
	restPeriods,
	summarizeMonths,
	WEEK_HOURS,
	WEEKDAY_NAMES
} from './production-calendar'

/**
 * Календарь на одном листе А4: двенадцать месяцев, итоги и длинные выходные.
 *
 * Отдельный документ, а не стили печати для страницы: на бумаге не нужны
 * меню, тексты и кнопки сайта, и лист должен быть ровно один. Праздники
 * обведены рамкой, поэтому видны и на чёрно-белом принтере.
 */
export function calendarPrintHtml(year: number): string {
	const total = summarizeMonths(year, 0, 11)
	const months = MONTH_NAMES.map((name, month) => {
		const summary = summarizeMonths(year, month)
		const cells = monthGrid(year, month)
			.map(date => {
				if (!date) return '<i></i>'
				const kind = dayKind(date)
				return `<i class="${kind}">${date.getDate()}${kind === 'short' ? '*' : ''}</i>`
			})
			.join('')
		const head = WEEKDAY_NAMES.map(day => `<b>${day}</b>`).join('')
		return `<section><h2>${name}</h2><div class="grid">${head}${cells}</div><p>${summary.workdays} раб. дн., ${WEEK_HOURS.map(hours => formatHours(normHours(summary, hours))).join(' / ')} ч</p></section>`
	}).join('')
	const rest = restPeriods(year)
		.map(period => formatPeriod(period))
		.join(', ')

	return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Производственный календарь ${year}</title><style>
@page{size:A4 portrait;margin:10mm}
*{box-sizing:border-box;margin:0}
body{font:13px/1.35 Arial,Helvetica,sans-serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1{font-size:22px;text-align:center}
.sum{text-align:center;margin:4px 0 16px;font-size:12px}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 20px}
section{break-inside:avoid}
h2{font-size:15px;text-align:center;margin-bottom:3px}
.grid{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:1px}
.grid b{font-size:10px;color:#555;font-weight:400}
.grid i{font-style:normal;height:23px;line-height:21px;border:1px solid transparent;border-radius:3px}
.weekend,.holiday,.moved{color:#c00;font-weight:700}
.holiday,.moved{border-color:#c00!important}
.holiday{background:#fdd}
section p{font-size:10px;text-align:center;color:#333;margin-top:2px}
footer{margin-top:16px;font-size:11px;border-top:1px solid #999;padding-top:6px}
footer p+p{margin-top:3px}
</style></head><body><h1>Производственный календарь ${year}</h1><p class="sum">${total.workdays} рабочих дней, ${total.daysOff} выходных и праздников.<br>Норма: ${WEEK_HOURS.map(hours => `${formatHours(normHours(total, hours))} ч при ${hours}-часовой неделе`).join(', ')}</p><main>${months}</main><footer><p>Отдыхаем: ${rest}, 31 декабря.</p><p>В рамке праздники и перенесённые выходные. * рабочий день короче на час. Под месяцем часы при 40, 36 и 24-часовой неделе.</p><p>pixeltool.pro</p></footer></body></html>`
}

/** Печать через скрытый iframe: вкладка с календарём остаётся на месте. */
export function printCalendar(year: number): void {
	document.getElementById('calendar-print')?.remove()
	const frame = document.createElement('iframe')
	frame.id = 'calendar-print'
	frame.title = `Производственный календарь ${year} для печати`
	frame.style.cssText =
		'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
	frame.onload = () => {
		frame.contentWindow?.focus()
		frame.contentWindow?.print()
	}
	frame.srcdoc = calendarPrintHtml(year)
	document.body.append(frame)
}
