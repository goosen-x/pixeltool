import { afterEach, expect, it, vi } from 'vitest'
import { measureAppHeight, APP_HEIGHT_VAR } from '@/lib/ui/app-height'

afterEach(() => {
	vi.unstubAllGlobals()
	document.documentElement.style.removeProperty(APP_HEIGHT_VAR)
})
it.each([
	[undefined, 800],
	[{ scale: 1, height: 510 }, 510],
	[{ scale: 1.5, height: 533.33 }, 800],
	[{ scale: 2, height: 400 }, 800]
])(
	'учитывает клавиатуру, не сжимает вёрстку при увеличении %j',
	(viewport, height) => {
		vi.stubGlobal('innerHeight', 800)
		vi.stubGlobal('visualViewport', viewport)
		measureAppHeight()
		expect(
			document.documentElement.style.getPropertyValue(APP_HEIGHT_VAR)
		).toBe(height + 'px')
	}
)
