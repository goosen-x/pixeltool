import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { imageSitemapPages, imageSitemapXml } from '@/lib/seo/image-sitemap'

const pages = imageSitemapPages()

describe('sitemap картинок', () => {
	it('у каждой картинки есть файл в public/', () => {
		for (const page of pages) {
			for (const src of page.images) {
				expect(existsSync(path.join(process.cwd(), 'public', src)), src).toBe(
					true
				)
			}
		}
	})

	it('одна запись на страницу, картинки не повторяются', () => {
		const paths = pages.map(page => page.path)
		expect(new Set(paths).size).toBe(paths.length)
		const all = pages.flatMap(page => page.images)
		expect(new Set(all).size).toBe(all.length)
	})

	it('содержит tv-size, зодиак, Морзе, цилиндр и круг', () => {
		const byPath = Object.fromEntries(
			pages.map(page => [page.path, page.images])
		)
		expect(byPath['/tools/tv-size']).toHaveLength(8)
		expect(byPath['/tools/zodiac-sign']).toEqual([
			'/images/tools/zodiac-sign/znaki-zodiaka-po-datam.webp'
		])
		expect(byPath['/tools/zodiac-sign/lev']).toEqual([
			'/images/tools/zodiac-sign/zodiac-lev.webp'
		])
		expect(byPath['/tools/morse-code-translator']).toHaveLength(2)
		expect(byPath['/tools/volume-calculator/cilindra']).toEqual([
			'/images/tools/volume-calculator/obem-cilindra.webp'
		])
		expect(byPath['/tools/area-calculator/kruga']).toEqual([
			'/images/tools/area-calculator/ploshchad-kruga.webp'
		])
		expect(
			pages.filter(p => p.path.startsWith('/tools/zodiac-sign/'))
		).toHaveLength(12)
	})

	it('в XML у url сначала loc, потом картинки, без lastmod', () => {
		const xml = imageSitemapXml('https://example.com', [
			{ path: '/tools/a&b', images: ['/x.webp'] }
		])
		expect(xml).toContain(
			'<url>\n\t\t<loc>https://example.com/tools/a&amp;b</loc>\n\t\t<image:image>'
		)
		expect(xml).toContain('<image:loc>https://example.com/x.webp</image:loc>')
		expect(xml).not.toContain('lastmod')
	})
})
