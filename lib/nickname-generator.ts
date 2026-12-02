/**
 * Генератор ников.
 *
 * Ник собирается из словарей по шаблонам: прилагательное + существительное,
 * существительное + цифры, своё имя + слово, Имя_Фамилия для RP-серверов.
 * Русские прилагательные согласуются с родом существительного («Тихий
 * Волк», «Тихая Тень»). Под выбранную платформу ник приводится к её
 * правилам (длина, допустимые символы), а всё, что правилам не подходит,
 * отбрасывается до показа.
 *
 * Шрифтов и Unicode-украшений здесь нет: это работа fancy-text-generator.
 */

import { cryptoUint32, randomBelow, type RandomUint32 } from './random-list'
import { transliterate } from './translit'

export type NickStyle = 'cool' | 'cute' | 'funny' | 'game' | 'rp'
export type NickLang = 'en' | 'ru'
export type NickPlatform = 'any' | 'minecraft' | 'telegram' | 'discord'

export interface NickOptions {
	style: NickStyle
	lang: NickLang
	platform: NickPlatform
	/** Своё имя или слово, необязательно. */
	name?: string
	/** Добавлять ли цифры в часть ников. */
	digits: boolean
	count: number
}

export interface PlatformRule {
	label: string
	min: number
	max: number
	/** Человеческое описание правил для подсказки и Seo-блока. */
	chars: string
}

/**
 * Правила имён пользователя. Источники: справка Discord (2–32 символа,
 * строчные латинские буквы, цифры, «_» и «.», без двух точек подряд),
 * документация Telegram API (5–32 символа, A–z, 0–9, «_»), правила
 * Minecraft Java (3–16 символов, латиница, цифры, «_»).
 */
export const PLATFORM_RULES: Record<NickPlatform, PlatformRule> = {
	any: {
		label: 'Любая',
		min: 3,
		max: 24,
		chars: 'без ограничений по символам'
	},
	minecraft: {
		label: 'Minecraft',
		min: 3,
		max: 16,
		chars: 'латиница, цифры и «_»'
	},
	telegram: {
		label: 'Telegram',
		min: 5,
		max: 32,
		chars: 'латиница, цифры и «_»'
	},
	discord: {
		label: 'Discord',
		min: 2,
		max: 32,
		chars: 'строчная латиница, цифры, «_» и «.»'
	}
}

/** Проверка ника на правила платформы. */
export function fitsPlatform(nick: string, platform: NickPlatform): boolean {
	const { min, max } = PLATFORM_RULES[platform]
	const length = [...nick].length
	if (length < min || length > max) return false
	switch (platform) {
		case 'any':
			return nick.trim() === nick && !/\s{2,}/.test(nick)
		case 'minecraft':
			return /^[A-Za-z0-9_]+$/.test(nick)
		case 'telegram':
			// Начало с буквы и без «_» по краям и подряд: так ник точно примут.
			return (
				/^[A-Za-z][A-Za-z0-9_]*$/.test(nick) &&
				!nick.endsWith('_') &&
				!nick.includes('__')
			)
		case 'discord':
			return /^[a-z0-9_.]+$/.test(nick) && !nick.includes('..')
	}
}

/**
 * На платформах с латинскими юзернеймами русский ник невозможен. РП-ник
 * всегда латиницей, там язык выбирает только набор имён и фамилий
 * (Ivan_Sokolov или John_Walker), поэтому для РП он не блокируется.
 */
export function effectiveLang(
	lang: NickLang,
	platform: NickPlatform,
	style?: NickStyle
): NickLang {
	return platform === 'any' || style === 'rp' ? lang : 'en'
}

/** Общий корень у слов: «Peachy Peach», «Грозовая Гроза», «Shadow Shadow». */
export function sameRoot(a: string, b: string): boolean {
	const x = a.toLowerCase()
	const y = b.toLowerCase()
	const n = Math.min(4, x.length, y.length)
	return n >= 3 && x.slice(0, n) === y.slice(0, n)
}

// ---------- словари ----------

type Gender = 'm' | 'f'
interface RuNoun {
	w: string
	g: Gender
}

const m = (...words: string[]): RuNoun[] => words.map(w => ({ w, g: 'm' }))
const f = (...words: string[]): RuNoun[] => words.map(w => ({ w, g: 'f' }))
/** «Тихий|Тихая» → [мужской, женский]. */
const adj = (...pairs: string[]) =>
	pairs.map(p => p.split('|') as [string, string])

