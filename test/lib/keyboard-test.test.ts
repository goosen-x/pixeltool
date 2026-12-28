import { describe, expect, it } from 'vitest'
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
	type KeyboardTest
} from '@/lib/utils/keyboard-test'

const SIZES: KeyboardSize[] = ['full', 'tkl', 'laptop']
const SYSTEMS: KeyboardOs[] = ['windows', 'mac']
const all = SIZES.flatMap(size => SYSTEMS.map(os => [size, os] as const))

/** «+KeyA@0 -KeyA@80»: нажать и отпустить в это время. */
const play = (script: string, test: KeyboardTest = emptyTest) =>
	script.split(' ').reduce((state, step) => {
		const [code, at] = step.slice(1).split('@')
		return (step[0] === '+' ? keyDown : keyUp)(state, code, Number(at))
	}, test)

describe('раскладки', () => {
	it.each(all)(
		'%s, %s: клавиши не накладываются и не выходят за край',
		(size, os) => {
			const { width, height, keys } = buildLayout(size, os)
			const taken = new Set<string>()
			for (const { code, x, y, w, h } of keys) {
				expect(x + w, code).toBeLessThanOrEqual(width)
				expect(y + h, code).toBeLessThanOrEqual(height)
				for (let i = x * 4; i < (x + w) * 4; i++)
					for (let j = y * 4; j < (y + h) * 4; j++) {
						expect(Number.isInteger(i) && Number.isInteger(j), code).toBe(true)
						expect(taken.has(`${i} ${j}`), code).toBe(false)
						taken.add(`${i} ${j}`)
					}
			}
			expect(new Set(keys.map(key => key.code)).size).toBe(keys.length)
		}
	)

	it('клавиш столько же, сколько на настоящих клавиатурах', () => {
		expect(buildLayout('full', 'windows').keys).toHaveLength(104)
		expect(buildLayout('tkl', 'windows').keys).toHaveLength(87)
	})

	it('Fn и Touch ID нарисованы, но в счёт не идут', () => {
		const decor = buildLayout('laptop', 'mac').keys.filter(key => key.decor)
		expect(decor.map(key => key.code)).toEqual(['TouchID', 'Fn'])
		expect(buildLayout('full', 'windows').keys.some(key => key.decor)).toBe(
			false
		)
	})

	it('на Mac русские буквы стоят так, как их печатает Apple', () => {
		const cap = (os: KeyboardOs, code: string) =>
			buildLayout('full', os).keys.find(key => key.code === code)!
		expect([
			cap('windows', 'Backquote').ru,
			cap('mac', 'Backquote').ru
		]).toEqual(['Ё', undefined])
		expect(keyName('Backslash', 'mac')).toBe('\\ (Ё)')
		expect([
			cap('windows', 'Digit4').shift,
			cap('mac', 'Digit4').shift
		]).toEqual([
			['$', ';'],
			['$', '%']
		])
		expect(cap('mac', 'F19')).toBeDefined()
	})

	it.each(all)('%s, %s: у каждой клавиши своё название', (size, os) => {
		const names = buildLayout(size, os).keys.map(key => keyName(key.code, os))
		expect(new Set(names).size).toBe(names.length)
		expect(
			names.filter(name => /^(Key|Digit|Numpad|Bracket)/.test(name))
		).toEqual([])
	})

	it('названия словами', () => {
		expect(keyName('KeyQ', 'windows')).toBe('Q (Й)')
		expect(keyName('MetaLeft', 'windows')).toBe('Левый Win')
		expect(keyName('MetaLeft', 'mac')).toBe('Левый Command')
		expect(keyName('Numpad5', 'mac')).toBe('5 на цифровом блоке')
		expect(keyName('F20', 'mac')).toBe('F20')
	})
})

describe('нажатия', () => {
	it('нажали, отпустили, ещё раз', () => {
		const test = play('+KeyA@0 -KeyA@80 +KeyA@200')
		expect(test.keys.KeyA).toMatchObject({ presses: 2, held: true, doubles: 0 })
		expect(test.last).toBe('KeyA')
	})

	it('автоповтор это не новое нажатие', () => {
		const test = keyDown(play('+KeyA@0'), 'KeyA', 500, { repeat: true })
		expect(test.keys.KeyA).toMatchObject({ presses: 1, downAt: 0 })
	})

	it('считает, сколько клавиш было нажато сразу', () => {
		const test = play(
			'+KeyW@0 +KeyA@10 +Space@20 -KeyA@30 -KeyW@31 -Space@32 +KeyS@40'
		)
		expect(test.most).toBe(3)
	})

	it.each([
		['дребезг', '+KeyA@0 -KeyA@80 +KeyA@95 -KeyA@120', ['KeyA']],
		['быстрые нажатия пальцем', '+KeyA@0 -KeyA@50 +KeyA@90', []],
		['Shift с цифровым блоком', '+ShiftLeft@0 -ShiftLeft@50 +ShiftLeft@52', []],
		[
			'ручка громкости',
			'+AudioVolumeUp@0 -AudioVolumeUp@5 +AudioVolumeUp@30 -AudioVolumeUp@35 +AudioVolumeUp@60',
			[]
		],
		['соседние клавиши', '+KeyA@0 -KeyA@50 +KeyS@55', []]
	])('двойное срабатывание: %s', (_, script, expected) => {
		expect(doubledKeys(play(script))).toEqual(expected)
	})

	it('залипшей считает клавишу, которую держат пять секунд', () => {
		const test = play('+KeyA@0 +KeyS@3000')
		expect(stuckKeys(test, 4999)).toEqual([])
		expect(stuckKeys(test, 5000)).toEqual(['KeyA'])
		expect(stuckKeys(play('-KeyA@5100', test), 9000)).toEqual(['KeyS'])
	})

	it('окно потеряло фокус: ничего не нажато, дребезга нет', () => {
		const test = releaseAll(play('+KeyA@0'))
		expect(stuckKeys(test, 60000)).toEqual([])
		expect(doubledKeys(keyDown(test, 'KeyA', 10))).toEqual([])
	})
})

