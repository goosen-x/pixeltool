'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Copy, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { useConverter } from '@/lib/hooks/widgets/useConverter'
import { SettingInput } from './SettingInput'
import { hasExplicitUnit, type Unit } from '@/lib/utils/unit-converter'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { RemGuide } from './RemGuide'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

/** Размеры, которые реально набирают чаще всего — типографика и шаг сетки. */
const PRESETS = [12, 14, 16, 18, 24, 32, 48]

/** Строки таблицы соответствий под инструментом. */
const TABLE_ROWS = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64]

export default function PxRemConverterPage() {
	const widget = getWidgetById('px-rem-converter')!
	const converter = useConverter()
	const [resetKey, setResetKey] = useState(0)
	const [copied, setCopied] = useState<string | null>(null)

	const [copyMessage, setCopyMessage] = useState('')

	useEffect(() => {
		if (!copyMessage) return
		const timer = setTimeout(() => {
			setCopied(null)
			setCopyMessage('')
		}, 4000)
		return () => clearTimeout(timer)
	}, [copyMessage])

	const copy = async (value: number, unit: Unit) => {
		const text = converter.formatValueWithUnit(value, unit)
		setCopied(null)
		try {
			if (!navigator.clipboard?.writeText)
				throw new Error('Clipboard unavailable')
			await navigator.clipboard.writeText(text)
			setCopied(unit)
			setCopyMessage(`Скопировано: ${text}`)
		} catch {
			setCopyMessage(
				'Не удалось скопировать. Выделите значение в поле и скопируйте вручную.'
			)
		}
	}

	const results = converter.results
	const invalidInput = converter.inputValue.trim() !== '' && !results

	// Три главные единицы — редактируемые: правка любой пересчитывает остальные,
	// поэтому это не «результат», а равноправные поля одного значения.
	// Поля показываем всегда, даже при пустом вводе: раньше стёртое поле rem
	// убирало всю сетку вместе с полем, в котором человек печатал.
	const primary: {
		unit: 'px' | 'rem' | 'em'
		label: string
		hint: string
		value: number | null
	}[] = [
		{ unit: 'px', label: 'px', hint: '', value: results?.px ?? null },
		{
			unit: 'rem',
			label: 'rem',
			hint: `html ${converter.config.baseFontSize}px`,
			value: results?.rem ?? null
		},
		{
			unit: 'em',
			label: 'em',
			hint: `шрифт ${converter.config.parentFontSize}px`,
			value: results?.em ?? null
		}
	]

	const showUnitHint =
		converter.lastEditedField === 'input' &&
		converter.inputValue.trim() !== '' &&
		!hasExplicitUnit(converter.inputValue)

	const isPresetActive = (px: number) =>
		converter.inputUnit === 'px' && converter.sourceValue === px

	// Остальные единицы показываем тихой строкой: их смотрят изредка, но прятать
	// за кнопкой «показать дополнительные» не за чем — места они почти не берут.
	const secondary: { unit: Unit; label: string; value: number }[] = results
		? [
				{ unit: '%', label: '%', value: results.percent },
				{ unit: 'pt', label: 'pt', value: results.pt },
				{ unit: 'vw', label: 'vw', value: results.vw },
				{ unit: 'vh', label: 'vh', value: results.vh }
			]
		: []

	const settings: {
		label: string
		value: number
		onChange: (value: number) => void
		title: string
	}[] = [
		{
			label: 'Шрифт для em',
			value: converter.config.parentFontSize,
			onChange: converter.setParentFont,
			title:
				'Для font-size берите шрифт родителя, для отступов и размеров берите шрифт самого элемента'
		},
		{
			label: 'Ширина экрана',
			value: converter.config.viewportWidth,
			onChange: converter.setViewportWidth,
			title: 'Для пересчёта в vw'
		},
		{
			label: 'Высота экрана',
			value: converter.config.viewportHeight,
			onChange: converter.setViewportHeight,
			title: 'Для пересчёта в vh'
		}
	]

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: частые размеры одним кликом. Раньше это была
				    отдельная карточка «Быстрый доступ» с тремя вкладками на 25
				    пресетов — под задачу «перевести 24px в rem» это перебор. */}
				<div className={toolBar}>
					<div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>
							Размеры в px
						</span>
						{PRESETS.map(px => (
							<button
								key={px}
								type='button'
								onClick={() => converter.loadPreset(px)}
								aria-pressed={isPresetActive(px)}
								className={toolPill(isPresetActive(px), 'font-mono')}
							>
								{px}
							</button>
						))}
					</div>

					<div className='ml-auto flex items-center self-start gap-0.5'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => {
								converter.reset()
								setCopied(null)
								setCopyMessage('')
								setResetKey(key => key + 1)
							}}
							title='Сбросить значение и настройки'
							aria-label='Сбросить значение и настройки'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='border-b bg-muted/30 px-5 py-3 sm:px-6'>
					<label className='flex flex-wrap items-center gap-2 text-sm'>
						Базовый шрифт html
						<SettingInput
							key={resetKey}
							value={converter.config.baseFontSize}
							onChange={converter.setBaseFont}
							label='Базовый шрифт'
						/>
						<span className='text-muted-foreground'>px</span>
					</label>
					<p className='mt-2 text-xs text-muted-foreground'>
						1rem = {converter.config.baseFontSize}px. Чтобы получить rem,
						разделите px на {converter.config.baseFontSize}.
					</p>
				</div>

				<div className='px-5 py-5 sm:px-6'>
					{/* Одно поле на любую единицу: инструмент сам понимает, что ему
					    дали — 24px, 1.5rem или 2em. Отдельного переключателя «из чего
					    конвертируем» поэтому не нужно. */}
					<input
						value={converter.inputValue}
						onChange={event => converter.setInputValue(event.target.value)}
						spellCheck={false}
						autoComplete='off'
						placeholder='24px, 1.5rem, 2em…'
						aria-label='Значение для конвертации'
						aria-invalid={invalidInput}
						aria-describedby='conversion-hint'
						className='w-full bg-transparent text-center font-mono text-3xl placeholder:font-sans placeholder:text-xl placeholder:text-muted-foreground/60 focus:outline-none sm:text-4xl'
					/>

					<p
						id='conversion-hint'
						aria-live='polite'
						className='mt-2 min-h-5 text-center text-sm text-muted-foreground'
					>
						{invalidInput
							? 'Не удалось перевести. Введите одно число и единицу: px, rem, em, %, pt, vw или vh'
							: showUnitHint
								? 'Число без единицы считаю в px. Допишите rem или em, чтобы перевести в пиксели'
								: results
									? 'Результаты ниже можно редактировать. Кнопка рядом копирует число с единицей'
									: 'Введите число с единицей, например 24px или 1.5rem'}
					</p>

					<div className='mt-6 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3'>
						{primary.map(item => (
							<div
								key={item.unit}
								className='group/unit flex flex-col gap-1 bg-background px-4 py-4'
							>
								<div className='flex items-center justify-between gap-2'>
									<span className='font-mono text-xs tracking-wide text-muted-foreground'>
										<span className='uppercase'>{item.label}</span>
										{item.hint && (
											<span className='ml-2 font-sans normal-case'>
												{item.hint}
											</span>
										)}
									</span>
									<Button
										size='icon'
										variant='ghost'
										disabled={item.value === null}
										onClick={() =>
											item.value !== null && copy(item.value, item.unit)
										}
										title='Скопировать'
										aria-label={`Скопировать значение в ${item.label}`}
										className={cn(toolIconButton, 'h-9 w-9')}
									>
										{copied === item.unit ? (
											<Check className='h-3.5 w-3.5 text-green-600 dark:text-green-400' />
										) : (
											<Copy className='h-3.5 w-3.5' />
										)}
									</Button>
								</div>
								<input
									value={converter.fieldText(item.unit)}
									onChange={event =>
										converter.setFieldValue(item.unit, event.target.value)
									}
									inputMode='decimal'
									autoComplete='off'
									spellCheck={false}
									placeholder='—'
									aria-label={`Значение в ${item.label}`}
									aria-invalid={
										invalidInput && converter.lastEditedField === item.unit
									}
									className='w-full bg-transparent font-mono text-2xl placeholder:text-muted-foreground/50 focus:outline-none'
								/>
							</div>
						))}
					</div>

					<p
						role='status'
						aria-live='polite'
						className='mt-3 text-center text-sm text-muted-foreground'
					>
						{copyMessage}
					</p>

					{results && (
						<div className='mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground'>
							{secondary.map(item => (
								<button
									key={item.unit}
									type='button'
									onClick={() => copy(item.value, item.unit)}
									title='Скопировать'
									className='cursor-pointer transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								>
									<span className='font-mono'>
										{converter.formatValue(item.value)}
									</span>
									<span className='ml-1 font-mono text-xs'>
										{copied === item.unit ? '✓' : item.label}
									</span>
								</button>
							))}
						</div>
					)}
				</div>

				{/* Дополнительные настройки для em, vw и vh. */}
				<div className={toolFooterBar}>
					{settings.map(setting => (
						<label
							key={`${setting.label}-${resetKey}`}
							title={setting.title}
							className='flex items-center gap-2 text-sm text-muted-foreground'
						>
							{setting.label}
							<SettingInput
								value={setting.value}
								onChange={setting.onChange}
								label={setting.label}
							/>
						</label>
					))}
				</div>
				<p className='px-5 pb-4 text-xs text-muted-foreground'>
					Все настройки в px. Для font-size единицы em и % считаются от шрифта
					родителя. Для отступов em считается от шрифта самого элемента, а
					проценты зависят от CSS-свойства. vw и vh зависят от размеров окна.
				</p>
			</Card>

			{/* Таблица соответствий — тихий список под инструментом, а не вторая
			    карточка с заголовком и кнопкой «показать». */}
			<div className='mt-6'>
				<p className='px-1 text-sm text-muted-foreground'>
					Частые значения при базовом шрифте {converter.config.baseFontSize}px
				</p>
				<div className='mt-2 overflow-x-auto rounded-xl border'>
					<table className='w-full text-sm'>
						<thead>
							<tr className='border-b text-left text-muted-foreground'>
								<th className='px-4 py-2 font-medium'>px</th>
								<th className='px-4 py-2 font-medium'>rem</th>
								<th className='px-4 py-2 font-medium'>em</th>
								<th className='px-4 py-2 font-medium'>%</th>
							</tr>
						</thead>
						<tbody className='font-mono'>
							{TABLE_ROWS.map(px => {
								const rem = px / converter.config.baseFontSize
								const em = px / converter.config.parentFontSize
								return (
									<tr key={px} className='border-b last:border-0'>
										<td className='px-4 py-2'>{px}</td>
										<td className='px-4 py-2 text-muted-foreground'>
											{converter.formatValue(rem)}
										</td>
										<td className='px-4 py-2 text-muted-foreground'>
											{converter.formatValue(em)}
										</td>
										<td className='px-4 py-2 text-muted-foreground'>
											{converter.formatValue(em * 100)}
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			</div>

			<ToolScreenshot slug='px-rem-converter' />
			<RemGuide />
		</WidgetSEOWrapper>
	)
}