interface EnDict {
	adj: string[]
	noun: string[]
	/** Приставки и хвосты для шаблона «слово + существительное». */
	prefix: string[]
}
interface RuDict {
	adj: [string, string][]
	noun: RuNoun[]
}

const EN: Record<Exclude<NickStyle, 'rp'>, EnDict> = {
	cool: {
		adj: [
			'Silent', 'Dark', 'Frozen', 'Crimson', 'Iron', 'Lone', 'Night', 'Wild',
			'Cold', 'Hidden', 'Toxic', 'Lunar', 'Solar', 'Phantom', 'Steel', 'Black',
			'Neon', 'Rogue', 'Feral', 'Blazing', 'Electric', 'Silver', 'Fallen',
			'Broken', 'Raging', 'Mystic', 'Eternal', 'Primal', 'Hollow', 'Swift',
			'Grim', 'Stealth', 'Rapid', 'Ghost', 'Shadow', 'Storm'
		],
		noun: [
			'Wolf', 'Raven', 'Hawk', 'Viper', 'Reaper', 'Blade', 'Ghost', 'Hunter',
			'Storm', 'Fang', 'Knight', 'Ronin', 'Specter', 'Phoenix', 'Falcon',
			'Cobra', 'Titan', 'Rider', 'Sniper', 'Nomad', 'Wraith', 'Comet',
			'Dragon', 'Panther', 'Shark', 'Tiger', 'Lynx', 'Bullet', 'Thunder',
			'Saber', 'Drifter', 'Outlaw', 'Samurai', 'Warden', 'Arrow', 'Cipher',
			'Vortex', 'Spark', 'Pulse', 'Shadow'
		],
		prefix: ['The', 'Mr', 'Its', 'Real', 'Just', 'Lord', 'Agent']
	},
	cute: {
		adj: [
			'Sweet', 'Fluffy', 'Tiny', 'Sunny', 'Cozy', 'Little', 'Lucky', 'Honey',
			'Sleepy', 'Pink', 'Soft', 'Starry', 'Cloudy', 'Bubbly', 'Dreamy',
			'Peachy', 'Velvet', 'Silky', 'Misty', 'Minty', 'Rosy', 'Snowy', 'Cherry',
			'Pastel', 'Lovely', 'Gentle', 'Shiny', 'Moonlit', 'Happy', 'Sugar'
		],
		noun: [
			'Bunny', 'Kitten', 'Panda', 'Cupcake', 'Mochi', 'Bean', 'Peach', 'Daisy',
			'Star', 'Cloud', 'Fox', 'Muffin', 'Cookie', 'Bear', 'Duckling', 'Lily',
			'Pudding', 'Berry', 'Bee', 'Petal', 'Sprout', 'Moon', 'Puff', 'Otter',
			'Hamster', 'Koala', 'Plum', 'Candy', 'Button', 'Pebble', 'Biscuit',
			'Kitty', 'Bunbun', 'Pixie'
		],
		prefix: ['Little', 'Baby', 'Miss', 'Its', 'Just', 'Lil']
	},
	funny: {
		adj: [
			'Sneaky', 'Sleepy', 'Grumpy', 'Chunky', 'Lazy', 'Crispy', 'Wobbly',
			'Soggy', 'Spicy', 'Fluffy', 'Salty', 'Hungry', 'Confused', 'Dizzy',
			'Angry', 'Tiny', 'Smelly', 'Clumsy', 'Awkward', 'Suspicious', 'Bald',
			'Moody', 'Cranky', 'Squishy', 'Noisy', 'Goofy', 'Fancy', 'Loud'
		],
		noun: [
			'Potato', 'Noodle', 'Pickle', 'Waffle', 'Toaster', 'Penguin', 'Goose',
			'Burrito', 'Muffin', 'Llama', 'Taco', 'Cabbage', 'Dumpling', 'Walrus',
			'Banana', 'Sock', 'Spoon', 'Cactus', 'Nugget', 'Hamster', 'Pigeon',
			'Turnip', 'Meatball', 'Platypus', 'Sandwich', 'Cupboard', 'Donut',
			'Avocado', 'Raccoon', 'Teapot', 'Slipper', 'Sausage'
		],
		prefix: ['NotA', 'Captain', 'Sir', 'Mr', 'Professor', 'Uncle', 'DJ', 'Big']
	},
	game: {
		adj: [
			'Epic', 'Mighty', 'Arcane', 'Ancient', 'Elder', 'Grim', 'Brave', 'Fierce',
			'Noble', 'Cursed', 'Holy', 'Frost', 'Fire', 'Thunder', 'Void', 'Chaos',
			'Astral', 'Iron', 'Doom', 'Dread', 'Storm', 'Battle', 'Lost', 'Swift',
			'Valiant', 'Royal', 'Mad', 'Rune', 'Shadow', 'Undying'
		],
		noun: [
			'Mage', 'Paladin', 'Ranger', 'Rogue', 'Warlock', 'Druid', 'Berserker',
			'Knight', 'Archer', 'Slayer', 'Shaman', 'Golem', 'Wizard', 'Titan',
			'Warlord', 'Templar', 'Assassin', 'Hunter', 'Bard', 'Monk', 'Sorcerer',
			'Gladiator', 'Crusader', 'Viking', 'Dragon', 'Lich', 'Orc', 'Elf',
			'Dwarf', 'Goblin', 'Troll', 'Champion', 'Sentinel', 'Guardian'
		],
		prefix: ['Lord', 'King', 'Dark', 'Sir', 'Master', 'Pro', 'Last']
	}
}

