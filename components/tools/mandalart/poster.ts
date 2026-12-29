import {
	createPlan,
	gridCell,
	progress,
	type Plan
} from '@/lib/utils/mandalart'

export type Format = 'a4' | 'a3' | 'wall' | 'empty'

async function font(name: string) {
	const response = await fetch('/fonts/' + name + '.ttf')
	if (!response.ok) throw new Error('Не удалось загрузить шрифт')
	const bytes = new Uint8Array(await response.arrayBuffer())
	let binary = ''
	for (let i = 0; i < bytes.length; i += 32768)
		binary += String.fromCharCode(...bytes.subarray(i, i + 32768))
	return btoa(binary)
}

export async function makePoster(source: Plan, format: Format) {
	const [{ jsPDF }, regular, bold] = await Promise.all([
		import('jspdf'),
		font('Roboto-Regular'),
		font('Onest-Bold')
	])
	const paper = format === 'a3' ? 'a3' : 'a4'
	const plan = format === 'empty' ? createPlan() : source
	const pdf = new jsPDF({
		orientation: 'landscape',
		unit: 'pt',
		format: paper,
		compress: true,
		putOnlyUsedFonts: true
	})
	for (const [name, data] of [
		['Onest', bold],
		['Roboto', regular]
	]) {
		pdf.addFileToVFS(name + '.ttf', data)
		pdf.addFont(name + '.ttf', name, 'normal')
	}
	pdf.setProperties({
		title: 'Мандаларт • ' + (plan.goal || 'План достижения цели')
	})
	const { done, total } = progress(plan)
	const w = pdf.internal.pageSize.getWidth(),
		h = pdf.internal.pageSize.getHeight()
	const s = w / 842
	const margin = 26 * s,
		top = 57 * s,
		gap = 5 * s
	const wall = format === 'wall'
	const count = wall ? 3 : 9
	const cellWidth = (w - 2 * margin - (wall ? 0 : gap * 2)) / count
	const cellHeight = (h - top - 33 * s - (wall ? 0 : gap * 2)) / count
	const ink = '#182337',
		blue = '#1557bc'
	function text(
		value: string,
		x: number,
		y: number,
		width: number,
		height: number,
		baseSize: number,
		strong: boolean,
		color: string,
		align: 'left' | 'center' | 'right' = 'center'
	) {
		pdf.setFont(strong ? 'Onest' : 'Roboto')
		let size = baseSize * s
		let lines: string[]
		do {
			pdf.setFontSize(size)
			lines = pdf.splitTextToSize(value, width)
			if (lines.length * size * 1.16 <= height) break
			size -= 0.25 * s
		} while (size > 3 * s)
		pdf.setTextColor(color)
		pdf.text(lines, x, y + size * 0.32 - (lines.length - 1) * size * 0.58, {
			align,
			lineHeightFactor: 1.16
		})
	}

	for (let page = 0; page < (wall ? 9 : 1); page++) {
		if (page) pdf.addPage(paper, 'landscape')
		const index = page < 4 ? page : page - 1
		const title = wall
			? page === 4
				? 'Главная цель'
				: plan.areas[index].title || 'Направление ' + (index + 1)
			: 'Мандаларт'
		text(title, margin, 31 * s, 510 * s, 38 * s, 19, true, ink, 'left')
		const status = [
			plan.deadline && 'До ' + plan.deadline.split('-').reverse().join('.'),
			total > 0 && 'Готово ' + done + ' из ' + total
		]
			.filter(Boolean)
			.join('    /    ')
		text(
			status || 'Дата   ____ . ____ . ________',
			w - margin,
			32 * s,
			250 * s,
			20 * s,
			11,
			false,
			blue,
			'right'
		)
		for (let row = 0; row < count; row++) {
			for (let col = 0; col < count; col++) {
				const r = wall ? Math.floor(page / 3) * 3 + row : row
				const c = wall ? (page % 3) * 3 + col : col
				const { area, action } = gridCell(r, c)
				const goal = area === -1
				const heading = action === -1
				const step = heading ? null : plan.areas[area].actions[action]
				const value = goal
					? plan.goal
					: step
						? step.text
						: plan.areas[area].title
				const x = margin + col * cellWidth + Math.floor(col / 3) * gap
				const y = top + row * cellHeight + Math.floor(row / 3) * gap
				const fill = goal
					? '#d2e5ff'
					: heading
						? '#edf4ff'
						: step?.done
							? '#eff9f4'
							: '#ffffff'
				pdf.setFillColor(fill)
				pdf.setDrawColor(heading ? '#779ed3' : '#bac6d8')
				pdf.setLineWidth((heading ? 1 : 0.5) * s)
				pdf.roundedRect(
					x + s,
					y + s,
					cellWidth - 2 * s,
					cellHeight - 2 * s,
					3 * s,
					3 * s,
					'FD'
				)
				const pad = (wall ? 12 : 5) * s
				const box = (wall ? 10 : 5) * s
				if (step) {
					pdf.setDrawColor(step.done ? '#177452' : '#8294ac')
					pdf.setLineWidth(0.7 * s)
					pdf.rect(x + pad, y + pad, box, box)
					if (step.done) {
						pdf.setLineWidth(1.15 * s)
						pdf.lines(
							[
								[box * 0.28, box * 0.3],
								[box * 0.65, -box * 0.77]
							],
							x + pad + box * 0.15,
							y + pad + box * 0.49
						)
					}
				}
				const offset = heading ? 0 : box + 2 * s
				text(
					value,
					x + cellWidth / 2,
					y + (cellHeight + offset) / 2,
					cellWidth - pad * 2,
					cellHeight - pad * 2 - offset,
					wall ? (heading ? 22 : 17) : heading ? 10 : 8.7,
					heading,
					heading ? blue : ink
				)
			}
		}
		text(
			wall
				? 'Лист ' +
						(page + 1) +
						' из 9   /   Ряд ' +
						(Math.floor(page / 3) + 1) +
						', столбец ' +
						((page % 3) + 1)
				: '1 цель    /    8 направлений    /    64 шага',
			margin,
			h - 18 * s,
			400 * s,
			14 * s,
			9,
			false,
			ink,
			'left'
		)
		text(
			'PixelTool   /   pixeltool.pro/tools/mandalart',
			w - margin,
			h - 18 * s,
			250 * s,
			14 * s,
			9,
			false,
			blue,
			'right'
		)
	}
	return pdf
}
