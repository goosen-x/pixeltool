type Kind = 'local' | 'session'

// Браузер может запрещать сайту хранить данные. Тогда ошибку бросает уже само
// обращение к localStorage, и страница падала целиком в global-error.

const storage = (kind: Kind) =>
	kind === 'local' ? window.localStorage : window.sessionStorage

export function readStorage(kind: Kind, key: string): string | null {
	try {
		return storage(kind).getItem(key)
	} catch {
		return null
	}
}

/** false, если сохранить не удалось */
export function writeStorage(kind: Kind, key: string, value: string): boolean {
	try {
		storage(kind).setItem(key, value)
		return true
	} catch {
		return false
	}
}

export function removeStorage(kind: Kind, key: string): void {
	try {
		storage(kind).removeItem(key)
	} catch {
		// хранилище запрещено — удалять нечего
	}
}