const RU: Record<Exclude<NickStyle, 'rp'>, RuDict> = {
	cool: {
		adj: adj(
			'Тихий|Тихая', 'Тёмный|Тёмная', 'Ночной|Ночная', 'Стальной|Стальная',
			'Ледяной|Ледяная', 'Дикий|Дикая', 'Одинокий|Одинокая', 'Быстрый|Быстрая',
			'Северный|Северная', 'Багровый|Багровая', 'Чёрный|Чёрная',
			'Призрачный|Призрачная', 'Грозовой|Грозовая', 'Безмолвный|Безмолвная',
			'Огненный|Огненная', 'Серый|Серая', 'Лунный|Лунная',
			'Последний|Последняя', 'Дерзкий|Дерзкая', 'Железный|Железная',
			'Свирепый|Свирепая', 'Неуловимый|Неуловимая', 'Холодный|Холодная'
		),
		noun: [
			...m(
				'Волк', 'Ворон', 'Призрак', 'Охотник', 'Клинок', 'Шторм', 'Сокол',
				'Ястреб', 'Странник', 'Самурай', 'Снайпер', 'Феникс', 'Рыцарь',
				'Тигр', 'Дракон', 'Зверь', 'Бродяга', 'Ниндзя', 'Хищник', 'Барс'
			),
			...f(
				'Тень', 'Буря', 'Молния', 'Пантера', 'Кобра', 'Рысь', 'Гроза',
				'Стрела', 'Комета', 'Волчица', 'Вьюга', 'Акула'
			)
		]
	},
	cute: {
		adj: adj(
			'Милый|Милая', 'Сладкий|Сладкая', 'Пушистый|Пушистая',
			'Солнечный|Солнечная', 'Нежный|Нежная', 'Маленький|Маленькая',
			'Сонный|Сонная', 'Плюшевый|Плюшевая', 'Звёздный|Звёздная',
			'Тёплый|Тёплая', 'Весенний|Весенняя', 'Розовый|Розовая',
			'Лунный|Лунная', 'Ласковый|Ласковая', 'Мятный|Мятная',
			'Ванильный|Ванильная', 'Облачный|Облачная', 'Уютный|Уютная'
		),
		noun: [
			...m(
				'Котик', 'Зайчик', 'Ёжик', 'Пончик', 'Мишка', 'Лисёнок', 'Пингвин',
				'Кекс', 'Персик', 'Хомяк', 'Енот', 'Бельчонок', 'Зефир'
			),
			...f(
				'Зайка', 'Кошечка', 'Ромашка', 'Звёздочка', 'Пчёлка', 'Булочка',
				'Вишенка', 'Панда', 'Лисичка', 'Малинка', 'Тучка', 'Совушка'
			)
		]
	},
	funny: {
		adj: adj(
			'Ленивый|Ленивая', 'Голодный|Голодная', 'Хрустящий|Хрустящая',
			'Квадратный|Квадратная', 'Грустный|Грустная', 'Важный|Важная',
			'Безумный|Безумная', 'Кривой|Кривая', 'Подозрительный|Подозрительная',
			'Удивлённый|Удивлённая', 'Мятый|Мятая', 'Пухлый|Пухлая',
			'Задумчивый|Задумчивая', 'Шальной|Шальная', 'Сонный|Сонная',
			'Обиженный|Обиженная', 'Солёный|Солёная', 'Громкий|Громкая'
		),
		noun: [
			...m(
				'Пельмень', 'Огурец', 'Батон', 'Тапок', 'Кабачок', 'Гусь', 'Чебурек',
				'Валенок', 'Пирожок', 'Барсук', 'Хомяк', 'Утюг', 'Носок', 'Пряник'
			),
			...f(
				'Картошка', 'Шаурма', 'Табуретка', 'Селёдка', 'Кастрюля', 'Тыква',
				'Сосиска', 'Плюшка', 'Креветка', 'Ватрушка', 'Редиска'
			)
		]
	},
	game: {
		adj: adj(
			'Древний|Древняя', 'Проклятый|Проклятая', 'Бессмертный|Бессмертная',
			'Мрачный|Мрачная', 'Великий|Великая', 'Яростный|Яростная',
			'Тёмный|Тёмная', 'Светлый|Светлая', 'Морозный|Морозная',
			'Безумный|Безумная', 'Падший|Падшая', 'Рунный|Рунная',
			'Королевский|Королевская', 'Вечный|Вечная', 'Забытый|Забытая',
			'Грозный|Грозная', 'Бесстрашный|Бесстрашная'
		),
		noun: [
			...m(
				'Маг', 'Паладин', 'Некромант', 'Варвар', 'Лучник', 'Друид', 'Шаман',
				'Колдун', 'Титан', 'Голем', 'Берсерк', 'Страж', 'Чародей',
				'Гладиатор', 'Викинг', 'Дракон', 'Орк', 'Гном', 'Тролль'
			),
			...f(
				'Ведьма', 'Валькирия', 'Чародейка', 'Жрица', 'Воительница',
				'Охотница', 'Колдунья', 'Королева', 'Эльфийка', 'Лучница'
			)
		]
	}
}

