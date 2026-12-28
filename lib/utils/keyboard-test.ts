/**
 * Проверка клавиатуры: раскладки для рисунка и разбор нажатий.
 *
 * Клавиши различаем по `KeyboardEvent.code`: это место на клавиатуре, оно не
 * зависит от языка ввода и Caps Lock.
 */

export type KeyboardOs = 'windows' | 'mac'
export type KeyboardSize = 'full' | 'tkl' | 'laptop'

export interface LayoutKey {
	code: string
	/** Надпись: латиница, цифра или название. */
	label: string
	/** Русская буква на той же клавише. */
	ru?: string
	/** Знаки с Shift: латинская раскладка и русская, если там другой. */
	shift?: readonly [string, string?]
	/** Нарисована для сходства: о Fn и Touch ID браузер не узнаёт, в счёт они не идут. */
	decor?: boolean
	x: number
	y: number
	w: number
	h: number
}

export interface KeyboardLayout {
	/** Размеры рисунка в ширинах обычной клавиши. */
	width: number
	height: number
	keys: LayoutKey[]
}

/** Клавиша в ряду или пропуск шириной в число. */
type Cell = number | [code: string, label: string, width?: number, ru?: string]

const BLOCK_GAP = 0.25
/** На ноутбуке ряд F1–F12 стоит вплотную к остальным, на отдельной клавиатуре выше. */
const functionGap = (size: KeyboardSize) => (size === 'laptop' ? 0 : 0.25)

/** Знаки с Shift. Русские у Apple свои: на 4 стоит %, а не точка с запятой. */
const SHIFT: Record<KeyboardOs, Record<string, readonly [string, string?]>> = {
	windows: {
		Digit1: ['!'],
		Digit2: ['@', '"'],
		Digit3: ['#', '№'],
		Digit4: ['$', ';'],
		Digit5: ['%'],
		Digit6: ['^', ':'],
		Digit7: ['&', '?'],
		Digit8: ['*'],
		Digit9: ['('],
		Digit0: [')'],
		Minus: ['_'],
		Equal: ['+']
	},
	mac: {
		Digit1: ['!'],
		Digit2: ['@', '"'],
		Digit3: ['#', '№'],
		Digit4: ['$', '%'],
		Digit5: ['%', ':'],
		Digit6: ['^', ','],
		Digit7: ['&', '.'],
		Digit8: ['*', ';'],
		Digit9: ['('],
		Digit0: [')'],
		Minus: ['_'],
		Equal: ['+']
	}
}
const DECOR = new Set(['Fn', 'TouchID'])

const letters = (codes: string, ru: string): Cell[] =>
	[...codes].map((letter, i) => [`Key${letter}`, letter, 1, ru[i]])

const range = (from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, i) => from + i)

const fKeys = (from: number, to: number): Cell[] =>
	range(from, to).map(n => [`F${n}`, `F${n}`])

const digitRow = (mac: boolean): Cell[] => [
	mac ? ['Backquote', '`'] : ['Backquote', '`', 1, 'Ё'],
	...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n): Cell => [`Digit${n}`, String(n)]),
	['Minus', '-'],
	['Equal', '=']
]
/** Ё у Apple стоит рядом с Return, а не слева от единицы. */
const topRow = (mac: boolean): Cell[] => [
	...letters('QWERTYUIOP', 'ЙЦУКЕНГШЩЗ'),
	['BracketLeft', '[', 1, 'Х'],
	['BracketRight', ']', 1, 'Ъ'],
	mac ? ['Backslash', '\\', 1.5, 'Ё'] : ['Backslash', '\\', 1.5]
]
const HOME: Cell[] = [
	...letters('ASDFGHJKL', 'ФЫВАПРОЛД'),
	['Semicolon', ';', 1, 'Ж'],
	['Quote', "'", 1, 'Э']
]
const bottomRow = (mac: boolean): Cell[] => [
	...letters('ZXCVBNM', 'ЯЧСМИТЬ'),
	['Comma', ',', 1, 'Б'],
	['Period', '.', 1, 'Ю'],
	mac ? ['Slash', '/'] : ['Slash', '/', 1, '.']
]

