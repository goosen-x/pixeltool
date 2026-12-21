import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('dns/promises', () => {
	const lookup = vi.fn(async () => [{ address: '109.196.103.242', family: 4 }])
	return { lookup, default: { lookup } }
})

import { GET } from '../route'
import { tlsCertMessage } from '../tls-errors'

function tlsFailure(code: string) {
	return new TypeError('fetch failed', { cause: { code } })
}

async function check(url: string) {
	const response = await GET(
		new NextRequest(
			`http://localhost/api/opengraph-validator?url=${encodeURIComponent(url)}`
		)
	)
	return { status: response.status, body: await response.json() }
}

describe('tlsCertMessage', () => {
	it('объясняет сертификат на чужой домен', () => {
		expect(tlsCertMessage(tlsFailure('ERR_TLS_CERT_ALTNAME_INVALID'))).toMatch(
			/выписан на другой домен/
		)
	})

	it('объясняет истёкший и самоподписанный сертификат', () => {
		expect(tlsCertMessage(tlsFailure('CERT_HAS_EXPIRED'))).toMatch(/истёк/)
		expect(tlsCertMessage(tlsFailure('DEPTH_ZERO_SELF_SIGNED_CERT'))).toMatch(
			/самоподписанный/
		)
	})

	it('не трогает прочие сетевые ошибки', () => {
		expect(tlsCertMessage(tlsFailure('ECONNREFUSED'))).toBeNull()
		expect(tlsCertMessage(new Error('fetch failed'))).toBeNull()
		expect(tlsCertMessage('строка')).toBeNull()
	})
})

describe('GET /api/opengraph-validator', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
	})

	// Отзыв 24.11.2026: https://og:inbox@yuriyp.ru. Логин отбрасываем, а сам сайт
	// отдаёт сертификат от scan-build.ru: человек должен узнать именно это.
	it('называет проблему с сертификатом, а не «не удалось соединиться»', async () => {
		const fetchMock = vi.fn(async () => {
			throw tlsFailure('ERR_TLS_CERT_ALTNAME_INVALID')
		})
		vi.stubGlobal('fetch', fetchMock)

		const { status, body } = await check('https://og:inbox@yuriyp.ru')

		expect(fetchMock.mock.calls[0][0]).toBe('https://yuriyp.ru/')
		expect(status).toBe(502)
		expect(body.expected).toBe(true)
		expect(body.error).toMatch(/выписан на другой домен/)
	})

	// Отзыв 04.12.2026, hvalynsk.com: заголовки пришли сразу, а тело страницы
	// упёрлось в AbortSignal.timeout() из safeFetch. Раньше это был общий 500.
	it('медленную отдачу страницы объясняет как таймаут, а не как наш сбой', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(
				async () =>
					({
						ok: true,
						status: 200,
						url: 'https://www.hvalynsk.com/kafe/',
						headers: new Headers(),
						text: async () => {
							// В Node undici бросает DOMException, она наследует
							// Error; в jsdom-окружении тестов DOMException другой,
							// поэтому воспроизводим ту же пару name/message.
							const timeout = new Error(
								'The operation was aborted due to timeout'
							)
							timeout.name = 'TimeoutError'
							throw timeout
						}
					}) as unknown as Response
			)
		)

		const { status, body } = await check('https://www.hvalynsk.com/kafe/')

		expect(status).toBe(408)
		expect(body.expected).toBe(true)
		expect(body.error).toMatch(/отвечал слишком медленно/)
	})

	it('обычный обрыв соединения по-прежнему отвечает общим текстом', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => {
				throw tlsFailure('ECONNREFUSED')
			})
		)

		const { body } = await check('https://example.ru')

		expect(body.error).toMatch(/Не удалось соединиться с сайтом/)
	})
})

describe('формат страницы и изображения', () => {
	afterEach(() => vi.unstubAllGlobals())

	it.each(['image/jpeg', 'image/png', 'application/pdf'])(
		'отклоняет %s до чтения тела и не выдаёт результат проверки тегов',
		async contentType => {
			const text = vi.fn()
			const cancel = vi.fn()
			vi.stubGlobal(
				'fetch',
				vi.fn(async () => ({
					ok: true,
					status: 200,
					headers: new Headers({ 'Content-Type': contentType }),
					text,
					body: { cancel }
				}))
			)
			const { status, body } = await check(
				'https://li-pic.com/img/4e8e/a9770a70f8.jpg'
			)
			expect(status).toBe(422)
			expect(body.expected).toBe(true)
			expect(body.error).toMatch(/страниц/)
			expect(text).not.toHaveBeenCalled()
			expect(cancel).toHaveBeenCalledOnce()
			expect(body.ogTags).toBeUndefined()
		}
	)

	it.each(['text/html; charset=utf-8', 'application/xhtml+xml', ''])(
		'разбирает HTML с типом «%s», выбирает первую картинку и учитывает редирект',
		async contentType => {
			const fetchMock = vi
				.fn()
				.mockResolvedValueOnce({
					ok: true,
					status: 200,
					url: 'https://example.com/articles/post/',
					headers: new Headers(
						contentType ? { 'Content-Type': contentType } : {}
					),
					text: async () => `<meta property="og:title" content="Заголовок &amp; текст">
					<meta property="og:image" content="cover.jpg">
					<meta property="og:image" content="second.jpg">`
				})
				.mockResolvedValueOnce(
					new Response(null, { headers: { 'Content-Type': 'image/jpeg' } })
				)
			vi.stubGlobal('fetch', fetchMock)
			const { status, body } = await check('https://example.com/old')
			expect(status).toBe(200)
			expect(body.ogTags['og:title']).toBe('Заголовок & текст')
			expect(body.ogTags['og:image']).toBe(
				'https://example.com/articles/post/cover.jpg'
			)
			expect(fetchMock.mock.calls[1][0]).toBe(
				'https://example.com/articles/post/cover.jpg'
			)
		}
	)
})