describe('странности систем', () => {
	it('Print Screen сообщает только об отпускании', () => {
		expect(play('-PrintScreen@0').keys.PrintScreen).toMatchObject({
			held: false,
			presses: 1
		})
		expect(play('-PrintScreen@0').last).toBe('PrintScreen')
	})

	it('отпускание клавиши, нажатой до открытия страницы, ничего не проверяет', () => {
		expect(play('-Enter@0')).toBe(emptyTest)
	})

	it('Caps Lock на Mac не считается зажатым', () => {
		expect(stuckKeys(play('+CapsLock@0'), 60000)).toEqual([])
		expect(play('-CapsLock@0').keys.CapsLock.presses).toBe(1)
	})

	it('Command на Mac: отпускание остальных клавиш не приходит', () => {
		const held = play('+MetaLeft@0 +KeyC@10 +KeyV@200')
		expect(held.most).toBe(2)
		expect(stuckKeys(play('-MetaLeft@300', held), 60000)).toEqual([])
	})

	it('правый Alt не засчитывает левый Ctrl', () => {
		const alt = (test: KeyboardTest, at: number) =>
			keyUp(
				keyDown(keyDown(test, 'ControlLeft', at), 'AltRight', at + 1, {
					altGraph: true
				}),
				'ControlLeft',
				at + 90
			)
		expect(alt(emptyTest, 0).keys.ControlLeft).toBeUndefined()
		const pressed = play('+ControlLeft@0 -ControlLeft@90')
		expect(alt(pressed, 500).keys.ControlLeft.presses).toBe(1)
	})

	it('правый Alt держат: ложный левый Ctrl повторяется и всё равно не в счёт', () => {
		let test = keyDown(emptyTest, 'ControlLeft', 0)
		test = keyDown(test, 'AltRight', 1, { altGraph: true })
		for (const at of [500, 530]) {
			test = keyDown(test, 'ControlLeft', at, { repeat: true })
			test = keyDown(test, 'AltRight', at + 1, { repeat: true, altGraph: true })
		}
		expect(Object.keys(test.keys)).toEqual(['AltRight'])
		expect(test).toMatchObject({ last: 'AltRight', most: 1 })
	})

	it.each([
		['Shift', 'shiftKey'],
		['Meta', 'metaKey']
	])('держали оба %s, об одном система промолчала', (name, flag) => {
		const none = {
			shiftKey: false,
			ctrlKey: false,
			altKey: false,
			metaKey: false
		}
		const both = play(`+${name}Left@0 +${name}Right@50`)
		const one = keyUp(both, `${name}Right`, 100, { ...none, [flag]: true })
		expect(stuckKeys(one, 60000)).toEqual([`${name}Left`])
		expect(stuckKeys(keyUp(both, `${name}Right`, 100, none), 60000)).toEqual([])
	})

	it('Print Screen второй раз снова выходит в заголовок', () => {
		expect(
			play('-PrintScreen@0 +KeyA@100 -KeyA@150 -PrintScreen@900').last
		).toBe('PrintScreen')
	})

	it('коды старого Firefox и клавиши без кода', () => {
		expect(eventCode({ code: 'OSLeft', key: 'OS' })).toBe('MetaLeft')
		expect(eventCode({ code: '', key: 'AudioVolumeUp' })).toBe('AudioVolumeUp')
		expect(eventCode({ code: '', key: 'Unidentified' })).toBeNull()
	})
})

describe('когда начинать перехват', () => {
	const none = { ctrlKey: false, metaKey: false, altKey: false }
	it.each(['KeyA', 'Digit1', 'F1', 'Backspace', 'Numpad5'])(
		'%s начинает',
		code => expect(startsTest(code, none)).toBe(true)
	)
	it.each(['Tab', 'Space', 'ArrowDown', 'F5', 'Escape', 'ShiftLeft'])(
		'%s не мешает ходить по странице',
		code => expect(startsTest(code, none)).toBe(false)
	)
	it('сочетания остаются браузеру', () => {
		expect(startsTest('KeyC', { ...none, ctrlKey: true })).toBe(false)
		expect(startsTest('KeyR', { ...none, metaKey: true })).toBe(false)
	})
})
