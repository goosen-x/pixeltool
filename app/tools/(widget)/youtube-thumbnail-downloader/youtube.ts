const ID = /^[a-zA-Z0-9_-]{11}$/

/**
 * Достаёт 11-символьный id ролика из того, что человек вставил в поле:
 * голый id, ссылка с сайта, из приложения «Поделиться», Shorts, эфира,
 * встраиваемого плеера. Возвращает null, если id не нашёлся.
 */
export function extractVideoId(input: string): string | null {
	const value = input.trim()
	if (!value) return null
	if (ID.test(value)) return value

	let url: URL
	try {
		url = new URL(/^[a-z]+:\/\//i.test(value) ? value : `https://${value}`)
	} catch {
		return null
	}

	const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '')

	if (host === 'youtu.be') {
		const id = url.pathname.split('/')[1] ?? ''
		return ID.test(id) ? id : null
	}

	if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null

	// watch?v=ID, в том числе когда v стоит не первым параметром
	const v = url.searchParams.get('v')
	if (v && ID.test(v)) return v

	const [, section, id] = url.pathname.split('/')
	if (
		['embed', 'v', 'shorts', 'live', 'e'].includes(section) &&
		id &&
		ID.test(id)
	) {
		return id
	}

	return null
}
