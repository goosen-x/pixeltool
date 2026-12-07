import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	downloadPercent,
	EXPECTED_DOWNLOAD_BYTES,
	IMGLY_DATA_VERSION,
	MODEL_PROXY_PATH,
	upstreamUrl
} from '../model-source'
import { describeError, isHeic } from '../errors'
import { GET } from '../model/[version]/[file]/route'

const CHUNK = 'f27ae13d9f59f61a6a1b5d9a91c203f2c613346083f02072c27c91672ccda8cf'

describe('model-source', () => {
	it('версия данных совпадает с установленным пакетом', () => {
		const pkg = JSON.parse(
			readFileSync(
				resolve(
					process.cwd(),
					'node_modules/@imgly/background-removal/package.json'
				),
				'utf8'
			)
		)
		expect(IMGLY_DATA_VERSION).toBe(pkg.version)
		expect(MODEL_PROXY_PATH).toBe(
			`/tools/remove-background/model/${pkg.version}/`
		)
	})

	it('пропускает только resources.json и sha256-куски', () => {
		expect(upstreamUrl('1.7.0', 'resources.json')).toBe(
			'https://staticimgly.com/@imgly/background-removal-data/1.7.0/dist/resources.json'
		)
		expect(upstreamUrl('1.7.0', CHUNK)).toMatch(/\/1\.7\.0\/dist\/f27a/)
		expect(upstreamUrl('1.7.0', '../secret')).toBeNull()
		expect(upstreamUrl('1.7.0', 'index.html')).toBeNull()
		expect(upstreamUrl('1.7.0', CHUNK.toUpperCase())).toBeNull()
		expect(upstreamUrl('latest', CHUNK)).toBeNull()
		expect(upstreamUrl('1.7.0/../x', CHUNK)).toBeNull()
	})

	it('процент загрузки не прыгает назад, когда появляется новый файл', () => {
		expect(downloadPercent([])).toBeNull()
		// Первым докачался кусок wasm: раньше это было 4/12 = 33%.
		const wasm = { current: 4_194_304, total: 11_819_815 }
		const first = downloadPercent([wasm])!
		expect(first).toBe(7)
		// Потом пришёл первый кусок модели, раньше тут было 8/56 = 15% после 33%.
		const model = { current: 4_194_304, total: 44_348_940 }
		expect(downloadPercent([wasm, model])!).toBeGreaterThanOrEqual(first)
	})

	it('всё скачано — ровно 100%', () => {
		const parts = [
			{ current: 44_348_940, total: 44_348_940 },
			{ current: 11_819_815, total: 11_819_815 },
			{ current: 25_539, total: 25_539 }
		]
		expect(parts.reduce((s, p) => s + p.total, 0)).toBe(EXPECTED_DOWNLOAD_BYTES)
		expect(downloadPercent(parts)).toBe(100)
	})
})

describe('describeError', () => {
	const jpg = { name: 'photo.jpg', type: 'image/jpeg' }

	it('HEIC узнаётся по типу и по расширению', () => {
		expect(isHeic({ name: 'IMG_0001.HEIC', type: '' })).toBe(true)
		expect(isHeic({ name: 'x', type: 'image/heif' })).toBe(true)
		expect(isHeic(jpg)).toBe(false)
		const result = describeError(new Error('decode'), {
			name: 'IMG_0001.heic',
			type: 'image/heic'
		})
		expect(result.text).toContain('HEIC')
		expect(result.canRetry).toBe(false)
	})

	it('обрыв загрузки модели — про сеть и с повтором', () => {
		const result = describeError(new TypeError('Failed to fetch'), jpg)
		expect(result.text).toContain('скачать модель')
		expect(result.canRetry).toBe(true)
		expect(describeError(new TypeError('Load failed'), jpg).canRetry).toBe(true)
	})

	it('нехватка памяти — совет уменьшить фото', () => {
		const result = describeError(
			new RangeError('Array buffer allocation failed'),
			jpg
		)
		expect(result.text).toContain('2000')
		expect(result.canRetry).toBe(false)
	})

	it('прочее — общая фраза', () => {
		expect(describeError(new Error('boom'), jpg).text).toContain(
			'Не получилось обработать фото'
		)
	})
})

describe('route model/[version]/[file]', () => {
	afterEach(() => vi.unstubAllGlobals())

	const call = (version: string, file: string) =>
		GET(new Request('http://localhost/'), {
			params: Promise.resolve({ version, file })
		})

	it('чужие пути — 404 без запроса наружу', async () => {
		const fetchMock = vi.fn()
		vi.stubGlobal('fetch', fetchMock)
		expect((await call('1.7.0', 'evil.js')).status).toBe(404)
		expect(fetchMock).not.toHaveBeenCalled()
	})

	it('отдаёт кусок с долгим кэшем', async () => {
		const fetchMock = vi.fn().mockResolvedValue(
			new Response('abc', {
				headers: { 'content-type': 'application/octet-stream' }
			})
		)
		vi.stubGlobal('fetch', fetchMock)
		const res = await call('1.7.0', CHUNK)
		expect(fetchMock.mock.calls[0][0]).toBe(upstreamUrl('1.7.0', CHUNK))
		expect(res.status).toBe(200)
		expect(res.headers.get('cache-control')).toContain('immutable')
		expect(await res.text()).toBe('abc')
	})

	it('сбой CDN — 502, а не зависание', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('timeout')))
		expect((await call('1.7.0', CHUNK)).status).toBe(502)
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(new Response('x', { status: 500 }))
		)
		expect((await call('1.7.0', CHUNK)).status).toBe(502)
	})
})
