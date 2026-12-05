/// <reference lib="webworker" />
import { runRegex, type RegexFlag, type RegexFlavor } from '@/lib/regex-tester'

/**
 * Поиск идёт в воркере: выражение вроде (a+)+$ на длинной строке может
 * считать минутами, и в основном потоке оно намертво вешает вкладку.
 * Воркер страница просто убивает по таймауту.
 */
export interface RegexJob {
	id: number
	pattern: string
	text: string
	flags: RegexFlag[]
	flavor: RegexFlavor
	replacement: string | null
}

self.onmessage = (event: MessageEvent<RegexJob>) => {
	const { id, pattern, text, flags, flavor, replacement } = event.data
	const result = runRegex(pattern, text, flags, { flavor, replacement })
	self.postMessage({ id, result })
}
