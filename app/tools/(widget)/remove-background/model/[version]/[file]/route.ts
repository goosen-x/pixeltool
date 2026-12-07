import { upstreamUrl } from '../../../model-source'

// Отдаёт модель и wasm для удаления фона через наш сервер, а не напрямую
// со staticimgly.com: из России без VPN Cloudflare-CDN обрывает загрузку
// (подробности в model-source.ts). Файлы неизменяемые (имя = sha256
// содержимого), поэтому браузер кэширует их на год.
export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ version: string; file: string }> }
) {
	const { version, file } = await params
	const url = upstreamUrl(version, file)
	if (!url) return new Response('Not found', { status: 404 })

	let upstream: Response
	try {
		upstream = await fetch(url, {
			cache: 'no-store',
			signal: AbortSignal.timeout(60_000)
		})
	} catch {
		return new Response('Upstream unavailable', { status: 502 })
	}

	if (!upstream.ok || !upstream.body) {
		return new Response('Upstream error', {
			status: upstream.status === 404 ? 404 : 502
		})
	}

	// Content-Length и Content-Encoding не пробрасываем: fetch в Node уже
	// распаковал тело, и старые значения не совпали бы с тем, что уходит.
	return new Response(upstream.body, {
		status: 200,
		headers: {
			'Content-Type':
				upstream.headers.get('content-type') ?? 'application/octet-stream',
			'Cache-Control': 'public, max-age=31536000, immutable'
		}
	})
}