/** Клавиши одного ряда с координатами. */
function row(y: number, x: number, cells: Cell[]): LayoutKey[] {
	const keys: LayoutKey[] = []
	for (const cell of cells) {
		if (typeof cell === 'number') {
			x += cell
			continue
		}
		const [code, label, w = 1, ru] = cell
		keys.push({
			code,
			label,
			ru,
			decor: DECOR.has(code),
			x,
			y,
			w,
			h: 1
		})
		x += w
	}
	return keys
}

function mainBlock(size: KeyboardSize, mac: boolean): LayoutKey[] {
	const laptop = size === 'laptop'
	const functions: Cell[] = laptop
		? mac
			? [['Escape', 'esc', 1.5], ...fKeys(1, 12), ['TouchID', '', 1.5]]
			: [
					['Escape', 'esc'],
					...fKeys(1, 12),
					['PrintScreen', 'prtsc'],
					['Delete', 'del']
				]
		: [
				['Escape', 'esc'],
				1,
				...fKeys(1, 4),
				0.5,
				...fKeys(5, 8),
				0.5,
				...fKeys(9, 12)
			]
	const bottom: Cell[] = laptop
		? mac
			? [
					['Fn', 'fn'],
					['ControlLeft', 'ctrl'],
					['AltLeft', 'opt'],
					['MetaLeft', 'cmd', 1.25],
					['Space', '', 5.5],
					['MetaRight', 'cmd', 1.25],
					['AltRight', 'opt']
				]
			: [
					['ControlLeft', 'ctrl', 1.25],
					['MetaLeft', 'win', 1.25],
					['AltLeft', 'alt', 1.25],
					['Space', '', 6.25],
					['AltRight', 'alt'],
					['ControlRight', 'ctrl']
				]
		: mac
			? [
					['ControlLeft', 'ctrl', 1.25],
					['AltLeft', 'opt', 1.25],
					['MetaLeft', 'cmd', 1.5],
					['Space', '', 7],
					['MetaRight', 'cmd', 1.5],
					['AltRight', 'opt', 1.25],
					['ControlRight', 'ctrl', 1.25]
				]
			: [
					['ControlLeft', 'ctrl', 1.25],
					['MetaLeft', 'win', 1.25],
					['AltLeft', 'alt', 1.25],
					['Space', '', 6.25],
					['AltRight', 'alt', 1.25],
					['MetaRight', 'win', 1.25],
					['ContextMenu', 'меню', 1.25],
					['ControlRight', 'ctrl', 1.25]
				]

	const y = 1 + functionGap(size)
	const keys = [
		...row(0, 0, functions),
		...row(y, 0, [
			...digitRow(mac),
			['Backspace', mac ? 'delete' : 'backspace', 2]
		]),
		...row(y + 1, 0, [['Tab', 'tab', 1.5], ...topRow(mac)]),
		...row(y + 2, 0, [
			['CapsLock', 'caps', 1.75],
			...HOME,
			['Enter', mac ? 'return' : 'enter', 2.25]
		]),
		...row(y + 3, 0, [
			['ShiftLeft', 'shift', 2.25],
			...bottomRow(mac),
			['ShiftRight', 'shift', 2.75]
		]),
		...row(y + 4, 0, bottom)
	]
	if (laptop) {
		// Стрелки ноутбука стоят в нижнем ряду и вдвое ниже остальных клавиш
		const half = { w: 1, h: 0.5 }
		keys.push(
			{ code: 'ArrowLeft', label: '←', x: 12, y: y + 4.5, ...half },
			{ code: 'ArrowUp', label: '↑', x: 13, y: y + 4, ...half },
			{ code: 'ArrowDown', label: '↓', x: 13, y: y + 4.5, ...half },
			{ code: 'ArrowRight', label: '→', x: 14, y: y + 4.5, ...half }
		)
	}
	return keys
}