const RP_EN_FIRST = [
	'John', 'James', 'Michael', 'David', 'Robert', 'Daniel', 'Thomas', 'Chris',
	'Mark', 'Steven', 'Kevin', 'Brian', 'Jason', 'Ryan', 'Jacob', 'Tyler', 'Kyle',
	'Ethan', 'Lucas', 'Mason', 'Emily', 'Sarah', 'Jessica', 'Ashley', 'Megan',
	'Hannah', 'Olivia', 'Emma', 'Sophia', 'Chloe', 'Grace', 'Lily', 'Amber',
	'Rachel', 'Natalie'
]
const RP_EN_LAST = [
	'Smith', 'Johnson', 'Williams', 'Brown', 'Miller', 'Davis', 'Wilson', 'Moore',
	'Taylor', 'Anderson', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson',
	'Walker', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Carter',
	'Mitchell', 'Parker', 'Collins', 'Stewart', 'Morris', 'Cooper', 'Reed',
	'Bailey', 'Bell', 'Murphy', 'Rivera', 'Cook', 'Rogers', 'Morgan', 'Hughes',
	'Price', 'Bennett'
]
const RP_RU_FIRST_M = [
	'Ivan', 'Alexey', 'Dmitry', 'Sergey', 'Andrey', 'Maxim', 'Nikita', 'Artem',
	'Pavel', 'Mikhail', 'Egor', 'Kirill', 'Roman', 'Denis', 'Ilya', 'Oleg',
	'Timur', 'Gleb', 'Stepan', 'Yaroslav'
]
const RP_RU_FIRST_F = [
	'Anna', 'Maria', 'Olga', 'Elena', 'Daria', 'Polina', 'Sofia', 'Alina',
	'Ksenia', 'Vera', 'Irina', 'Natalia', 'Ekaterina', 'Viktoria', 'Anastasia'
]
/** Мужская форма; женская получается добавлением «a». */
const RP_RU_LAST = [
	'Sokolov', 'Petrov', 'Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Volkov',
	'Morozov', 'Lebedev', 'Kozlov', 'Novikov', 'Orlov', 'Belov', 'Zaitsev',
	'Pavlov', 'Medvedev', 'Fedorov', 'Egorov', 'Gromov', 'Sorokin', 'Belyaev',
	'Vinogradov', 'Bogdanov', 'Tikhonov'
]

