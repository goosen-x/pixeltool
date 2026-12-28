'use client'

import {
	memo,
	useEffect,
	useMemo,
	useRef,
	useState,
	type CSSProperties
} from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'
import {
	buildLayout,
	doubledKeys,
	emptyTest,
	eventCode,
	keyDown,
	keyName,
	keyUp,
	releaseAll,
	startsTest,
	stuckKeys,
	type KeyboardOs,
	type KeyboardSize,
	type LayoutKey
} from '@/lib/utils/keyboard-test'
import { pluralizeRu } from '@/lib/utils/pluralize'
import styles from './keyboard-test.module.css'

const SIZES: [KeyboardSize, string][] = [
	['full', 'Полная'],
	['tkl', 'Без цифрового блока'],
	['laptop', 'Ноутбук']
]
/** Столько непроверенных клавиш называем по именам, больше уже не прочесть. */
const FEW_LEFT = 12
const ESCAPE_TWICE_MS = 600

type KeyLook = 'idle' | 'tested' | 'held' | 'odd'

/** Клавиши с выступами под указательные пальцы. */
const BUMPS = new Set(['KeyF', 'KeyJ'])

function Legend({ cap }: { cap: LayoutKey }) {
	const { code, label, ru, shift } = cap
	if (code === 'TouchID') return <span className={styles.touchId} />
	if (shift)
		return (
			<>
				<span className={styles.top}>{shift[0]}</span>
				<span className={styles.digit}>{label}</span>
				{shift[1] && <span className={styles.ru}>{shift[1]}</span>}
			</>
		)
	if (ru)
		return (
			<>
				<span className={styles.top}>{label}</span>
				<span className={styles.ru}>{ru}</span>
				{BUMPS.has(code) && <span className={styles.bump} />}
			</>
		)
	if (label.length > 1)
		return (
			<span
				className={cn(
					styles.word,
					cap.w === 1 && label.length > 3 && styles.tight
				)}
			>
				{label}
			</span>
		)
	return <span className={styles.sign}>{label}</span>
}

const KeyCap = memo(function KeyCap({
	cap,
	look
}: {
	cap: LayoutKey
	look: KeyLook
}) {
	return (
		<span
			data-code={cap.code}
			data-look={look}
			className={cn(
				styles.key,
				cap.h < 1 && styles.half,
				cap.decor && styles.decor,
				look !== 'idle' && styles[look]
			)}
			style={{
				gridColumn: `${cap.x * 4 + 1} / span ${cap.w * 4}`,
				gridRow: `${cap.y * 4 + 1} / span ${cap.h * 4}`
			}}
		>
			<span className={styles.face}>
				<Legend cap={cap} />
			</span>
		</span>
	)
})

/** Человек пишет в поле или открыл окно, например отзыв под инструментом: его клавиши не наши. */
const FOREIGN =
	'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="dialog"], [role="menu"], [role="listbox"]'
const isForeign = (target: EventTarget | null) =>
	target instanceof Element && target.closest(FOREIGN) !== null

const list = (codes: string[], os: KeyboardOs) =>
	codes.map(code => keyName(code, os)).join(', ')

