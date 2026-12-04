import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { GEOMETRY_PAGES } from '@/lib/constants/geometry-pages'
import { ZODIAC_PAGES } from '@/lib/constants/zodiac-pages'
import {
	allToolImages,
	geometryPageImage,
	zodiacSignImage
} from '@/lib/constants/tool-images'
import { getSignById, ZODIAC_SIGNS } from '@/lib/utils/zodiac'

const images = allToolImages(ZODIAC_SIGNS)

describe('картинки инструментов', () => {
	it('файлы есть, alt и подпись заполнены, id уникальны', () => {
		for (const { image } of images) {
			expect(
				existsSync(path.join(process.cwd(), 'public', image.src)),
				image.src
			).toBe(true)
			expect(image.alt.length).toBeGreaterThan(30)
			expect(image.caption.length).toBeGreaterThan(10)
		}
		const ids = images.map(({ image }) => image.id)
		expect(new Set(ids).size).toBe(ids.length)
	})

	it('картинка есть у каждой страницы знака', () => {
		for (const page of ZODIAC_PAGES) {
			const sign = getSignById(page.id)!
			expect(zodiacSignImage(sign).src).toBe(
				`/images/tools/zodiac-sign/zodiac-${page.id}.webp`
			)
		}
	})

	it('alt знака берёт даты из таблицы знаков', () => {
		expect(zodiacSignImage(getSignById('lev')!).alt).toBe(
			'Знак зодиака Лев: символ ♌, даты 23 июля — 22 августа, стихия огонь'
		)
	})

	it('картинки фигур привязаны к существующим страницам', () => {
		const withImage = GEOMETRY_PAGES.filter(page => geometryPageImage(page))
		expect(withImage.map(page => `${page.kind}/${page.slug}`).sort()).toEqual([
			'area/kruga',
			'volume/cilindra'
		])
		const paths = images.map(({ pagePath }) => pagePath)
		expect(paths).toContain('/tools/volume-calculator/cilindra')
		expect(paths).toContain('/tools/area-calculator/kruga')
	})
})
