'use client'

import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { BirthDateField } from '@/components/tools/BirthDateField'
import { Button } from '@/components/tools/esoteric/ui/button'
import { Toggle as ToggleButton } from '@/components/tools/esoteric/ui/toggle'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import a from '@/components/tools/esoteric/atlas.module.css'
import { cn } from '@/lib/utils'
import {
	buildSquare,
	hasSecondMethod,
	parseBirthDate,
	type SquareMethod
} from '@/lib/utils/pythagoras-square'
import { getBirthDateInputError } from '@/lib/utils/destiny-matrix'
import { formatIsoToRu } from '@/lib/utils/date-input'
import { useToday } from '@/lib/hooks/useToday'
import { PairReading } from './pythagoras/PairReading'
import { SquareCells } from './pythagoras/SquareBoard'
import { scrollBehavior, SquareReading } from './pythagoras/SquareReading'

function Toggle<T extends string>({
	label,
	value,
	options,
	onChange
}: {
	label: string
	value: T
	options: [T, string][]
	onChange: (value: T) => void
}) {
	return (
		<div
			role='group'
			aria-label={label}
			className='flex flex-wrap justify-center gap-2'
		>
			{options.map(([key, text]) => (
				<ToggleButton
					key={key}
					type='button'
					pressed={value === key}
					onClick={() => onChange(key)}
					variant='outline'
				>
					{text}
				</ToggleButton>
			))}
		</div>
	)
}

export function PythagorasSquareWidget() {
	const today = useToday()
	const [mode, setMode] = useState<'one' | 'pair'>('one')
	const [method, setMethod] = useState<SquareMethod>('classic')
	const [birthDate, setBirthDate] = useState('')
	const [partnerDate, setPartnerDate] = useState('')
	const [asked, setAsked] = useState(false)
	const form = useRef<HTMLDivElement>(null)
	const answer = useRef<HTMLDivElement>(null)
	const linkRead = useRef(false)

	const pair = mode === 'pair'
	const you = useMemo(() => {
		const date = parseBirthDate(birthDate)
		return date && buildSquare(date, method)
	}, [birthDate, method])
	const partner = useMemo(() => {
		const date = parseBirthDate(partnerDate)
		return date && buildSquare(date, method)
	}, [partnerDate, method])
	const ready = pair ? you && partner : you

	// Дата из ссылки: /tools/pythagoras-square?date=1990-04-15. Читаем один раз,
	// иначе в полночь, когда сменится «сегодня», она затёрла бы набранную.
	useEffect(() => {
		if (linkRead.current || !today) return
		linkRead.current = true
		const date = new URLSearchParams(window.location.search).get('date') ?? ''
		if (
			parseBirthDate(date) &&
			!getBirthDateInputError(formatIsoToRu(date), today)
		)
			setBirthDate(date)
	}, [today])

	// Поле отдаёт дату, когда из него уходят. Кнопка нужна тем, кто набрал дату
	// и ждёт ответа, и подсказывает, если поле пустое.
	const submit = () => {
		const field = document.activeElement
		if (field instanceof HTMLInputElement) field.blur()
		setAsked(true)
		requestAnimationFrame(() => {
			const box = answer.current
			// С ошибкой остаёмся у поля: в квадрате ещё прошлая дата.
			if (!box?.dataset.ready || form.current?.querySelector('[role=alert]'))
				return
			box.focus({ preventScroll: true })
			// На телефоне ответ остаётся под экраном, и кажется, что ничего не вышло.
			if (box.getBoundingClientRect().top < window.innerHeight * 0.6) return
			box.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
		})
	}

	// Enter в поле даты поле обрабатывает само: уходит из него и отдаёт дату.
	const submitOnEnter = (event: KeyboardEvent) => {
		if (event.key === 'Enter' && event.target instanceof HTMLInputElement)
			submit()
	}

	const young = [you, pair ? partner : null].some(
		square => square && hasSecondMethod(square.date)
	)
	const methodSwitch = young && (
		<div className='space-y-2'>
			<p className='text-sm text-muted-foreground'>
				Для рождённых с 2000 года есть два способа расчёта. Способ с числом 19
				придумали, чтобы пустых клеток было меньше. Квадраты получаются разные,
				сравните оба.
			</p>
			<Toggle
				label='Способ расчёта'
				value={method}
				options={[
					['classic', 'Обычный'],
					['plus19', 'С числом 19']
				]}
				onChange={setMethod}
			/>
		</div>
	)

	return (
		<Atlas title='Квадрат Пифагора'>
			<div className={a.sunCorner}>
				<Toggle
					label='Для кого считаем'
					value={mode}
					options={[
						['one', 'Один человек'],
						['pair', 'Пара']
					]}
					onChange={next => {
						setMode(next)
						setAsked(false)
					}}
				/>
			</div>

			<div ref={form} onKeyDown={submitOnEnter} className='space-y-3 py-6'>
				<div
					className={cn(
						'mx-auto grid items-start gap-4',
						pair
							? 'max-w-2xl sm:grid-cols-[1fr_1fr_auto]'
							: 'max-w-md sm:grid-cols-[1fr_auto]'
					)}
				>
					<BirthDateField
						label={pair ? 'Ваша дата рождения' : 'Дата рождения'}
						value={birthDate}
						onChange={setBirthDate}
						asked={asked}
					/>
					{pair && (
						<BirthDateField
							label='Дата рождения партнёра'
							value={partnerDate}
							onChange={setPartnerDate}
							asked={asked}
						/>
					)}
					<Button
						type='button'
						size='lg'
						onClick={submit}
						className={cn(
							a.cta,
							'min-h-[3.125rem] cursor-pointer sm:mt-[1.875rem]'
						)}
					>
						Рассчитать
					</Button>
				</div>
				{!ready && (
					<p className='text-center text-sm text-muted-foreground'>
						{pair
							? 'Например, 17.03.1994 и 08.04.1992'
							: 'Например, 15.04.1990'}
					</p>
				)}
			</div>

			<div
				ref={answer}
				data-ready={ready ? true : undefined}
				role='region'
				aria-label='Результат'
				tabIndex={-1}
				className='@container border-t py-8 focus:outline-none'
			>
				{!ready && (
					<div className='mx-auto max-w-xs'>
						<SquareCells square={null} />
					</div>
				)}
				{!pair && you && (
					<SquareReading
						square={you}
						birthDate={birthDate}
						methodSwitch={methodSwitch}
					/>
				)}
				{pair && you && partner && (
					<div className='space-y-8'>
						<PairReading
							you={{ square: you, birthDate }}
							partner={{ square: partner, birthDate: partnerDate }}
						/>
						{methodSwitch && (
							<div className='mx-auto max-w-3xl'>{methodSwitch}</div>
						)}
					</div>
				)}
			</div>

			<div className='flex flex-wrap items-center gap-3 border-t pt-4'>
				<span className='text-sm text-muted-foreground'>
					Это игра с числами, а не наука: важные решения по ней не принимают.
				</span>
				{birthDate && !pair && (
					<Link
						href={`/tools/destiny-matrix-calculator?date=${birthDate}`}
						prefetch={false}
						className='cursor-pointer text-sm font-medium text-primary hover:underline sm:ml-auto'
					>
						Матрица судьбы на эту же дату
					</Link>
				)}
			</div>
		</Atlas>
	)
}