// ---------- сборка ----------

const pick = <T>(items: readonly T[], rand: RandomUint32): T =>
	items[randomBelow(items.length, rand)]

/** Второе слово к первому, но не с тем же корнем. */
function pickOther(first: string, items: readonly string[], rand: RandomUint32): string {
	const options = items.filter(w => !sameRoot(first, w))
	return pick(options.length ? options : items, rand)
}

const capitalize = (word: string) =>
	word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word

/**
 * Своё имя или слово: первое слово, только буквы, до 12 символов, с большой
 * буквы. Для латинских ников кириллица транслитерируется.
 */
export function cleanName(raw: string | undefined, lang: NickLang): string {
	const first = (raw ?? '').trim().split(/\s+/)[0] ?? ''
	let letters = first.replace(/[^\p{L}]/gu, '')
	if (lang === 'en') {
		letters = transliterate(letters, 'url').replace(/[^A-Za-z]/g, '')
	}
	return capitalize([...letters].slice(0, 12).join(''))
}

function number(rand: RandomUint32): string {
	// Двузначные чаще: короткий хвост читается лучше трёхзначного.
	return randomBelow(4, rand) === 0
		? String(100 + randomBelow(900, rand))
		: String(10 + randomBelow(90, rand))
}

function separators(platform: NickPlatform, lang: NickLang): string[] {
	if (platform === 'discord') return ['', '_', '.']
	if (platform === 'any' && lang === 'ru') return ['', '_', ' ']
	return ['', '_']
}

/** Части ника (без разделителей) по одному из шаблонов стиля. */
function enParts(
	style: Exclude<NickStyle, 'rp'>,
	name: string,
	digits: boolean,
	rand: RandomUint32
): string[] {
	const d = EN[style]
	const tail = (parts: string[]) =>
		digits && randomBelow(2, rand) === 0 ? [...parts, number(rand)] : parts

	const pair = (words: readonly string[]) => {
		const first = pick(words, rand)
		return [first, pickOther(first, d.noun, rand)]
	}

	if (name) {
		switch (randomBelow(4, rand)) {
			case 0:
				return tail([name, pickOther(name, d.noun, rand)])
			case 1:
				return tail([pickOther(name, d.adj, rand), name])
			case 2:
				return tail([pick(d.prefix, rand), name])
			default:
				return digits ? [name, number(rand)] : [name, pickOther(name, d.noun, rand)]
		}
	}
	switch (randomBelow(5, rand)) {
		case 0:
		case 1:
		case 2:
			return tail(pair(d.adj))
		case 3:
			return tail(pair(d.prefix))
		default:
			return digits ? [pick(d.noun, rand), number(rand)] : pair(d.adj)
	}
}

function ruParts(
	style: Exclude<NickStyle, 'rp'>,
	name: string,
	digits: boolean,
	rand: RandomUint32
): string[] {
	const d = RU[style]
	const noun = pick(d.noun, rand)
	const adjectives = d.adj.filter(([a]) => !sameRoot(a, noun.w))
	const [mAdj, fAdj] = pick(adjectives.length ? adjectives : d.adj, rand)
	const adjective = noun.g === 'm' ? mAdj : fAdj
	const withDigits = (parts: string[]) =>
		digits && randomBelow(3, rand) === 0 ? [...parts, number(rand)] : parts

	if (name) {
		// Слово к имени берём в его роде: «Олег Охотница» читается как ошибка.
		const g: Gender = isFemaleName(cleanName(name, 'en')) ? 'f' : 'm'
		const ofGender = d.noun.filter(n => n.g === g)
		const own = pick(
			ofGender.filter(n => !sameRoot(n.w, name)).length
				? ofGender.filter(n => !sameRoot(n.w, name))
				: ofGender,
			rand
		)
		const [mA, fA] = pick(d.adj, rand)
		switch (randomBelow(3, rand)) {
			case 0:
				return withDigits([name, own.w])
			case 1:
				return withDigits([own.w, name])
			default:
				return withDigits([g === 'm' ? mA : fA, name])
		}
	}
	return withDigits([adjective, noun.w])
}

