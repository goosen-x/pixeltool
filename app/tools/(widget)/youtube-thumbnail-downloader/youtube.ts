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

/** 404 означает отсутствие размера; сбой сети или сервера можно повторить. */
export async function fetchThumbnailBlob(
	url: string,
	signal: AbortSignal
): Promise<{ status: 'ok'; blob: Blob } | { status: 'missing' | 'failed' }> {
	const controller = new AbortController()
	const abort = () => controller.abort()
	if (signal.aborted) controller.abort()
	signal.addEventListener('abort', abort, { once: true })
	const timeout = setTimeout(abort, 15000)
	try {
		const response = await fetch(url, { signal: controller.signal })
		if (response.status === 404) return { status: 'missing' }
		if (!response.ok) return { status: 'failed' }
		return { status: 'ok', blob: await response.blob() }
	} catch {
		return { status: 'failed' }
	} finally {
		clearTimeout(timeout)
		signal.removeEventListener('abort', abort)
	}
}
