'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
	BookOpen,
	CalendarDays,
	Check,
	ChevronLeft,
	ChevronRight,
	CircleCheck,
	ClipboardList,
	Grid2X2,
	Grid3X3,
	Layers3,
	Megaphone,
	MessagesSquare,
	MonitorPlay,
	Pencil,
	Plus,
	Target,
	Users,
	Video
} from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import { Input } from '@/components/gooseui/input'
import { Switch } from '@/components/gooseui/switch'
import { Label } from '@/components/gooseui/label'
import { Button } from '@/components/gooseui/button'
import { Form, FormActions } from '@/components/gooseui/form'
import {
	formatIsoToRu,
	maskRuDateInput,
	parseRuDateToIso
} from '@/lib/utils/date-input'
import {
	createPlan,
	examplePlan,
	parsePlan,
	progress,
	gridCell,
	type Plan
} from '@/lib/utils/mandalart'
import { useToday } from '@/lib/hooks/useToday'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { MandalartPrint } from './MandalartPrint'
import s from './Mandalart.module.css'

const storageKey = 'pixeltool.mandalart.v1.'
const icons = [
	Users,
	BookOpen,
	Video,
	ClipboardList,
	MonitorPlay,
	Megaphone,
	Layers3,
	MessagesSquare
]
type Source = 'mine' | 'example'
type Cell = { area: number; action: number }
type Draft = Cell & { text: string; done: boolean; date: string }
const goal = { area: -1, action: -1 }

function timeLeft(deadline: string, today: string) {
	if (!deadline || !today) return ''
	const days = (Date.parse(deadline) - Date.parse(today)) / 86400000
	if (days < 0) return 'Срок прошёл'
	if (!days) return 'Срок сегодня'
	return 'До цели ' + days + ' ' + pluralizeRu(days, ['день', 'дня', 'дней'])
}

function valueOf(plan: Plan, { area, action }: Cell) {
	if (area < 0) return plan.goal
	const part = plan.areas[area]
	return action < 0 ? part.title : part.actions[action].text
}

function updatePlan(plan: Plan, draft: Draft): Plan {
	const { area, action, done } = draft
	const text = draft.text.trim()
	if (area < 0)
		return { ...plan, goal: text, deadline: parseRuDateToIso(draft.date) ?? '' }
	const areas = plan.areas.slice()
	const part = { ...areas[area] }
	if (action < 0) part.title = text
	else {
		part.actions = part.actions.slice()
		part.actions[action] = { text, done: !!text && done }
	}
	areas[area] = part
	return { ...plan, areas }
}