/**
 * Мужские имена и уменьшительные на «а»/«я» в латинице (я → ya или ia). Остальные имена на «a» считаются женскими, чтобы фамилия
 * встала в нужном роде: Masha_Sokolova, но Dima_Sokolov.
 */
const MALE_A_NAMES = new Set([
	'nikita', 'ilia', 'ilya', 'foma', 'kuzma', 'savva', 'danila', 'luka',
	'misha', 'sasha', 'pasha', 'dima', 'vania', 'vanya', 'petia', 'petya',
	'kolia', 'kolya', 'tolia', 'tolya', 'grisha', 'lesha', 'alesha', 'zhenia',
	'zhenya', 'slava', 'vova', 'iura', 'yura', 'tima', 'gosha', 'sema', 'seva',
	'iasha', 'yasha', 'stiopa', 'styopa', 'tolik', 'kostia', 'kostya', 'vitia',
	'vitya', 'serezha', 'seriozha', 'gena', 'liova', 'lyova', 'boria', 'borya',
	'fedia', 'fedya', 'mitia', 'mitya', 'roma', 'kesha'
])

export function isFemaleName(latinName: string): boolean {
	const lower = latinName.toLowerCase()
	return lower.endsWith('a') && !MALE_A_NAMES.has(lower)
}

/**
 * Фамилия из поля «своё имя», если вписаны два слова: «Маша Петрова» →
 * Masha_Petrova. Для обычных стилей второе слово не нужно.
 */
export function cleanSurname(raw: string | undefined): string {
	const second = (raw ?? '').trim().split(/\s+/)[1] ?? ''
	return cleanName(second, 'en')
}

function rpParts(
	lang: NickLang,
	name: string,
	surname: string,
	rand: RandomUint32
): string[] {
	if (lang === 'en') {
		return [name || pick(RP_EN_FIRST, rand), surname || pick(RP_EN_LAST, rand)]
	}
	const female = name ? isFemaleName(name) : randomBelow(2, rand) === 0
	const first =
		name || pick(female ? RP_RU_FIRST_F : RP_RU_FIRST_M, rand)
	if (surname) return [first, surname]
	const last = pick(RP_RU_LAST, rand)
	return [first, female ? `${last}a` : last]
}

/** Один ник; может не пройти правила платформы, это проверяется снаружи. */
export function buildNick(
	options: Omit<NickOptions, 'count'>,
	rand: RandomUint32 = cryptoUint32
): string {
	const lang = effectiveLang(options.lang, options.platform, options.style)
	// RP-ники всегда латиницей: Имя_Фамилия.
	const name = cleanName(options.name, options.style === 'rp' ? 'en' : lang)

	if (options.style === 'rp') {
		const nick = rpParts(lang, name, cleanSurname(options.name), rand).join('_')
		return options.platform === 'discord' ? nick.toLowerCase() : nick
	}

	const parts =
		lang === 'en'
			? enParts(options.style, name, options.digits, rand)
			: ruParts(options.style, name, options.digits, rand)
	// «СевернаяKira» читается хуже, чем «Северная_Kira»: смесь алфавитов
	// без разделителя не склеиваем.
	const mixed = lang === 'ru' && /[A-Za-z]/.test(name)
	const seps = separators(options.platform, lang).filter(s => !mixed || s !== '')
	const sep = pick(seps, rand)
	const nick = parts.join(sep)
	return options.platform === 'discord' ? nick.toLowerCase() : nick
}

/**
 * Набор уникальных ников под правила платформы. Попыток ограниченное
 * число: при очень длинном своём имени под Minecraft подходящих вариантов
 * может оказаться меньше, чем просили, и тогда вернётся сколько вышло.
 */
export function generateNicknames(
	options: NickOptions,
	rand: RandomUint32 = cryptoUint32
): string[] {
	const result: string[] = []
	const seen = new Set<string>()
	const attempts = options.count * 40
	for (let i = 0; i < attempts && result.length < options.count; i++) {
		const nick = buildNick(options, rand)
		const key = nick.toLowerCase()
		if (seen.has(key) || !fitsPlatform(nick, options.platform)) continue
		seen.add(key)
		result.push(nick)
	}
	return result
}
