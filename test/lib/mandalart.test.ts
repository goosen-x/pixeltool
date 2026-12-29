import { expect, it } from 'vitest'
import {
	createPlan,
	examplePlan,
	parsePlan,
	gridCell,
	progress
} from '@/lib/utils/mandalart'

it('отображает одну цель, восемь пар направлений и 64 уникальных шага', () => {
	const cells = Array.from({ length: 81 }, (_, i) =>
		gridCell(Math.floor(i / 9), i % 9)
	)
	expect(cells[40]).toEqual({ area: -1, action: -1 })
	expect(cells.filter(c => c.area < 0)).toHaveLength(1)
	for (let area = 0; area < 8; area++) {
		const group = cells.filter(c => c.area === area)
		expect(group.map(c => c.action).sort((a, b) => a - b)).toEqual([
			-1, -1, 0, 1, 2, 3, 4, 5, 6, 7
		])
	}
	expect(gridCell(0, 0)).toEqual({ area: 0, action: 0 })
	expect(gridCell(8, 8)).toEqual({ area: 7, action: 7 })
	expect(gridCell(3, 3)).toEqual(gridCell(1, 1))
})

it('считает только заполненные шаги и сохраняет отдельную копию примера', () => {
	const p = createPlan()
	expect(progress(p)).toEqual({ total: 0, done: 0, percent: 0 })
	p.areas[2].actions[0] = { text: 'Сделать первое фото', done: true }
	p.areas[2].actions[1].text = 'Распечатать'
	expect(progress(p)).toEqual({ total: 2, done: 1, percent: 50 })
	expect(progress(examplePlan())).toEqual({ total: 24, done: 6, percent: 25 })
	expect(progress(createPlan()).total).toBe(0)
})

it('проверяет дату, структуру и повреждённые записи', () => {
	const p = examplePlan()
	p.deadline = '2028-02-29'
	expect(parsePlan(JSON.stringify(p))).toEqual(p)
	for (const raw of [
		'',
		'null',
		'{}',
		'{',
		JSON.stringify({ ...p, areas: [] }),
		JSON.stringify({ ...p, deadline: '2027-02-29' })
	])
		expect(parsePlan(raw)).toBeNull()
	p.areas[3].actions.pop()
	expect(parsePlan(JSON.stringify(p))).toBeNull()
})
