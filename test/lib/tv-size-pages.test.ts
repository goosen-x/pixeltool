import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TV_SIZE_PAGES, tvFacts } from '@/lib/constants/tv-size-pages'
import { TV_PAGE_DIAGONALS } from '@/lib/constants/tv-size-slugs'
import { toolSubpagePaths } from '@/lib/seo/tool-subpages'
import sitemap from '@/app/sitemap'
import {
	tvDistanceImage,
	tvSizeImage
} from '@/app/tools/(widget)/tv-size/tv-images'

describe('страницы диагоналей', () => {
	it('считает размеры экрана 55 дюймов', () => {
		expect(tvFacts(55)).toMatchObject({
			w: '121,8',
			h: '68,5',
			d: '139,7',
			niche: '126',
			uhd: '1,4–2,1',
			fhd: '2,1–3,5'
		})
	})

	it('ссылки с общей страницы ведут на все страницы размеров', () => {
		expect(TV_SIZE_PAGES.map(p => p.diagonal)).toEqual([...TV_PAGE_DIAGONALS])
	})

	it('слаги, заголовки, описания и тексты не повторяются', () => {
		for (const key of [
			'slug',
			'h1',
			'metaTitle',
			'metaDescription',
			'intro'
		] as const) {
			expect(new Set(TV_SIZE_PAGES.map(p => p[key])).size, key).toBe(
				TV_SIZE_PAGES.length
			)
		}
		const questions = TV_SIZE_PAGES.flatMap(p => p.faqs.map(f => f.question))
		expect(new Set(questions).size).toBe(questions.length)
	})

	it('заголовок и описание помещаются в выдачу', () => {
		for (const page of TV_SIZE_PAGES) {
			expect(page.metaTitle.length, page.slug).toBeLessThanOrEqual(60)
			expect(page.metaDescription.length, page.slug).toBeLessThanOrEqual(160)
		}
	})

	it('для каждого размера есть обе картинки', () => {
		for (const { diagonal } of TV_SIZE_PAGES) {
			for (const image of [tvSizeImage(diagonal), tvDistanceImage(diagonal)]) {
				expect(existsSync(join('public', image.src)), image.src).toBe(true)
			}
		}
	})

	it('страницы есть в карте сайта и в реестре подстраниц', async () => {
		const urls = (await sitemap()).map(entry => entry.url)
		for (const { slug } of TV_SIZE_PAGES) {
			expect(urls.some(url => url.endsWith(`/tools/tv-size/${slug}`))).toBe(
				true
			)
			expect(toolSubpagePaths()).toContain(`tv-size/${slug}`)
		}
	})
})