function navBlock(x: number, mac: boolean): LayoutKey[] {
	return [
		...row(
			0,
			x,
			mac
				? fKeys(13, 15)
				: [
						['PrintScreen', 'prtsc'],
						['ScrollLock', 'scrlk'],
						['Pause', 'pause']
					]
		),
		// На месте Insert у Mac стоит Fn, а её браузеры не видят
		...row(1.25, x, [
			mac ? 1 : ['Insert', 'ins'],
			['Home', 'home'],
			['PageUp', 'pgup']
		]),
		...row(2.25, x, [
			['Delete', 'del'],
			['End', 'end'],
			['PageDown', 'pgdn']
		]),
		...row(4.25, x + 1, [['ArrowUp', '↑']]),
		...row(5.25, x, [
			['ArrowLeft', '←'],
			['ArrowDown', '↓'],
			['ArrowRight', '→']
		])
	]
}

function numpadBlock(x: number, mac: boolean): LayoutKey[] {
	const digits = (y: number, from: number): LayoutKey[] =>
		row(
			y,
			x,
			range(from, from + 2).map((n): Cell => [`Numpad${n}`, String(n)])
		)
	const head: Cell[] = mac
		? [
				['NumLock', 'clear'],
				['NumpadEqual', '='],
				['NumpadDivide', '/'],
				['NumpadMultiply', '*']
			]
		: [
				['NumLock', 'num'],
				['NumpadDivide', '/'],
				['NumpadMultiply', '*'],
				['NumpadSubtract', '-']
			]
	const side: LayoutKey[] = mac
		? [
				{ code: 'NumpadSubtract', label: '-', x: x + 3, y: 2.25, w: 1, h: 1 },
				{ code: 'NumpadAdd', label: '+', x: x + 3, y: 3.25, w: 1, h: 1 }
			]
		: [{ code: 'NumpadAdd', label: '+', x: x + 3, y: 2.25, w: 1, h: 2 }]
	return [
		...(mac ? row(0, x, fKeys(16, 19)) : []),
		...row(1.25, x, head),
		...digits(2.25, 7),
		...digits(3.25, 4),
		...digits(4.25, 1),
		...row(5.25, x, [
			['Numpad0', '0', 2],
			['NumpadDecimal', '.']
		]),
		...side,
		{ code: 'NumpadEnter', label: '⏎', x: x + 3, y: 4.25, w: 1, h: 2 }
	]
}

export function buildLayout(
	size: KeyboardSize,
	os: KeyboardOs
): KeyboardLayout {
	const mac = os === 'mac'
	const keys = mainBlock(size, mac)
	let width = 15
	if (size !== 'laptop') {
		keys.push(...navBlock(width + BLOCK_GAP, mac))
		width += BLOCK_GAP + 3
	}
	if (size === 'full') {
		keys.push(...numpadBlock(width + BLOCK_GAP, mac))
		width += BLOCK_GAP + 4
	}
	return {
		width,
		height: 6 + functionGap(size),
		keys: keys.map(key => ({ ...key, shift: SHIFT[os][key.code] }))
	}
}

const MODIFIER = /^(Shift|Control|Alt|Meta)(Left|Right)$/

const NAMES: Record<string, string> = {
	Space: 'Пробел',
	ArrowUp: 'Стрелка вверх',
	ArrowDown: 'Стрелка вниз',
	ArrowLeft: 'Стрелка влево',
	ArrowRight: 'Стрелка вправо',
	Escape: 'Esc',
	CapsLock: 'Caps Lock',
	PrintScreen: 'Print Screen',
	ScrollLock: 'Scroll Lock',
	PageUp: 'Page Up',
	PageDown: 'Page Down',
	ContextMenu: 'Меню',
	NumLock: 'Num Lock',
	// Есть на рисунке не у всех или нет вовсе
	AudioVolumeUp: 'Громче',
	AudioVolumeDown: 'Тише',
	AudioVolumeMute: 'Без звука',
	VolumeUp: 'Громче',
	VolumeDown: 'Тише',
	VolumeMute: 'Без звука',
	MediaPlayPause: 'Пауза плеера',
	MediaTrackNext: 'Следующий трек',
	MediaTrackPrevious: 'Предыдущий трек',
	MediaStop: 'Стоп плеера',
	BrowserHome: 'Домашняя страница',
	BrowserSearch: 'Поиск',
	LaunchMail: 'Почта',
	LaunchApp2: 'Калькулятор'
}
const NUMPAD: Record<string, string> = {
	Divide: '/',
	Multiply: '*',
	Subtract: '-',
	Add: '+',
	Decimal: '.',
	Equal: '=',
	Enter: 'Enter'
}
const lettersOf = (mac: boolean) =>
	new Map(
		[...digitRow(mac), ...topRow(mac), ...HOME, ...bottomRow(mac)].flatMap(
			cell => (typeof cell === 'number' ? [] : [[cell[0], cell] as const])
		)
	)
