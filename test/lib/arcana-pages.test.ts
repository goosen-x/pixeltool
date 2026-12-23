import { describe, expect, it } from 'vitest'
import sitemap from '@/app/sitemap'
import {
	ARCANA_PAGES,
	ARCANA_POSITION_GROUPS,
	arcanaNeverInCenter,
	getCenterExamples,
	getPointShare
} from '@/lib/constants/arcana-pages'
import { COUPLE_MEANINGS } from '@/lib/data/destiny-matrix-couple'
import { getPositionalMeaning } from '@/lib/data/destiny-matrix-meanings'
import { toolSubpagePaths } from '@/lib/seo/tool-subpages'
import {
	calculateCoupleMatrix,
	calculateDestinyMatrix,
	calculateFullDestinyMatrix,
	reduceTo22
} from '@/lib/utils/destiny-matrix'

describe('страницы арканов', () => {
	it('22 страницы, под каждую точку есть текст', () => {
		expect(ARCANA_PAGES).toHaveLength(22)
		for (const { number } of ARCANA_PAGES) {
			for (const { key } of ARCANA_POSITION_GROUPS.flatMap(g => g.points)) {
				expect(
					getPositionalMeaning(key, number),
					`${key}:${number}`
				).toBeTruthy()
			}
		}
	})

	it('заголовки и описания помещаются в выдачу', () => {
		for (const page of ARCANA_PAGES) {
			expect(page.metaTitle.length, page.slug).toBeLessThanOrEqual(60)
			expect(page.metaDescription.length, page.slug).toBeLessThanOrEqual(160)
		}
	})

	it('доли по центру складываются в 100%, а недостижимые арканы названы верно', () => {
		const sum = ARCANA_PAGES.reduce(
			(acc, page) => acc + getPointShare('center', page.number),
			0
		)
		expect(sum).toBeCloseTo(100, 6)
		expect(arcanaNeverInCenter()).toEqual([1, 2, 15, 17, 19, 21])
	})

	it('даты в примерах действительно дают этот аркан', () => {
		for (const { number } of ARCANA_PAGES) {
			for (const date of getCenterExamples(number)) {
				const [d, m, y] = date.split('.').map(Number)
				expect(calculateDestinyMatrix(d, m, y).center).toBe(number)
			}
		}
		expect(getCenterExamples(5)).toHaveLength(3)
	})

	it('страницы есть в карте сайта и в реестре', async () => {
		const urls = (await sitemap()).map(entry => entry.url)
		const slugs = ['arkany', 'sovmestimost', ...ARCANA_PAGES.map(p => p.slug)]
		for (const slug of slugs) {
			const path = `destiny-matrix-calculator/${slug}`
			expect(urls.filter(url => url.endsWith(`/tools/${path}`))).toHaveLength(1)
			expect(toolSubpagePaths()).toContain(path)
		}
	})
})

describe('матрица пары', () => {
	const first = { day: 17, month: 3, year: 1994 }
	const second = { day: 8, month: 4, year: 1992 }

	it('складывает точки попарно и не зависит от порядка', () => {
		// 17+8=25→7, 3+4=7, 5+21=26→8; 7+7+8=22; 22+22=44→8
		const couple = calculateCoupleMatrix(first, second)
		expect(couple).toMatchObject({
			day: 7,
			month: 7,
			year: 8,
			fourth: 22,
			center: 8
		})
		expect(calculateCoupleMatrix(second, first)).toEqual(couple)
	})

	it('личная матрица после рефакторинга считает то же самое', () => {
		expect(calculateFullDestinyMatrix(17, 3, 1994)).toMatchObject({
			day: 17,
			month: 3,
			year: 5,
			fourth: 7,
			center: 5,
			m: 12,
			n: 19
		})
	})

	it('текст есть для каждого аркана, который может выйти, и только для них', () => {
		const centers = new Set<number>()
		const fourths = new Set<number>()
		for (let a = 2; a <= 22; a++)
			for (let b = 2; b <= 22; b++)
				for (let c = 2; c <= 22; c++) {
					const d = reduceTo22(a + b + c)
					fourths.add(d)
					centers.add(reduceTo22(a + b + c + d))
				}
		const sorted = (set: Set<number>) => [...set].sort((x, y) => x - y)
		const keys = Object.keys(COUPLE_MEANINGS).map(Number)
		expect(keys).toEqual(sorted(fourths))
		expect(keys.filter(n => COUPLE_MEANINGS[n]?.center)).toEqual(
			sorted(centers)
		)
	})
})
