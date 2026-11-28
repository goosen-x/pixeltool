import { describe, it, expect } from 'vitest'
import {
	adjustTracks,
	countTracks,
	generateGridCss,
	generateGridTailwind,
	GRID_DEFAULTS,
	splitTracks,
	toTailwindArbitrary,
	type GridSettings
} from '@/lib/utils/css-grid'

const base: GridSettings = {
	columns: '1fr 1fr 1fr',
	rows: '1fr 1fr',
	gap: 16,
	rowGap: 16,
	columnGap: 16,
	uniformGap: true,
	...GRID_DEFAULTS
}

describe('splitTracks', () => {
	it('не режет repeat() и minmax() по внутренним пробелам', () => {
		expect(
			splitTracks('200px repeat(auto-fill, minmax(120px, 1fr)) auto')
		).toEqual(['200px', 'repeat(auto-fill, minmax(120px, 1fr))', 'auto'])
	})
})

describe('adjustTracks', () => {
	it('добавляет и убирает 1fr', () => {
		expect(adjustTracks('1fr 1fr', 1)).toBe('1fr 1fr 1fr')
		expect(adjustTracks('200px 1fr', -1)).toBe('200px')
		expect(adjustTracks('1fr', -1)).toBe('1fr')
	})

	it('меняет счётчик repeat(N, …), а не ломает скобки', () => {
		expect(adjustTracks('repeat(3, 1fr)', 1)).toBe('repeat(4, 1fr)')
		expect(adjustTracks('repeat(3, 1fr)', -1)).toBe('repeat(2, 1fr)')
		expect(adjustTracks('repeat(1, 1fr)', -1)).toBe('repeat(1, 1fr)')
	})

	it('у auto-fill дописывает дорожку целиком, а при удалении не трогает', () => {
		const gallery = 'repeat(auto-fill, minmax(120px, 1fr))'
		expect(adjustTracks(gallery, -1)).toBe(gallery)
		expect(adjustTracks(gallery, 1)).toBe(`${gallery} 1fr`)
	})
})

describe('countTracks', () => {
	it('считает дорожки с учётом repeat()', () => {
		expect(countTracks('1fr 2fr')).toBe(2)
		expect(countTracks('repeat(3, 1fr) 200px')).toBe(4)
		expect(countTracks('repeat(2, 100px 1fr)')).toBe(4)
		expect(countTracks('repeat(auto-fit, minmax(100px, 1fr))')).toBeNull()
	})
})

describe('toTailwindArbitrary', () => {
	it('заменяет пробелы подчёркиванием, иначе класс развалится', () => {
		expect(toTailwindArbitrary('1fr 1fr 1fr')).toBe('1fr_1fr_1fr')
		expect(toTailwindArbitrary('repeat(auto-fill, minmax(120px, 1fr))')).toBe(
			'repeat(auto-fill,minmax(120px,1fr))'
		)
	})
})

describe('generateGridTailwind', () => {
	it('не оставляет пробелов внутри произвольных значений', () => {
		const classes = generateGridTailwind(base)
		expect(classes).toBe(
			'grid grid-cols-[1fr_1fr_1fr] grid-rows-[1fr_1fr] gap-4'
		)
		for (const cls of classes.split(' ')) {
			expect(cls).not.toMatch(/^\]|^\[|\[$/)
		}
	})

	it('repeat(N, minmax(0, 1fr)) превращает в grid-cols-N', () => {
		expect(
			generateGridTailwind({ ...base, columns: 'repeat(4, minmax(0, 1fr))' })
		).toContain('grid-cols-4')
	})

	it('отступы и выравнивание', () => {
		const classes = generateGridTailwind({
			...base,
			uniformGap: false,
			rowGap: 10,
			columnGap: 7,
			justifyContent: 'center',
			alignContent: 'space-between',
			autoFlow: 'row dense'
		})
		expect(classes).toContain('gap-x-[7px]')
		expect(classes).toContain('gap-y-2.5')
		expect(classes).toContain('justify-center')
		expect(classes).toContain('content-between')
		expect(classes).toContain('grid-flow-row-dense')
	})
})

describe('generateGridCss', () => {
	it('не пишет значения, которые и так стоят в браузере', () => {
		expect(generateGridCss(base)).toBe(
			'.container {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  grid-template-rows: 1fr 1fr;\n  gap: 16px;\n}'
		)
	})

	it('пишет выбранное выравнивание и раздельные отступы', () => {
		const css = generateGridCss({
			...base,
			uniformGap: false,
			rowGap: 8,
			columnGap: 24,
			justifyContent: 'center',
			alignItems: 'start'
		})
		expect(css).toContain('row-gap: 8px;')
		expect(css).toContain('column-gap: 24px;')
		expect(css).toContain('justify-content: center;')
		expect(css).toContain('align-items: start;')
		expect(css).not.toContain('grid-auto-flow')
	})
})