const LETTERS = { windows: lettersOf(false), mac: lettersOf(true) }

/** Название клавиши словами: «Левый Shift», «Q (Й)», «5 на цифровом блоке». */
export function keyName(code: string, os: KeyboardOs): string {
	const side = MODIFIER.exec(code)
	if (side) {
		const title = {
			Shift: 'Shift',
			Control: 'Ctrl',
			Alt: os === 'mac' ? 'Option' : 'Alt',
			Meta: os === 'mac' ? 'Command' : 'Win'
		}[side[1] as 'Shift' | 'Control' | 'Alt' | 'Meta']
		return `${side[2] === 'Left' ? 'Левый' : 'Правый'} ${title}`
	}
	// На европейских клавиатурах Mac путает эту клавишу с той, что слева от единицы
	if (code === 'IntlBackslash')
		return os === 'mac'
			? 'Клавиша слева от 1 или от Z'
			: 'Клавиша между левым Shift и Z'
	if (NAMES[code]) return NAMES[code]
	if (code.startsWith('Numpad')) {
		const name = code.slice(6)
		return `${NUMPAD[name] ?? name} на цифровом блоке`
	}
	const cell = LETTERS[os].get(code)
	if (cell) return cell[3] ? `${cell[1]} (${cell[3]})` : cell[1]
	return code
}

/** Второе нажатие раньше этого срока человек сделать не успевает: контакт дребезжит. */
export const DOUBLE_MS = 40
/** Сколько клавиша должна быть нажата, чтобы спросить, не залипла ли она. */
export const STUCK_MS = 5000

/** Ручка громкости на каждый щелчок шлёт быстрое нажатие, это не дребезг. */
const MEDIA = /^(Audio)?Volume|^Media|^Brightness/
/** Про эти клавиши системы иногда сообщают только отпускание. */
const ONLY_UP = new Set(['PrintScreen', 'CapsLock'])

export interface KeyRecord {
	presses: number
	held: boolean
	downAt: number
	/** null: когда отпустили, неизвестно. */
	upAt: number | null
	/** Сколько раз одно нажатие сработало дважды. */
	doubles: number
}

export interface KeyboardTest {
	keys: Record<string, KeyRecord>
	last: string | null
	/** Сколько клавиш самое большее было нажато сразу. */
	most: number
}

export const emptyTest: KeyboardTest = { keys: {}, last: null, most: 0 }

type EventLike = Pick<KeyboardEvent, 'code' | 'key'>

/** Код клавиши. Старый Firefox называет Win и Command по-своему, а у редких клавиш кода нет, есть только имя. */
export function eventCode({ code, key }: EventLike): string | null {
	if (code === 'OSLeft') return 'MetaLeft'
	if (code === 'OSRight') return 'MetaRight'
	if (code && code !== 'Unidentified') return code
	return key && !['Unidentified', 'Process', 'Dead'].includes(key) ? key : null
}

const heldCodes = (keys: KeyboardTest['keys']) =>
	Object.keys(keys).filter(code => keys[code].held)

/** Отпустить клавиши, про которые браузер об отпускании уже не скажет. */
function letGo(keys: KeyboardTest['keys'], codes: string[]) {
	if (!codes.length) return keys
	const next = { ...keys }
	for (const code of codes)
		next[code] = { ...next[code], held: false, upAt: null }
	return next
}

const isPlain = (code: string) => !MODIFIER.test(code)
const metaHeld = (keys: KeyboardTest['keys']) =>
	Boolean(keys.MetaLeft?.held || keys.MetaRight?.held)

