import { useState, useCallback, useMemo } from 'react'
import {
	convertToAllUnits,
	parseInput,
	extractNumericValue,
	formatNumber,
	formatWithUnit,
	DEFAULT_CONFIG,
	type Unit,
	type ConversionResult,
	type ConverterConfig
} from '@/lib/utils/unit-converter'

type EditableField = 'px' | 'rem' | 'em'

export interface ConverterState {
	/** Текст главного поля ровно так, как его набрал человек. */
	inputValue: string
	/** Единица, в которой сейчас задано значение. */
	inputUnit: Unit
	/** Число, от которого идёт пересчёт; NaN, если ввод пустой или без числа. */
	sourceValue: number
	config: ConverterConfig
	results: ConversionResult | null
	lastEditedField: 'input' | EditableField | null
}

export interface ConverterActions {
	setInputValue: (value: string) => void
	setFieldValue: (field: EditableField, value: string) => void
	/** Текст для поля px/rem/em: сырой ввод, если человек правит именно его. */
	fieldText: (field: EditableField) => string
	setBaseFont: (size: number) => void
	setParentFont: (size: number) => void
	setViewportWidth: (width: number) => void
	setViewportHeight: (height: number) => void
	loadPreset: (px: number) => void
	reset: () => void
	formatValue: (value: number, decimals?: number) => string
	formatValueWithUnit: (value: number, unit: Unit, decimals?: number) => string
}

export interface UseConverterReturn extends ConverterState, ConverterActions {}

const DEFAULT_INPUT = '16px'

/** Нулевая или пустая база дала бы деление на ноль — берём значение по умолчанию. */
function positiveOr(value: number, fallback: number): number {
	return Number.isFinite(value) && value > 0 ? value : fallback
}

/**
 * Состояние конвертера px/rem/em.
 *
 * Раньше хук после каждой клавиши заменял текст поля распарсенным числом:
 * «1.» превращалось в «1», «24p» — в «24», поэтому «1.5rem» посимвольно
 * набиралось как «15» (то есть 15px). Плюс пересчёт шёл с задержкой 300 мс,
 * и поля rem/em откатывали набранное. Теперь текст хранится как есть,
 * а результат считается синхронно из него.
 */
export function useConverter(): UseConverterReturn {
	const [inputValue, setInputValueState] = useState<string>(DEFAULT_INPUT)
	// Если человек правит одно из полей px/rem/em, держим его сырой текст,
	// чтобы «0.» или «1,» не перетирались отформатированным числом.
	const [editing, setEditing] = useState<{
		field: EditableField
		text: string
	} | null>(null)
	const [rawConfig, setRawConfig] = useState<ConverterConfig>(DEFAULT_CONFIG)

	const config = useMemo<ConverterConfig>(
		() => ({
			baseFontSize: positiveOr(
				rawConfig.baseFontSize,
				DEFAULT_CONFIG.baseFontSize
			),
			parentFontSize: positiveOr(
				rawConfig.parentFontSize,
				DEFAULT_CONFIG.parentFontSize
			),
			viewportWidth: positiveOr(
				rawConfig.viewportWidth,
				DEFAULT_CONFIG.viewportWidth
			),
			viewportHeight: positiveOr(
				rawConfig.viewportHeight,
				DEFAULT_CONFIG.viewportHeight
			)
		}),
		[rawConfig]
	)

	const source = useMemo(() => {
		if (editing) {
			return { value: extractNumericValue(editing.text), unit: editing.field }
		}
		return parseInput(inputValue)
	}, [editing, inputValue])

	const results = useMemo(() => {
		if (!Number.isFinite(source.value)) return null
		const converted = convertToAllUnits(source.value, source.unit, config)
		return Object.values(converted).every(Number.isFinite) ? converted : null
	}, [source, config])

	const setInputValue = useCallback((value: string) => {
		setInputValueState(value)
		setEditing(null)
	}, [])

	const setFieldValue = useCallback((field: EditableField, value: string) => {
		setEditing({ field, text: value })
		// Главное поле показывает то же значение с единицей, чтобы было видно,
		// от чего сейчас идёт пересчёт.
		setInputValueState(value.trim() ? `${value.trim()}${field}` : '')
	}, [])

	const fieldText = useCallback(
		(field: EditableField) => {
			if (editing?.field === field) return editing.text
			return results ? formatNumber(results[field], 4) : ''
		},
		[editing, results]
	)

	const setBaseFont = useCallback((size: number) => {
		setRawConfig(prev => ({ ...prev, baseFontSize: size }))
	}, [])

	const setParentFont = useCallback((size: number) => {
		setRawConfig(prev => ({ ...prev, parentFontSize: size }))
	}, [])

	const setViewportWidth = useCallback((width: number) => {
		setRawConfig(prev => ({ ...prev, viewportWidth: width }))
	}, [])

	const setViewportHeight = useCallback((height: number) => {
		setRawConfig(prev => ({ ...prev, viewportHeight: height }))
	}, [])

	const loadPreset = useCallback((px: number) => {
		setInputValueState(`${px}px`)
		setEditing(null)
	}, [])

	const reset = useCallback(() => {
		setInputValueState(DEFAULT_INPUT)
		setEditing(null)
		setRawConfig(DEFAULT_CONFIG)
	}, [])

	const formatValue = useCallback((value: number, decimals: number = 4) => {
		return formatNumber(value, decimals)
	}, [])

	const formatValueWithUnit = useCallback(
		(value: number, unit: Unit, decimals: number = 4) => {
			return formatWithUnit(value, unit, decimals)
		},
		[]
	)

	return {
		inputValue,
		inputUnit: source.unit,
		sourceValue: source.value,
		config,
		results,
		lastEditedField: editing ? editing.field : 'input',

		setInputValue,
		setFieldValue,
		fieldText,
		setBaseFont,
		setParentFont,
		setViewportWidth,
		setViewportHeight,
		loadPreset,
		reset,
		formatValue,
		formatValueWithUnit
	}
}
