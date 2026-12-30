import { expect, it } from 'vitest'
import { chineseZodiac } from '@/lib/utils/chinese-zodiac'

it.each([
	[1900, 1, 1, 'Земляная Свинья'],
	[1900, 1, 31, 'Металлическая Крыса'],
	[1954, 2, 3, 'Деревянная Лошадь'],
	[1992, 4, 8, 'Водяная Обезьяна'],
	[2006, 1, 29, 'Огненная Собака'],
	[2018, 2, 15, 'Огненный Петух'],
	[2018, 2, 16, 'Земляная Собака'],
	[2021, 2, 12, 'Металлический Бык'],
	[2022, 2, 1, 'Водяной Тигр'],
	[2024, 2, 29, 'Деревянный Дракон'],
	[2026, 2, 16, 'Деревянная Змея'],
	[2026, 2, 17, 'Огненная Лошадь'],
	[2027, 2, 6, 'Огненная Коза'],
	[2030, 2, 2, 'Земляной Петух'],
	[2030, 2, 3, 'Металлическая Собака']
])('определяет знак для %i-%i-%i', (y, m, d, title) => {
	expect(chineseZodiac(y, m, d)?.title).toBe(title)
})
it('показывает полный период, цвет, инь или ян и не угадывает пропущенный год', () => {
	expect(chineseZodiac(0, 4, 8)).toBeNull()
	expect(chineseZodiac(2018, 11, 20)).toMatchObject({
		animal: 'dog',
		lunarYear: 2018,
		range: '16 февраля 2018 – 4 февраля 2019',
		color: 'жёлтый',
		polarity: 'Ян',
		previous: false
	})
	expect(chineseZodiac(2018, 2, 15)).toMatchObject({
		lunarYear: 2017,
		polarity: 'Инь',
		previous: true
	})
})
it('повторяет 60 сочетаний животных и стихий без пропусков', () => {
	const names = new Set<string>()
	for (let year = 1900; year < 2100; year++) {
		const now = chineseZodiac(year, 7, 1)!
		expect(now.range).toContain(String(year + 1))
		expect(chineseZodiac(year, 1, 1)?.lunarYear).toBe(year - 1)
		names.add(now.title)
		if (year >= 1960)
			expect(now.title).toBe(chineseZodiac(year - 60, 7, 1)?.title)
	}
	expect(names.size).toBe(60)
})
