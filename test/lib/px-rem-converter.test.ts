import { renderHook, act } from '@testing-library/react'
import { useConverter } from '@/lib/hooks/widgets/useConverter'
import {
	parseInput,
	convertToAllUnits,
	DEFAULT_CONFIG
} from '@/lib/utils/unit-converter'

/** Набирает строку по символу, как человек с клавиатуры. */
function typeInto(set: (v: string) => void, read: () => string, text: string) {
	for (const ch of text) act(() => set(read() + ch))
}

describe('px-rem-converter: расчёт', () => {
	it.each([
		[24, 'px', 'rem', 1.5],
		[1.5, 'rem', 'px', 24],
		[12, 'px', 'rem', 0.75],
		[2, 'em', 'px', 32],
		[12, 'pt', 'px', 16],
		[50, 'vw', 'px', 720]
	] as const)('%s%s → %s', (value, from, key, expected) => {
		const r = convertToAllUnits(value, from, DEFAULT_CONFIG)
		expect(r[key as 'px' | 'rem']).toBeCloseTo(expected, 6)
	})

	it('понимает запятую и пробел', () => {
		expect(parseInput('1,5 rem')).toEqual({ value: 1.5, unit: 'rem' })
		expect(parseInput(' 24 PX ')).toEqual({ value: 24, unit: 'px' })
	})
})

describe('px-rem-converter: ввод', () => {
	it('главное поле даёт набрать «1.5rem» посимвольно', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setInputValue(''))
		typeInto(
			v => result.current.setInputValue(v),
			() => result.current.inputValue,
			'1.5rem'
		)
		expect(result.current.inputValue).toBe('1.5rem')
		expect(result.current.results?.px).toBe(24)
	})

	it('«1,5rem» с запятой даёт 24px, пресет 24 подсвечивается по числу', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setInputValue('1,5rem'))
		expect(result.current.results?.px).toBe(24)
		act(() => result.current.loadPreset(24))
		expect(result.current.inputValue).toBe('24px')
		expect(result.current.sourceValue).toBe(24)
	})

	it('главное поле можно очистить', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setInputValue(''))
		expect(result.current.inputValue).toBe('')
		expect(result.current.results).toBeNull()
	})

	it('поле rem даёт набрать «0.75» и пересчитывает px сразу', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setFieldValue('rem', ''))
		typeInto(
			v => result.current.setFieldValue('rem', v),
			() => result.current.fieldText('rem'),
			'0.75'
		)
		expect(result.current.fieldText('rem')).toBe('0.75')
		expect(result.current.fieldText('px')).toBe('12')
	})

	it('пустой или нулевой базовый шрифт не даёт Infinity', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setBaseFont(0))
		expect(Number.isFinite(result.current.results?.rem)).toBe(true)
		expect(result.current.config.baseFontSize).toBe(16)
	})
})

describe('px-rem-converter: проверка ввода и точность', () => {
	it.each(['24abc', '24p', '1.2.3rem', '24px rem', '2 rem!', '1 6px', '16px;'])(
		'не считает неполный или неверный ввод %s',
		text => {
			const { result } = renderHook(() => useConverter())
			act(() => result.current.setInputValue(text))
			expect(result.current.results).toBeNull()
			expect(result.current.inputValue).toBe(text)
		}
	)

	it('не обрезает неправильный ввод в редактируемом результате', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setFieldValue('rem', '1.5abc'))
		expect(result.current.results).toBeNull()
		expect(result.current.fieldText('rem')).toBe('1.5abc')
	})

	it('сохраняет точное значение 1px в rem при базе 16', () => {
		const { result } = renderHook(() => useConverter())
		act(() => result.current.setInputValue('1px'))
		expect(result.current.fieldText('rem')).toBe('0.0625')
		expect(
			result.current.formatValueWithUnit(result.current.results!.rem, 'rem')
		).toBe('0.0625rem')
	})

	it('пересчитывает с нестандартной базой, нулём и отрицательным отступом', () => {
		const { result } = renderHook(() => useConverter())
		act(() => {
			result.current.setBaseFont(10)
			result.current.setInputValue('24px')
		})
		expect(result.current.results?.rem).toBe(2.4)
		act(() => result.current.setInputValue('0rem'))
		expect(result.current.results?.px).toBe(0)
		act(() => result.current.setInputValue('-0,5rem'))
		expect(result.current.results?.px).toBe(-5)
	})
})
