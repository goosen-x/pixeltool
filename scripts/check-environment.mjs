// Проверка сайта снаружи после выкладки: node scripts/check-environment.mjs <адрес> <preview|production> <релиз>
import assert from 'node:assert/strict'

const [base, target, release] = process.argv.slice(2)
assert(
	['preview', 'production'].includes(target),
	'окружение: preview или production'
)
const preview = target === 'preview'

async function get(path) {
	const res = await fetch(new URL(path, base), {
		redirect: 'manual',
		signal: AbortSignal.timeout(15000)
	})
	assert.equal(res.status, 200, path)
	// Превью закрыто от поиска целиком, на проде закрывать страницы нельзя
	const noindex = /noindex/.test(res.headers.get('x-robots-tag') ?? '')
	assert.equal(noindex, preview, `X-Robots-Tag: ${path}`)
	return res.text()
}

const health = JSON.parse(await get('/api/health'))
assert.equal(health.release, release, 'релиз')

const fonts = new Set()
for (const path of [
	'/',
	'/tools',
	'/tools/qr-generator',
	'/tools/invisible-character',
	'/blog'
]) {
	const html = await get(path)
	if (path === '/') {
		assert(
			!/fonts\.(?:googleapis|gstatic)\.com/.test(html),
			'Внешний источник шрифтов'
		)
		for (const tag of html.match(/<link\b[^>]*>/g) ?? []) {
			if (!/\bas="font"/.test(tag)) continue
			const href = tag.match(/\bhref="([^"]+)"/)?.[1]
			assert(href && href.startsWith('/_next/static/media/'), 'Локальный шрифт')
			fonts.add(href)
		}
	}
	const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
	const own = new URL(path, base).href.replace(/\/$/, '')
	assert.equal(canonical, own, `canonical: ${path}`)
	const metrika = html.includes('mc.yandex.ru')
	assert.equal(metrika, !preview, `Метрика только на проде: ${path}`)
}

assert(fonts.size > 0, 'Нет локальных предзагружаемых шрифтов')
for (const path of fonts) {
	const res = await fetch(new URL(path, base), {
		method: 'HEAD',
		redirect: 'manual',
		signal: AbortSignal.timeout(15000)
	})
	assert.equal(res.status, 200, path)
	assert.match(res.headers.get('content-type') ?? '', /^font\/woff2\b/, path)
	const cache = res.headers.get('cache-control') ?? ''
	assert.match(cache, /\bimmutable\b/i, path)
	assert.match(cache, /(?:^|,\s*)max-age=31536000(?:,|$)/, path)
}

const robots = await get('/robots.txt')
assert.equal(/^Disallow: \/$/m.test(robots), preview, 'robots.txt')

const pages = (await get('/sitemap.xml')).match(/(?<=<loc>)[^<]+/g) ?? []
assert(pages.length > 100, `sitemap.xml: страниц ${pages.length}`)
const foreign = pages.find(url => !url.startsWith(base))
assert.equal(foreign, undefined, 'sitemap.xml: чужой адрес')

console.log(`${target}: ${base} работает на ${release}`)