export function keyDown(
	test: KeyboardTest,
	code: string,
	at: number,
	{ repeat = false, altGraph = false } = {}
): KeyboardTest {
	// Правый Alt в некоторых раскладках Windows присылает перед собой левый Ctrl, которого никто не нажимал
	if (repeat && code === 'ControlLeft' && test.keys.AltRight?.held) return test
	if (test.keys[code]?.held) return test
	let keys = test.keys
	const ctrl = keys.ControlLeft
	if (altGraph && ctrl?.held && at - ctrl.downAt < 10) {
		keys = { ...keys }
		if (ctrl.presses > 1)
			keys.ControlLeft = { ...ctrl, held: false, presses: ctrl.presses - 1 }
		else delete keys.ControlLeft
	}
	// Пока на Mac держат Command, об отпускании остальных клавиш браузер молчит
	if (isPlain(code) && metaHeld(keys))
		keys = letGo(keys, heldCodes(keys).filter(isPlain))

	const was = keys[code]
	// Shift с цифровым блоком Windows сама «отпускает» и «нажимает», поэтому такие клавиши на дребезг не смотрим
	const doubled =
		!repeat &&
		isPlain(code) &&
		!MEDIA.test(code) &&
		was?.upAt != null &&
		at - was.upAt < DOUBLE_MS
	keys = {
		...keys,
		[code]: {
			presses: (was?.presses ?? 0) + 1,
			// Caps Lock на Mac сообщает о включении и выключении, а не о нажатии
			held: code !== 'CapsLock',
			downAt: at,
			upAt: null,
			doubles: (was?.doubles ?? 0) + (doubled ? 1 : 0)
		}
	}
	return {
		keys,
		last: code,
		most: Math.max(test.most, heldCodes(keys).length, 1)
	}
}

type Flags = Pick<KeyboardEvent, 'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey'>
const FLAGS: Record<string, keyof Flags> = {
	Shift: 'shiftKey',
	Control: 'ctrlKey',
	Alt: 'altKey',
	Meta: 'metaKey'
}

export function keyUp(
	test: KeyboardTest,
	code: string,
	at: number,
	flags?: Flags
): KeyboardTest {
	const was = test.keys[code]
	if (!was && !ONLY_UP.has(code)) return test
	let keys: KeyboardTest['keys'] = {
		...test.keys,
		[code]: {
			...(was ?? { presses: 1, downAt: at, doubles: 0 }),
			held: false,
			upAt: at
		}
	}
	// Если держать оба Shift, об отпускании первого Windows не скажет. Но по событию видно, что ни один уже не нажат
	const side = MODIFIER.exec(code)
	if (side && flags && !flags[FLAGS[side[1]]])
		keys = letGo(
			keys,
			heldCodes(keys).filter(other => other.startsWith(side[1]))
		)
	if (code.startsWith('Meta') && !metaHeld(keys))
		keys = letGo(keys, heldCodes(keys).filter(isPlain))
	return { ...test, keys, last: ONLY_UP.has(code) ? code : test.last }
}

/** Окно потеряло фокус: что было нажато, больше не известно. */
export const releaseAll = (test: KeyboardTest): KeyboardTest => ({
	...test,
	keys: letGo(test.keys, heldCodes(test.keys))
})

/** Клавиши, которые нажаты подозрительно долго. */
export const stuckKeys = (test: KeyboardTest, now: number) =>
	heldCodes(test.keys).filter(code => now - test.keys[code].downAt >= STUCK_MS)

export const doubledKeys = (test: KeyboardTest) =>
	Object.keys(test.keys).filter(code => test.keys[code].doubles > 0)

const PASSIVE = new Set([
	'Tab',
	'Enter',
	'Space',
	'Escape',
	'F5',
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'PageUp',
	'PageDown',
	'Home',
	'End'
])

/**
 * С какой клавиши начинать проверку, то есть перехватывать все остальные.
 * Tab, пробелом и стрелками ходят по странице, F5 её обновляет, сочетания с Ctrl
 * нужны браузеру. Такие клавиши отмечаем, но работать им не мешаем.
 */
export const startsTest = (
	code: string,
	event: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'altKey'>
) =>
	isPlain(code) &&
	!PASSIVE.has(code) &&
	!event.ctrlKey &&
	!event.metaKey &&
	!event.altKey
