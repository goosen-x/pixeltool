/**
 * Выполняет callback, когда страница догрузилась (событие load) и браузер
 * освободился. Сюда идёт всё, без чего первый экран обходится: реклама, чанки
 * поиска и меню. Возвращает отмену — для очистки эффекта.
 *
 * maxWait — страховка: картинка с чужого сервера может держать load десятками
 * секунд, дольше этого срока не ждём.
 */
export function whenIdle(callback: () => void, maxWait = 4000): () => void {
	let idleId: number | undefined
	const deadline = window.setTimeout(run, maxWait)

	function run() {
		cancel()
		callback()
	}

	function onLoad() {
		// В Safari requestIdleCallback нет — там хватает короткой паузы после load
		idleId = window.requestIdleCallback
			? window.requestIdleCallback(run, { timeout: 1000 })
			: window.setTimeout(run, 200)
	}

	function cancel() {
		window.clearTimeout(deadline)
		window.removeEventListener('load', onLoad)
		if (idleId === undefined) return
		if (window.cancelIdleCallback) window.cancelIdleCallback(idleId)
		else window.clearTimeout(idleId)
	}

	if (document.readyState === 'complete') onLoad()
	else window.addEventListener('load', onLoad, { once: true })

	return cancel
}
