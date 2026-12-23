import { describe, expect, it } from 'vitest'
import robots from '@/app/robots'

describe('robots.txt', () => {
	const { rules } = robots()
	const groups = Array.isArray(rules) ? rules : [rules]

	it('не закрывает скрипты, стили и картинки Next.js ни одному боту', () => {
		for (const group of groups) {
			const disallow = [group.disallow ?? []].flat()
			expect(
				disallow.filter(rule => rule.startsWith('/_next')),
				String(group.userAgent)
			).toEqual([])
		}
	})

	it('служебные разделы закрыты каждому боту', () => {
		for (const group of groups) {
			const disallow = [group.disallow ?? []].flat()
			expect(disallow, String(group.userAgent)).toEqual(
				expect.arrayContaining(['/api/', '/dev/', '/private/'])
			)
		}
	})
})
