import { describe, expect, it } from 'vitest'
import { convertCase, splitWords } from './utils'

describe('splitWords', () => {
	it('разбирает готовые имена и аббревиатуры', () => {
		expect(splitWords('getHTTPResponse')).toEqual(['get', 'HTTP', 'Response'])
		expect(splitWords('user_id-value')).toEqual(['user', 'id', 'value'])
	})

	it('выбрасывает знаки препинания и эмодзи', () => {
		expect(splitWords('Hello, World! 👋')).toEqual(['Hello', 'World'])
	})
})

describe('convertCase: форматы для кода', () => {
	it('переводит camelCase в snake_case и обратно', () => {
		expect(convertCase('helloWorld userId', 'snake_case')).toBe('hello_world_user_id')
		expect(convertCase('user_id', 'camelCase')).toBe('userId')
		expect(convertCase('getHTTPResponse', 'kebab-case')).toBe('get-http-response')
		expect(convertCase('User ID', 'PascalCase')).toBe('UserId')
	})

	it('не тащит знаки препинания в имя', () => {
		expect(convertCase('Hello, World!', 'snake_case')).toBe('hello_world')
		expect(convertCase('Hello, World!', 'CONSTANT_CASE')).toBe('HELLO_WORLD')
	})

	it('каждая строка становится отдельным именем', () => {
		expect(convertCase('first name\nlast name', 'camelCase')).toBe(
			'firstName\nlastName'
		)
	})
})

describe('convertCase: обычный текст', () => {
	it('даёт заглавную первому слову новой строки', () => {
		expect(convertCase('первая строка\nвторая строка', 'capitalize')).toBe(
			'Первая Строка\nВторая Строка'
		)
	})

	it('оставляет строчными русские и английские служебные слова в заголовке', () => {
		expect(convertCase('кот в сапогах', 'title')).toBe('Кот в Сапогах')
		expect(convertCase('the lord of the rings', 'title')).toBe(
			'The Lord of the Rings'
		)
	})

	it('заглавная после ! и ? в режиме предложения', () => {
		expect(convertCase('ПРИВЕТ! КАК ДЕЛА? ХОРОШО.', 'sentence')).toBe(
			'Привет! Как дела? Хорошо.'
		)
	})

	it('заглавными и строчными', () => {
		expect(convertCase('Ёлка и Ель', 'uppercase')).toBe('ЁЛКА И ЕЛЬ')
		expect(convertCase('ЁЛКА И ЕЛЬ', 'lowercase')).toBe('ёлка и ель')
	})

	it('задом наперёд не ломает эмодзи', () => {
		expect(convertCase('привет 👋', 'reverse')).toBe('👋 тевирп')
	})

	it('случайный регистр одинаков при повторном вызове', () => {
		const text = 'одинаковый результат при перерисовке'
		expect(convertCase(text, 'sponge')).toBe(convertCase(text, 'sponge'))
		expect(convertCase(text, 'sponge').toLowerCase()).toBe(text)
	})

	it('чередует только буквы', () => {
		expect(convertCase('ab cd', 'alternating')).toBe('aB cD')
	})
})
