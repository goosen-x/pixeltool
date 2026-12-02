import { describe, expect, it } from 'vitest'
import { extractVideoId } from '../youtube'

const ID = 'dQw4w9WgXcQ'

describe('extractVideoId', () => {
	it.each([
		ID,
		`  ${ID}  `,
		`https://www.youtube.com/watch?v=${ID}`,
		`https://youtube.com/watch?v=${ID}&t=42s`,
		`https://www.youtube.com/watch?feature=share&v=${ID}`,
		`https://m.youtube.com/watch?v=${ID}`,
		`https://music.youtube.com/watch?v=${ID}&list=RD`,
		`youtube.com/watch?v=${ID}`,
		`https://youtu.be/${ID}`,
		`https://youtu.be/${ID}?si=AbCdEf123`,
		`https://www.youtube.com/embed/${ID}?autoplay=1`,
		`https://www.youtube-nocookie.com/embed/${ID}`,
		`https://www.youtube.com/v/${ID}`,
		`https://youtube.com/shorts/${ID}?feature=share`,
		`https://www.youtube.com/live/${ID}?si=x`
	])('находит id в %s', input => {
		expect(extractVideoId(input)).toBe(ID)
	})

	it.each([
		'',
		'   ',
		'привет',
		'https://example.com/watch?v=dQw4w9WgXcQ',
		'https://www.youtube.com/@channel',
		'https://www.youtube.com/watch?v=short',
		'https://vimeo.com/123456789'
	])('не находит id в «%s»', input => {
		expect(extractVideoId(input)).toBeNull()
	})
})