export function Mandalart() {
	const [plans, setPlans] = useState(() => ({
		mine: createPlan(),
		example: examplePlan()
	}))
	const [source, setSource] = useState<Source>('example')
	const [section, setSection] = useState(-1)
	const [expanded, setExpanded] = useState(false)
	const [draft, setDraft] = useState<Draft | null>(null)
	const [storageError, setStorageError] = useState(false)
	const [invalidDate, setInvalidDate] = useState(false)
	const id = useId()
	const editor = useRef<HTMLInputElement>(null)
	const dateField = useRef<HTMLInputElement>(null)
	const returnTo = useRef<HTMLElement | null>(null)
	const heading = useRef<HTMLHeadingElement>(null)
	const viewport = useRef<HTMLDivElement>(null)
	const drag = useRef<{ x: number; left: number } | null>(null)
	const [edge, setEdge] = useState<'fit' | 'left' | 'middle' | 'right'>('fit')

	useEffect(() => {
		const el = viewport.current
		if (!expanded || !el) return
		let lastMax = 0
		let position = 0.5
		const sync = () => {
			const max = el.scrollWidth - el.clientWidth
			if (max !== lastMax) el.scrollLeft = position * max
			position = max ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0.5
			lastMax = max
			setEdge(
				max <= 0
					? 'fit'
					: el.scrollLeft < 1
						? 'left'
						: el.scrollLeft >= max - 1
							? 'right'
							: 'middle'
			)
		}
		sync()
		const observer = new ResizeObserver(sync)
		observer.observe(el)
		el.addEventListener('scroll', sync)
		return () => {
			observer.disconnect()
			el.removeEventListener('scroll', sync)
			drag.current = null
		}
	}, [expanded])

	function moveMap(direction: -1 | 1) {
		const el = viewport.current
		if (!el) return
		const max = el.scrollWidth - el.clientWidth
		const middle = max / 2
		// Stop at the main goal when moving between the outer columns.
		const towardCentre = (middle - el.scrollLeft) * direction > 1
		el.scrollTo({
			left: towardCentre ? middle : direction === 1 ? max : 0,
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
				? 'instant'
				: 'smooth'
		})
	}

	function endDrag() {
		drag.current = null
		if (viewport.current) delete viewport.current.dataset.dragging
	}

	const plan = plans[source]
	const { done, total, percent } = progress(plan)
	const title =
		section < 0
			? 'Главная цель'
			: plan.areas[section].title || 'Направление ' + (section + 1)
	const remaining = timeLeft(plan.deadline, useToday())
	const deadlineText = plan.deadline
		? formatIsoToRu(plan.deadline)
		: 'Указать срок'

	useEffect(() => {
		try {
			const read = (key: Source) =>
				parsePlan(localStorage.getItem(storageKey + key) ?? '')
			const mine = read('mine')
			const example = read('example')
			setPlans({
				mine: mine ?? createPlan(),
				example: example ?? examplePlan()
			})
			const active = localStorage.getItem(storageKey + 'active')
			if (active === 'mine' || (active === null && mine)) setSource('mine')
		} catch {
			setStorageError(true)
		}
	}, [])

	function changeSource(key: Source) {
		setSource(key)
		setSection(-1)
		setExpanded(false)
		try {
			localStorage.setItem(storageKey + 'active', key)
		} catch {
			setStorageError(true)
		}
	}

	function openSection(index: number) {
		setSection(index)
		setExpanded(false)
		requestAnimationFrame(() => {
			const element = heading.current
			if (!element) return
			element.focus({ preventScroll: true })
			if (element.getBoundingClientRect().top < 85)
				element.scrollIntoView({ block: 'start', behavior: 'instant' })
		})
	}

	function edit(cell: Cell, focusDate = false) {
		returnTo.current = document.activeElement as HTMLElement
		const { area, action } = cell
		setDraft({
			...cell,
			text: valueOf(plan, cell),
			date: formatIsoToRu(plan.deadline),
			done: action >= 0 && plan.areas[area].actions[action].done
		})
		setInvalidDate(false)
		requestAnimationFrame(() => {
			const field = focusDate ? dateField.current : editor.current
			field?.focus({ preventScroll: true })
			field?.select()
			field?.scrollIntoView({ block: 'center', behavior: 'instant' })
		})
	}

	function close() {
		setDraft(null)
		requestAnimationFrame(() => returnTo.current?.focus())
	}

	function save() {
		if (!draft) return
		if (draft.area < 0 && draft.date && !parseRuDateToIso(draft.date)) {
			setInvalidDate(true)
			dateField.current?.focus()
			return
		}
		const next = updatePlan(plan, draft)
		setPlans({ ...plans, [source]: next })
		try {
			localStorage.setItem(storageKey + source, JSON.stringify(next))
			setStorageError(false)
		} catch {
			setStorageError(true)
		}
		close()
		if (!expanded && section === -1 && draft.area >= 0 && draft.text.trim())
			openSection(draft.area)
	}

	function renderTile(cell: Cell, position: number) {
		const { area, action } = cell
		const main = area === -1
		const name = valueOf(plan, cell)
		const isCenter = position === 4
		const isAction = action >= 0
		const checked = isAction && plan.areas[area].actions[action].done
		const label = main
			? 'Главная цель'
			: isAction
				? 'Шаг ' + (action + 1)
				: 'Направление ' + (area + 1)
		const opensArea = !main && !isAction && !!name && (expanded || !isCenter)
		const Icon = main
			? Target
			: checked
				? CircleCheck
				: !name
					? Plus
					: isAction
						? Pencil
						: source === 'example'
							? icons[area]
							: Layers3
		const steps =
			!main && !isAction
				? plan.areas[area].actions.filter(item => item.text)
				: []
		return (
			<Button
				type='button'
				variant='ghost'
				key={position}
				className={expanded ? s.mini : s.tile}
				data-center={main || (!expanded && isCenter)}
				data-area={!main && !isAction}
				data-empty={!name}
				data-done={checked}
				aria-label={
					(opensArea ? 'Открыть' : 'Изменить') +
					' · ' +
					label +
					(name ? ' · ' + name : '') +
					(checked ? ' · Выполнено' : '')
				}
				title={name || label}
				onClick={() => (opensArea ? openSection(area) : edit(cell))}
			>
				{!expanded && (
					<span className={s.icon}>
						{isAction && name && !checked ? (
							String(action + 1).padStart(2, '0')
						) : (
							<Icon aria-hidden />
						)}
					</span>
				)}
				<span className={s.name}>
					{expanded && checked ? '✓ ' : ''}
					{name || (expanded ? '＋' : main ? 'Добавить цель' : label)}
				</span>
				{!expanded && steps.length > 0 && (
					<span className={s.steps}>
						{steps.filter(item => item.done).length} из {steps.length}
					</span>
				)}
				{!expanded && isCenter && <Pencil className={s.editIcon} aria-hidden />}
			</Button>
		)
	}

	return (
		<div className={s.root}>
			<div inert={!!draft}>
				<div className={s.toolbar}>
					<ToggleGroup
						type='single'
						size='sm'
						value={source}
						aria-label='Выбор плана'
						onValueChange={v => changeSource(v === 'mine' ? 'mine' : 'example')}
					>
						<ToggleGroupItem value='mine'>Мой план</ToggleGroupItem>
						<ToggleGroupItem value='example'>Пример</ToggleGroupItem>
					</ToggleGroup>
					<MandalartPrint plan={plan} />
				</div>
				<div className={s.summary}>
					<Button
						type='button'
						variant='ghost'
						className={s.goal}
						onClick={() => edit(goal)}
					>
						<span>
							{source === 'example' ? 'Цель из примера' : 'Моя цель'}{' '}
							<Pencil aria-hidden />
						</span>
						<strong>{plan.goal || 'Задать главную цель'}</strong>
						{remaining && <small>{remaining}</small>}
					</Button>
					<div className={s.meta}>
						<Button
							type='button'
							variant='ghost'
							className={s.date}
							aria-label={'Срок · ' + deadlineText}
							onClick={() => edit(goal, true)}
						>
							<CalendarDays aria-hidden />
							{deadlineText}
						</Button>
						<div className={s.stats}>
							<span>
								Выполнено {done} из {total}
							</span>
							<b>{percent}%</b>
						</div>
						<div className={s.track}>
							<div style={{ width: percent + '%' }} />
						</div>
					</div>
				</div>
				<div className={s.nav}>
					{(!expanded || edge !== 'fit') && (
						<div className={s.arrows}>
							<Button
								type='button'
								variant='outline'
								size='icon'
								aria-label={
									expanded ? 'Прокрутить карту влево' : 'Предыдущий блок'
								}
								aria-controls={expanded ? id + '-map' : undefined}
								disabled={expanded && edge === 'left'}
								onClick={() =>
									expanded
										? moveMap(-1)
										: openSection(section === -1 ? 7 : section - 1)
								}
							>
								<ChevronLeft aria-hidden />
							</Button>
							<Button
								type='button'
								variant='outline'
								size='icon'
								aria-label={
									expanded ? 'Прокрутить карту вправо' : 'Следующий блок'
								}
								aria-controls={expanded ? id + '-map' : undefined}
								disabled={expanded && edge === 'right'}
								onClick={() =>
									expanded
										? moveMap(1)
										: openSection(section === 7 ? -1 : section + 1)
								}
							>
								<ChevronRight aria-hidden />
							</Button>
						</div>
					)}
					<h3
						ref={heading}
						tabIndex={-1}
						aria-live='polite'
						className={s.heading}
					>
						{!expanded && <span>0{section + 2} / 09</span>}
						{expanded ? 'Карта 9×9' : title}
					</h3>
					<Button
						type='button'
						variant='ghost'
						className={s.mode}
						onClick={() => setExpanded(!expanded)}
					>
						{expanded ? <Grid2X2 aria-hidden /> : <Grid3X3 aria-hidden />}
						{expanded ? 'По блокам' : 'Вся карта 9×9'}
					</Button>
				</div>
			</div>

			{draft && (
				<Form
					className={s.editor}
					onSubmit={event => {
						event.preventDefault()
						save()
					}}
					onKeyDown={event => {
						if (event.key === 'Escape') {
							event.preventDefault()
							close()
						}
					}}
				>
					<div className={s.fields}>
						<div>
							<Label htmlFor={id + '-name'}>
								{draft.area < 0
									? 'Главная цель'
									: draft.action < 0
										? 'Направление ' + (draft.area + 1)
										: 'Шаг ' +
											(draft.action + 1) +
											' · ' +
											(plan.areas[draft.area].title ||
												'Направление ' + (draft.area + 1))}
							</Label>
							<Input
								id={id + '-name'}
								ref={editor}
								value={draft.text}
								maxLength={draft.area >= 0 && draft.action < 0 ? 48 : 80}
								autoComplete='off'
								placeholder={
									draft.area < 0
										? 'Какого результата хотите достичь?'
										: draft.action < 0
											? 'Что поможет достичь цели?'
											: 'Что именно вы сделаете?'
								}
								onChange={e => setDraft({ ...draft, text: e.target.value })}
							/>
						</div>
						{draft.area < 0 && (
							<div>
								<Label htmlFor={id + '-date'}>Срок (по желанию)</Label>
								<Input
									id={id + '-date'}
									ref={dateField}
									inputMode='numeric'
									placeholder='дд.мм.гггг'
									value={draft.date}
									aria-invalid={invalidDate}
									onChange={e => {
										setInvalidDate(false)
										setDraft({
											...draft,
											date: /^\d{4}-\d{2}-\d{2}$/.test(e.target.value)
												? formatIsoToRu(e.target.value)
												: maskRuDateInput(e.target.value)
										})
									}}
								/>
								{invalidDate && <span role='alert'>Проверьте дату</span>}
							</div>
						)}
					</div>
					<FormActions>
						{draft.action >= 0 && (
							<Label className={s.done}>
								<Switch
									checked={draft.done}
									disabled={!draft.text.trim()}
									onChange={e => setDraft({ ...draft, done: e.target.checked })}
								/>
								Выполнено
							</Label>
						)}
						<Button type='submit' className={s.save}>
							<Check aria-hidden />
							Сохранить
						</Button>
						<Button type='button' variant='ghost' onClick={close}>
							Отмена
						</Button>
					</FormActions>
				</Form>
			)}

			<div inert={!!draft}>
				{expanded ? (
					<div
						id={id + '-map'}
						className={s.scroller}
						ref={viewport}
						onPointerDown={event => {
							const el = event.currentTarget
							if (
								event.pointerType === 'mouse' &&
								event.button === 0 &&
								el.scrollWidth > el.clientWidth
							) {
								drag.current = { x: event.clientX, left: el.scrollLeft }
							}
						}}
						onPointerMove={event => {
							if (!drag.current || event.pointerType !== 'mouse') return
							if (!(event.buttons & 1)) return endDrag()
							const el = event.currentTarget
							const dx = event.clientX - drag.current.x
							// Capture only after intentional movement so a click still edits the tile.
							if (!el.hasPointerCapture(event.pointerId)) {
								if (Math.abs(dx) < 6) return
								el.setPointerCapture(event.pointerId)
								el.dataset.dragging = 'true'
							}
							el.scrollLeft = drag.current.left - dx
						}}
						onPointerUp={endDrag}
						onPointerCancel={endDrag}
						onLostPointerCapture={endDrag}
					>
						<div className={s.full}>
							{Array.from({ length: 9 }, (_, block) => (
								<div key={block} className={s.block}>
									{Array.from({ length: 9 }, (_, pos) =>
										renderTile(
											gridCell(
												Math.floor(block / 3) * 3 + Math.floor(pos / 3),
												(block % 3) * 3 + (pos % 3)
											),
											pos
										)
									)}
								</div>
							))}
						</div>
					</div>
				) : (
					<div className={s.board}>
						{Array.from({ length: 9 }, (_, pos) => {
							const index = pos < 4 ? pos : pos - 1
							return renderTile(
								pos === 4
									? { area: section, action: -1 }
									: section < 0
										? { area: index, action: -1 }
										: { area: section, action: index },
								pos
							)
						})}
					</div>
				)}
				<div className={s.tips}>
					{section >= 0 && !expanded && (
						<Button
							type='button'
							variant='outline'
							onClick={() => openSection(-1)}
						>
							<Grid3X3 aria-hidden />К цели
						</Button>
					)}
					<p>
						{expanded
							? 'Выберите направление, чтобы открыть его блок, или шаг для редактирования.'
							: section < 0
								? 'Нажмите на центр, чтобы изменить цель. Вокруг неё восемь направлений.'
								: 'В центре можно изменить название. Нажмите на шаг, чтобы отметить выполнение.'}
					</p>
				</div>
			</div>
			<p className={s.note} role='status'>
				{storageError
					? 'Хранилище недоступно. Сохраните план в PDF до закрытия вкладки.'
					: source === 'example'
						? 'Пример можно менять. Ваш план сохранится отдельно в этом браузере.'
						: 'План сохраняется в этом браузере.'}
			</p>
		</div>
	)
}
