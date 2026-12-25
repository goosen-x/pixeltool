import { readStorage, writeStorage } from './safe-storage'

// «Failed to load chunk …» — так об этом сообщает Turbopack
const CHUNK_ERROR_PATTERN =
	/ChunkLoadError|Failed to load chunk|Loading chunk [\w-]+ failed|Failed to fetch dynamically imported module/i

export function isChunkLoadError(message: string): boolean {
	return CHUNK_ERROR_PATTERN.test(message)
}

// Один reload за сессию — иначе реально сломанный деплой (не просто
// устаревший чанк) зациклил бы вкладку в бесконечных перезагрузках.
//
// Сначала спрашиваем, отвечает ли сайт. Без связи reload увёл бы человека с
// открытой страницы на ошибку браузера.
export async function reloadOnceForChunkError(): Promise<void> {
	const RELOAD_FLAG = 'chunk-error-reload'
	if (readStorage('session', RELOAD_FLAG)) return
	const page = await fetch(window.location.href, {
		method: 'HEAD',
		cache: 'no-store'
	}).catch(() => null)
	if (!page?.ok) return
	// Флаг не сохранился (хранилище запрещено) — не рискуем зациклиться
	if (!writeStorage('session', RELOAD_FLAG, '1')) return
	window.location.reload()
}
