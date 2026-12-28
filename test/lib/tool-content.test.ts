import { join } from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { widgetFaqs } from '@/lib/constants/widget-faqs'
import { publicWidgets } from '@/lib/constants/widgets'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import { toolImageSchema } from '@/lib/seo/tool-image'

const site = 'https://pixeltool.pro'

describe('Страницы опубликованных инструментов', () => {
	it.each(publicWidgets)('$path — метаданные и вопросы', widget => {
		const { title, description } = buildWidgetMetadata(widget.path)
		expect(title).toBeTruthy()
		expect(description).toBeTruthy()
		expect(String(title).length).toBeLessThanOrEqual(60)
		expect(description!.length).toBeLessThanOrEqual(155)
		const questions = widgetFaqs[widget.id].map(faq => faq.question)
		expect(questions.length).toBeGreaterThanOrEqual(4)
		expect(new Set(questions).size).toBe(questions.length)
	})

	it.each(publicWidgets)(
		'$path — размер и формат иллюстрации совпадают с JSON-LD',
		async widget => {
			const { image } = toolImageSchema(widget.path, site)
			if (!image) throw new Error('Для инструмента не указана иллюстрация')
			expect(image.name.trim()).not.toBe('')
			const file = join('public', new URL(image.contentUrl).pathname)
			const { width, height, format } = await sharp(file).metadata()
			expect([width, height]).toEqual([image.width, image.height])
			expect('image/' + format).toBe(image.encodingFormat)
			if ('thumbnailUrl' in image) {
				const thumbnail = join('public', new URL(image.thumbnailUrl).pathname)
				expect(await sharp(thumbnail).metadata()).toMatchObject({
					width: 800,
					height: 450,
					format: 'webp'
				})
			}
		}
	)

	it('отличает схему от снимка интерфейса', () => {
		for (const slug of ['production-calendar', 'brick-calculator', 'tv-size']) {
			expect(toolImageSchema(slug, site)).not.toHaveProperty('screenshot')
		}
		const inn = toolImageSchema('inn-checker', site)
		expect(inn).toHaveProperty('screenshot', inn.image?.contentUrl)
	})
})
