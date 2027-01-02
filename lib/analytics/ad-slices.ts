import tools from './ad-tools.json'
import { readStorage, writeStorage } from '@/lib/utils/safe-storage'

// Позиция в ad-tools.json — постоянный номер. Новые пути добавляем только в конец.
export const pages = ['other', 'home', 'blog', 'catalog', ...tools]
export const arms = ['banner', 'floor', 'size-a', 'size-b'] as const
export type Arm = (typeof arms)[number]
export const events = ['start', 'internal', 'minute', 'success'] as const
export type AdEvent = (typeof events)[number]

export function pageNumber(path: string) {
	if (path === '/') return 1
	if (/^\/blog(\/|$)/.test(path)) return 2
	if (/^\/tools\/?$/.test(path)) return 3
	const slug = path.match(/^\/tools\/([a-z0-9-]+)(?:\/.*)?$/)?.[1]
	const index = slug ? tools.indexOf(slug) : -1
	return index < 0 ? 0 : index + 4
}

export function slice(page: number, arm: Arm) {
	return 1000000 + page * 10 + arms.indexOf(arm)
}

export function validSlice(id: number) {
	const offset = id - 1000000
	return (
		Number.isInteger(id) &&
		offset >= 0 &&
		offset < pages.length * 10 &&
		offset % 10 < arms.length &&
		(offset >= 40 || offset % 10 < 2)
	)
}

const original = 'R-A-19531689-2'
const key = 'pixeltool:floor-size:v1'

// Второй ID — отдельный мобильный Floor Ad той же площадки. Старый Top Ad исключён.
export function floorPlan(
	page: number,
	eligible: boolean,
	alternative?: string
) {
	let arm: Arm = 'floor'
	if (
		eligible &&
		page >= 4 &&
		alternative &&
		/^R-A-19531689-(?:[4-9]|[1-9]\d+)$/.test(alternative)
	) {
		const saved = readStorage('local', key)
		if (saved === 'size-a' || saved === 'size-b') arm = saved
		else {
			const next = Math.random() < 0.5 ? 'size-a' : 'size-b'
			if (writeStorage('local', key, next)) arm = next
		}
	}
	return {
		arm,
		blockId: arm === 'size-b' ? alternative! : original,
		statId: slice(page, arm)
	}
}
