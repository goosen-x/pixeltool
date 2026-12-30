/**
 * Base64 для кодировщика: текст и файлы в обе стороны.
 *
 * Декодер прощает то, что люди на самом деле вставляют: строку целиком из
 * `src="data:image/png;base64,..."`, URL-безопасный вариант из JWT без
 * переключателя, переносы строк из почтовых вложений, потерянные `=` на конце.
 */

export interface EncodeOptions {
	urlSafe?: boolean
	lineBreaks?: boolean
}

export type DecodeResult =
	| { ok: true; bytes: Uint8Array; mime: string | null }
	| { ok: false; error: string }

const CHUNK = 0x8000

export function bytesToBase64(bytes: Uint8Array, options: EncodeOptions = {}) {
	let binary = ''
	for (let i = 0; i < bytes.length; i += CHUNK) {
		binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
	}
	let result = btoa(binary)
	if (options.urlSafe) {
		result = result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
	}
	if (options.lineBreaks) {
		result = result.match(/.{1,76}/g)?.join('\n') ?? result
	}
	return result
}

export function textToBase64(text: string, options: EncodeOptions = {}) {
	if (!text) return ''
	return bytesToBase64(new TextEncoder().encode(text), options)
}

const DATA_URL = /^data:([^;,]*)((?:;[^;,]*)*),/i

export function decodeBase64(input: string): DecodeResult {
	let text = input.trim()
	let mime: string | null = null

	const dataUrl = text.match(DATA_URL)
	if (dataUrl) {
		if (!/;base64$/i.test(dataUrl[2])) {
			return {
				ok: false,
				error:
					'Это data URL без Base64: содержимое после запятой не закодировано'
			}
		}
		mime = dataUrl[1].toLowerCase() || null
		text = text.slice(dataUrl[0].length)
	}

	text = text.replace(/\s/g, '').replace(/=+$/, '')
	if (!text) return { ok: true, bytes: new Uint8Array(0), mime }

	if (/[-_]/.test(text) && /[+/]/.test(text)) {
		return {
			ok: false,
			error: 'Смешаны два алфавита: есть и «+ /», и «- _»'
		}
	}
	// URL-безопасный вариант распознаётся сам: отдельный переключатель для
	// раскодирования не нужен, а раньше без него JWT давал ошибку.
	text = text.replace(/-/g, '+').replace(/_/g, '/')

	const bad = text.match(/[^A-Za-z0-9+/]/)
	if (bad) {
		return {
			ok: false,
			error: `Символ «${bad[0]}» не входит в алфавит Base64`
		}
	}
	if (text.length % 4 === 1) {
		return {
			ok: false,
			error: 'Строка обрезана: на конце лишний символ, скопируйте её целиком'
		}
	}

	text += '='.repeat((4 - (text.length % 4)) % 4)
	const binary = atob(text)
	const bytes = new Uint8Array(binary.length)
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

	return { ok: true, bytes, mime: mime ?? sniffMime(bytes) }
}

/**
 * Текст, если байты похожи на текст в UTF-8, иначе null. Управляющие символы
 * кроме табуляции и переносов считаются признаком двоичного файла.
 */
export function bytesToText(
	bytes: Uint8Array,
	options: { preserveBOM?: boolean } = {}
): string | null {
	let text: string
	try {
		text = new TextDecoder('utf-8', {
			fatal: true,
			ignoreBOM: options.preserveBOM ?? false
		}).decode(bytes)
	} catch {
		return null
	}
	if (/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/.test(text)) return null
	return text
}

const SIGNATURES: { mime: string; bytes: number[]; offset?: number }[] = [
	{ mime: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47] },
	{ mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
	{ mime: 'image/gif', bytes: [0x47, 0x49, 0x46, 0x38] },
	{ mime: 'image/webp', bytes: [0x57, 0x45, 0x42, 0x50], offset: 8 },
	{ mime: 'image/x-icon', bytes: [0x00, 0x00, 0x01, 0x00] },
	{ mime: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
	{ mime: 'application/zip', bytes: [0x50, 0x4b, 0x03, 0x04] },
	{ mime: 'application/gzip', bytes: [0x1f, 0x8b] },
	{ mime: 'font/woff2', bytes: [0x77, 0x4f, 0x46, 0x32] },
	{ mime: 'font/woff', bytes: [0x77, 0x4f, 0x46, 0x46] }
]

export function sniffMime(bytes: Uint8Array): string | null {
	const found = SIGNATURES.find(sig =>
		sig.bytes.every((b, i) => bytes[(sig.offset ?? 0) + i] === b)
	)
	return found?.mime ?? null
}

const KNOWN: Record<string, { ext: string; label: string }> = {
	'image/png': { ext: 'png', label: 'PNG-картинка' },
	'image/jpeg': { ext: 'jpg', label: 'JPEG-картинка' },
	'image/gif': { ext: 'gif', label: 'GIF-картинка' },
	'image/webp': { ext: 'webp', label: 'WebP-картинка' },
	'image/svg+xml': { ext: 'svg', label: 'SVG-картинка' },
	'image/x-icon': { ext: 'ico', label: 'иконка ICO' },
	'image/vnd.microsoft.icon': { ext: 'ico', label: 'иконка ICO' },
	'application/pdf': { ext: 'pdf', label: 'PDF-документ' },
	'application/zip': { ext: 'zip', label: 'ZIP-архив' },
	'application/gzip': { ext: 'gz', label: 'архив GZIP' },
	'font/woff2': { ext: 'woff2', label: 'шрифт WOFF2' },
	'font/woff': { ext: 'woff', label: 'шрифт WOFF' }
}

export function describeMime(mime: string | null): {
	ext: string
	label: string
} {
	return (
		(mime ? KNOWN[mime] : undefined) ?? { ext: 'bin', label: 'двоичный файл' }
	)
}

export function toDataUrl(base64: string, mime: string | null) {
	return `data:${mime || 'application/octet-stream'};base64,${base64}`
}
