import { describe, expect, it } from 'vitest'
import { buildValidation } from '../validation'

const base = {
	'og:title': 'The Rock',
	'og:type': 'video.movie',
	'og:url': 'https://example.com/rock',
	'og:image': 'https://example.com/rock.jpg'
}

describe('проверка по спецификации ogp.me', () => {
	it('принимает четыре обязательных тега без необязательного описания', () => {
		const { result } = buildValidation('https://example.com', base, {})
		expect(result.isValid).toBe(true)
		expect(result.missingTags).toEqual([])
		expect(result.recommendations.join()).toContain('og:description')
	})

	it('не считает описание заменой обязательной картинки', () => {
		const tags: Record<string, string> = { ...base }
		delete tags['og:image']
		const { result } = buildValidation(
			'https://example.com',
			{
				...tags,
				'og:description': 'Описание'
			},
			{}
		)
		expect(result.isValid).toBe(false)
		expect(result.missingTags).toEqual(['og:image'])
	})

	it('у пустой страницы находит ровно четыре отсутствующих обязательных тега', () => {
		const { result } = buildValidation('https://example.com', {}, {})
		expect(result.missingTags).toEqual([
			'og:title',
			'og:image',
			'og:url',
			'og:type'
		])
	})

	it('не подменяет обязательные OG-теги тегами Twitter', () => {
		const { result } = buildValidation(
			'https://example.com',
			{},
			{
				'twitter:title': 'Title',
				'twitter:image': 'https://example.com/image.jpg'
			}
		)
		expect(result.isValid).toBe(false)
		expect(result.missingTags).toHaveLength(4)
	})
})
