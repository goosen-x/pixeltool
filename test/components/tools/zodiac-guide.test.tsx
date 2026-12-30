import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import ZodiacSignPage from '@/app/tools/(widget)/zodiac-sign/[sign]/page'
import { SignGuide } from '@/app/tools/(widget)/zodiac-sign/[sign]/SignGuide'
import { ZODIAC_PAGES } from '@/lib/constants/zodiac-pages'
import { ZODIAC_SIGNS, getSignById } from '@/lib/utils/zodiac'
import { daytimeExample } from '@/lib/zodiac-guide'
import { calculate } from '@/components/tools/esoteric/birth'
import { toolImageSchema } from '@/lib/seo/tool-image'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'

describe('Страницы знаков зодиака', () => {
	it('есть по одной странице на каждый сектор круга', () => {
		expect(ZODIAC_PAGES.map(p => p.id).sort()).toEqual(
			ZODIAC_SIGNS.map(s => s.id).sort()
		)
	})
	it.each(ZODIAC_PAGES)('$id: FAQ завершает страницу', async page => {
		const content = await ZodiacSignPage({
			params: Promise.resolve({ sign: page.id })
		})
		const container = document.createElement('div')
		container.innerHTML = renderToStaticMarkup(content)
		const sections = Array.from(
			container.querySelectorAll('h2'),
			h => h.textContent
		)
		expect(sections.at(-1)).toBe('Частые вопросы')
		expect(
			container.textContent.trim().endsWith(page.faqs.at(-1)!.answer)
		).toBe(true)
	})

	it.each(ZODIAC_PAGES)(
		'$id: полное описание, FAQ и проверяемый пример',
		page => {
			const sign = getSignById(page.id)!
			const previous = ZODIAC_SIGNS[(ZODIAC_SIGNS.indexOf(sign) + 11) % 12]
			expect(
				new Set(page.faqs.map(f => f.question)).size
			).toBeGreaterThanOrEqual(5)
			expect(page.faqs.every(f => f.answer.trim().length > 0)).toBe(true)
			expect(page.metaTitle.length).toBeLessThanOrEqual(60)
			expect(page.metaDescription.length).toBeLessThanOrEqual(155)
			const container = document.createElement('div')
			container.innerHTML = renderToStaticMarkup(
				<SignGuide page={page} sign={sign} />
			)
			expect(container.querySelectorAll('h2')).toHaveLength(4)
			expect(container.querySelectorAll('table')).toHaveLength(2)
			expect(container.querySelectorAll('ol li')).toHaveLength(3)
			expect(
				container.querySelectorAll('a[href^="/tools/"]').length
			).toBeGreaterThanOrEqual(3)
			expect(
				container.textContent.trim().split(/\s+/).length
			).toBeGreaterThanOrEqual(500)
			const image = toolDiagrams[`zodiac-${page.id}`]
			expect(container.querySelector('img')?.getAttribute('src')).toBe(
				image.src
			)
			expect(
				toolImageSchema('zodiac-' + sign.id, 'https://pixeltool.pro')
			).toMatchObject({
				image: {
					'@type': 'ImageObject',
					contentUrl: 'https://pixeltool.pro' + image.src
				}
			})
			const example = daytimeExample(sign)
			const result = (time: string) =>
				calculate({ ...example, zone: 3, time }).signs
			expect(result('06:00')).toEqual([previous])
			expect(result('18:00')).toEqual([sign])
			expect(result(example.time)).toEqual([previous, sign])
			expect(image.alt).toContain(example.date + ' ' + example.year)
			expect(image.alt).toContain(example.time)
		}
	)
})