export function KeyboardTestWidget() {
	const [os, setOs] = useState<KeyboardOs>('windows')
	const [size, setSize] = useState<KeyboardSize>('full')
	const [test, setTest] = useState(emptyTest)
	// Идёт проверка: клавиши не листают страницу и не нажимают кнопки
	const [running, setRunning] = useState(false)
	const [now, setNow] = useState(0)
	const cardRef = useRef<HTMLDivElement>(null)
	const runningRef = useRef(false)
	const escapeAtRef = useRef(-Infinity)
	const pickedRef = useRef(false)

	useEffect(() => {
		const mac = /mac|iphone|ipad/i.test(navigator.userAgent)
		if (mac) setOs('mac')
		if (mac || window.innerWidth < 640) setSize('laptop')
	}, [])

	useEffect(() => {
		const run = (value: boolean) => {
			runningRef.current = value
			setRunning(value)
		}
		/** Чужие нажатия: человек пишет в поле или ушёл вниз читать. */
		const notOurs = (event: KeyboardEvent) => {
			const box = cardRef.current?.getBoundingClientRect()
			return (
				isForeign(event.target) ||
				!box ||
				box.bottom < 0 ||
				box.top > window.innerHeight
			)
		}
		const capture = (event: KeyboardEvent) => {
			if (!runningRef.current) {
				// Одиночный Alt в Windows уводит следующие клавиши в меню браузера
				if (event.key === 'Alt' && !event.ctrlKey && !event.metaKey)
					event.preventDefault()
				return
			}
			// Скопировать выделенный список клавиш можно и во время проверки
			if (
				event.code === 'KeyC' &&
				(event.ctrlKey || event.metaKey) &&
				window.getSelection()?.toString()
			)
				return
			event.preventDefault()
			event.stopPropagation()
		}

		const onDown = (event: KeyboardEvent) => {
			const code = eventCode(event)
			if (!code || notOurs(event)) return
			if (!runningRef.current && startsTest(code, event)) run(true)
			capture(event)
			if (code === 'Escape' && !event.repeat) {
				if (event.timeStamp - escapeAtRef.current < ESCAPE_TWICE_MS) run(false)
				escapeAtRef.current = event.timeStamp
			}
			if (code.startsWith('Numpad') && !pickedRef.current) setSize('full')
			const altGraph = code === 'AltRight' && event.key === 'AltGraph'
			setTest(before =>
				keyDown(before, code, event.timeStamp, {
					repeat: event.repeat,
					altGraph
				})
			)
		}
		const onUp = (event: KeyboardEvent) => {
			const code = eventCode(event)
			if (!code) return
			if (!notOurs(event)) capture(event)
			setTest(before => keyUp(before, code, event.timeStamp, event))
		}
		const onBlur = () => setTest(releaseAll)

		window.addEventListener('keydown', onDown, true)
		window.addEventListener('keyup', onUp, true)
		window.addEventListener('blur', onBlur)
		return () => {
			window.removeEventListener('keydown', onDown, true)
			window.removeEventListener('keyup', onUp, true)
			window.removeEventListener('blur', onBlur)
		}
	}, [])

	// Секунды идут, только пока что-то нажато: по ним видно залипшую клавишу
	const holding = Object.values(test.keys).some(key => key.held)
	useEffect(() => {
		if (!holding) return
		setNow(performance.now())
		const timer = setInterval(() => setNow(performance.now()), 1000)
		return () => clearInterval(timer)
	}, [holding])

	const layout = useMemo(() => buildLayout(size, os), [size, os])
	const drawn = useMemo(
		() => new Set(layout.keys.map(key => key.code)),
		[layout]
	)
	const pressed = Object.keys(test.keys)
	const checked = layout.keys.filter(key => !key.decor)
	const left = checked.filter(key => !test.keys[key.code])
	const others = pressed.filter(code => !drawn.has(code))
	const doubled = doubledKeys(test)
	const stuck = stuckKeys(test, now)
	const total = checked.length
	const started = pressed.length > 0

	const look = (code: string): KeyLook => {
		const key = test.keys[code]
		if (!key) return 'idle'
		if (stuck.includes(code)) return 'odd'
		if (key.held) return 'held'
		return key.doubles > 0 ? 'odd' : 'tested'
	}

	const reset = () => {
		setTest(emptyTest)
		runningRef.current = false
		setRunning(false)
		// Кнопка сейчас станет недоступной, а с такой Firefox перестаёт сообщать о клавишах
		cardRef.current?.focus({ preventScroll: true })
	}

	const withFn = left.some(key => /^F([1-9]|1[0-2])$/.test(key.code))
		? ' Клавиши от F1 до F12 на ноутбуке и на Mac нажимайте вместе с Fn.'
		: ''
	const hint = !left.length
		? 'Все клавиши сработали.'
		: left.length <= FEW_LEFT
			? `Осталось нажать: ${list(
					left.map(key => key.code),
					os
				)}. Если такой клавиши у вас нет, пропустите её.${withFn}`
			: `Продолжайте. Если клавиша после нажатия осталась светлой, скорее всего, она не работает.${withFn}`

	return (
		<Card
			ref={cardRef}
			tabIndex={-1}
			className='overflow-hidden p-0 outline-none'
		>
			<div className={toolBar}>
				<div className={toolToggleTrack}>
					{(
						[
							['windows', 'Windows'],
							['mac', 'Mac']
						] as [KeyboardOs, string][]
					).map(([value, label]) => (
						<button
							key={value}
							type='button'
							onClick={() => setOs(value)}
							aria-pressed={os === value}
							className={toolToggleOption(os === value)}
						>
							{label}
						</button>
					))}
				</div>
				<div className='order-last flex basis-full flex-wrap items-center gap-1 sm:order-none sm:basis-auto'>
					{SIZES.map(([value, label]) => (
						<button
							key={value}
							type='button'
							onClick={() => {
								pickedRef.current = true
								setSize(value)
							}}
							aria-pressed={size === value}
							className={toolPill(size === value)}
						>
							{label}
						</button>
					))}
				</div>
				<Button
					size='icon'
					variant='ghost'
					onClick={reset}
					disabled={!started}
					title='Начать заново'
					aria-label='Начать заново'
					className={cn(toolIconButton, 'ml-auto')}
				>
					<RotateCcw className='h-4 w-4' />
				</Button>
			</div>

			<div className='flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-5 pt-5 sm:px-6'>
				<p
					aria-live='polite'
					className='text-2xl font-semibold tracking-tight sm:text-3xl'
				>
					{test.last ? keyName(test.last, os) : 'Нажмите любую клавишу'}
				</p>
				<dl className='flex gap-6 text-sm text-muted-foreground'>
					<div>
						<dt>Проверено</dt>
						<dd className='font-mono text-lg text-foreground'>
							{total - left.length} из {total}
						</dd>
					</div>
					<div>
						<dt>Сразу нажато</dt>
						<dd className='font-mono text-lg text-foreground'>
							{test.most || '0'}
						</dd>
					</div>
				</dl>
			</div>

			<p className='min-h-[4.25rem] px-5 pt-3 text-sm text-muted-foreground sm:px-6'>
				{started ? (
					hint
				) : (
					<>
						<span className='hidden [@media(hover:none)]:inline'>
							Здесь проверяют клавиатуру компьютера. Откройте страницу на нём
							или подключите клавиатуру к телефону.
						</span>
						<span className='[@media(hover:none)]:hidden'>
							Нажимайте клавиши по очереди. Рабочие станут зелёными, а те, что
							остались светлыми, не сработали.
						</span>
					</>
				)}
			</p>

			<div className='overflow-x-auto px-2 pt-2 pb-5 sm:px-3'>
				<div className={cn(styles.wrap, size !== 'laptop' && 'min-w-[42rem]')}>
					<div
						role='img'
						aria-label={`Рисунок клавиатуры, проверено ${total - left.length} из ${total}`}
						className={styles.board}
						style={
							{
								'--units': layout.width,
								'--columns': layout.width * 4
							} as CSSProperties
						}
					>
						{layout.keys.map(key => (
							<KeyCap key={key.code} cap={key} look={look(key.code)} />
						))}
					</div>
				</div>
				<div
					role='status'
					className='mt-3 space-y-1 px-2 text-sm text-amber-700 sm:px-3 dark:text-amber-300'
				>
					{stuck.length > 0 && (
						<p>
							{stuck.length > 1 ? 'Долго нажаты' : 'Долго нажата'}:{' '}
							{list(stuck, os)}. Если вы уже убрали палец, клавиша залипла.
						</p>
					)}
					{doubled.length > 0 && (
						<p>
							Лишние нажатия:{' '}
							{doubled
								.map(code => {
									const { doubles } = test.keys[code]
									return `${keyName(code, os)}, ${doubles} ${pluralizeRu(doubles, ['раз', 'раза', 'раз'])}`
								})
								.join('; ')}
							. Так бывает, когда под клавишей грязь или контакт износился.
						</p>
					)}
				</div>
				{others.length > 0 && (
					<p className='mt-1 px-2 text-sm text-muted-foreground sm:px-3'>
						Сработали и другие клавиши:{' '}
						<span className='text-foreground'>{list(others, os)}</span>
					</p>
				)}
			</div>

			<div className={toolFooterBar}>
				<p aria-live='polite' className='text-sm text-muted-foreground'>
					{running
						? 'Пока идёт проверка, клавиши и сочетания на странице не работают. Чтобы их вернуть, нажмите Esc два раза подряд.'
						: 'Инструмент не отправляет ваши нажатия на сервер и не хранит их.'}
				</p>
			</div>
		</Card>
	)
}
