import { Widget } from './index'
import {
	AtSign,
	Binary,
	Coins,
	Dices,
	Gift,
	List,
	PieChart,
	Shuffle,
	Users
} from 'lucide-react'

export const generatorWidgets: Widget[] = [
	{
		id: 'team-randomizer',
		searchVolume: 2881,
		icon: Users,
		category: 'generators',
		translationKey: 'teamRandomizer',
		path: 'team-randomizer',
		gradient: 'from-indigo-500 to-purple-600',
		recommendedTools: [
			'password-generator',
			'qr-generator',
			'utm-builder',
			'draw-lots'
		],
		difficulty: 'beginner',
		tags: ['team', 'random', 'groups', 'picker', 'fair'],
		title: 'Рандомайзер команд',
		description:
			'Разделите список участников на случайные команды за один клик: для игры, тренировки или рабочей встречи',
		useCase:
			'Поделить людей на равные по численности команды для игры или конкурса',
		metaTitle: 'Рандомайзер команд: честное распределение по группам',
		metaDescription:
			'Рандомайзер команд онлайн: вставьте список участников, и он случайно разделит их на команды равного размера за один клик.',
		updatedAt: '2026-08-16'
	},
	{
		id: 'draw-lots',
		searchVolume: 6515,
		icon: Shuffle,
		category: 'generators',
		translationKey: 'drawLots',
		path: 'draw-lots',
		gradient: 'from-purple-500 to-pink-600',
		recommendedTools: [
			'team-randomizer',
			'random-number-generator',
			'password-generator'
		],
		difficulty: 'beginner',
		tags: ['random', 'draw', 'lots', 'picker', 'selection', 'straws'],
		title: 'Жеребьёвка',
		description:
			'Жеребьёвка онлайн: впишите имена или варианты и откройте случайную карточку',
		useCase: 'Случайно выбрать имя или вариант из списка',
		metaTitle: 'Жребий онлайн - честная жеребьёвка списка имён',
		metaDescription:
			'Онлайн-жеребьёвка: впишите имена или варианты и тяните жребий из закрытых карточек в случайном порядке. Заменяет спички, монетку и бумажки.',
		updatedAt: '2026-08-07'
	},
	{
		id: 'secret-santa',
		// Вордстат 12.11.2026 (ноябрь, до сезонного пика): «тайный санта» 16097,
		// но заметная часть это фильм («фильм», «2022», «смотреть») и Hyundai
		// Santa Fe. Организаторский интент: «онлайн» 986, «игра» 936, «как
		// играть» 601, «правила» 478, «жеребьевка» 449, «сайт» 446, «онлайн
		// бесплатно» 267, «онлайн жеребьевка» 262. «Что подарить на тайного
		// санту» 709 закрыт таблицей в SecretSantaSeo. В топе выдачи
		// santa-secret.ru, mysanta.ru, osanta.ru, все с регистрацией.
		searchVolume: 4500,
		icon: Gift,
		category: 'generators',
		translationKey: 'secretSanta',
		path: 'secret-santa',
		gradient: 'from-red-500 to-red-700',
		recommendedTools: ['draw-lots', 'team-randomizer', 'fortune-wheel'],
		difficulty: 'beginner',
		tags: ['secret-santa', 'gift', 'exchange', 'draw', 'random', 'christmas'],
		title: 'Тайный Санта',
		description:
			'Проведите жеребьёвку Тайного Санты онлайн и разошлите каждому личную ссылку с его подопечным.',
		useCase:
			'Распределить, кто кому дарит подарок, в компании, семье или офисе без регистрации участников',
		metaTitle: 'Тайный Санта онлайн - жеребьёвка без регистрации',
		metaDescription:
			'Впишите участников, бюджет и дату, исключите пары. Каждый получит личную ссылку и увидит только своего подопечного. Без регистрации.',
		updatedAt: '2026-12-09'
	},
	{
		id: 'random-number-generator',
		searchVolume: 507142,
		icon: Binary,
		category: 'generators',
		translationKey: 'randomNumberGenerator',
		path: 'random-number-generator',
		gradient: 'from-cyan-500 to-blue-600',
		recommendedTools: [
			'password-generator',
			'team-randomizer',
			'fancy-text-generator'
		],
		difficulty: 'beginner',
		tags: ['random', 'number', 'generator', 'crypto', 'secure'],
		title: 'Генератор случайных чисел',
		metaTitle: 'Генератор случайных чисел для розыгрыша и жеребьёвки',
		updatedAt: '2026-07-30',
		description:
			'Криптостойкие случайные числа без повторов для игр и розыгрышей',
		useCase:
			'Бесплатный генератор случайных чисел для игр, выборки, розыгрышей и безопасности',
		metaDescription:
			'Криптостойкий генератор случайных чисел. Задайте диапазон и получите числа, при желании без повторов.'
	},
	{
		id: 'random-list-generator',
		searchVolume: 467,
		icon: List,
		category: 'generators',
		translationKey: 'randomListGenerator',
		path: 'random-list-generator',
		gradient: 'from-violet-500 to-purple-600',
		title: 'Перемешать список',
		description:
			'Вставьте список, по строке на элемент или через запятую, и получите его в случайном порядке',
		useCase:
			'Перемешивание списка участников, вопросов или пунктов в случайном порядке',
		recommendedTools: [
			'draw-lots',
			'random-number-generator',
			'team-randomizer',
			'random-movie-generator'
		],
		difficulty: 'beginner',
		tags: ['random', 'list', 'shuffle', 'sort', 'generator', 'cryptographic'],
		metaTitle: 'Перемешать список онлайн - рандомный порядок элементов',
		metaDescription:
			'Перемешайте имена, вопросы или задачи в случайном порядке. Список по строкам или через запятую, нумерация результата, до 10 000 элементов.',
		updatedAt: '2026-11-28'
	},
	{
		id: 'coin-flip',
		// Wordstat 04.09.2026: «орёл или решка» 12982 (минус «...фильм 1978/1980»
		// ~1600). Головной термин с «или» (выбор), с «и» это телешоу. Спрос
		// сидит в глаголе + «монетку онлайн»: бросить 2838, подбросить 2495,
		// кинуть 2334, подкинуть 1388, плюс «орёл или решка онлайн» 2400.
		// «монетка онлайн» 23083 не берём: засорено сетью «Монетка» и магазинами
		// нумизматов. Было 2366, занижено втрое.
		searchVolume: 12982,
		icon: Coins,
		category: 'generators',
		translationKey: 'coinFlip',
		path: 'coin-flip',
		gradient: 'from-amber-500 to-yellow-600',
		title: 'Орёл или решка',
		description:
			'Подбросьте монетку онлайн и получите орёл или решка с честной вероятностью 50 на 50. Для спора, жеребьёвки или быстрого выбора.',
		recommendedTools: [
			'draw-lots',
			'random-number-generator',
			'random-list-generator',
			'magic-ball'
		],
		difficulty: 'beginner',
		tags: ['coin', 'flip', 'toss', 'random', 'decision', 'heads', 'tails'],
		useCase:
			'Решить спор или сделать выбор, когда настоящей монетки нет под рукой.',
		metaTitle: 'Орёл или решка онлайн - подбросить монетку',
		metaDescription:
			'Подбросьте монетку онлайн: орёл или решка с честной вероятностью 50 на 50. История бросков и статистика сторон сохраняются в браузере.',
		updatedAt: '2026-12-02'
	},
	{
		id: 'dice-roller',
		searchVolume: 7171,
		icon: Dices,
		category: 'generators',
		translationKey: 'diceRoller',
		path: 'dice-roller',
		gradient: 'from-red-500 to-pink-600',
		// Wordstat: «бросить кубик онлайн» 7171 — головной термин говорит
		// «кубик» (единственное число, обиходное слово), а не «кости»
		// (жаргон настольных игр, множественное число). Title поправлен под
		// язык запроса — см. память mock-data-generator-capability-trap про
		// такой же класс несовпадений.
		title: 'Бросить кубик онлайн',
		description:
			'Бросьте от одного до шести игральных кубиков: сумма очков, последние броски и статистика по граням',
		recommendedTools: [
			'coin-flip',
			'draw-lots',
			'random-number-generator',
			'dice-art'
		],
		difficulty: 'beginner',
		tags: ['dice', 'random', 'game', '3d', 'probability', 'roll'],
		useCase: 'Кубик для настольной игры, если свой потерялся или их не хватает',
		metaTitle: 'Бросить кубик онлайн - виртуальные игральные кости',
		metaDescription:
			'Бросьте игральный кубик онлайн: один или до шести сразу. Сумма очков, история последних бросков и честный генератор случайных чисел.',
		updatedAt: '2026-12-02'
	},
	{
		id: 'fortune-wheel',
		// Вордстат 23.08.2026: «колесо фортуны онлайн» 18875/мес чистых —
		// сырой головной терм (583909) зашумлён тёзкой, телепередачей «Поле
		// чудес»/«Колесо фортуны». Интент подтверждён WebSearch — топ-6
		// сплошь конструкторы колеса с своими вариантами (piliapp, randpad,
		// madtest), не телешоу. Крупнее любого другого тула категории, кроме
		// password-generator.
		searchVolume: 18875,
		icon: PieChart,
		category: 'generators',
		translationKey: 'fortuneWheel',
		path: 'fortune-wheel',
		gradient: 'from-pink-500 to-orange-500',
		recommendedTools: [
			'draw-lots',
			'team-randomizer',
			'random-number-generator',
			'magic-ball',
			'random-movie-generator'
		],
		difficulty: 'beginner',
		tags: ['wheel', 'fortune', 'колесо', 'рулетка', 'random', 'spin'],
		title: 'Колесо фортуны',
		description:
			'Впишите свои варианты и крутите колесо. Выбор честно случайный, с анимацией вращения.',
		useCase:
			'Выбрать случайный вариант из своего списка с анимацией вращения: для розыгрыша, спорного решения или игры',
		metaTitle: 'Колесо фортуны онлайн - своё колесо со своими вариантами',
		metaDescription:
			'Колесо фортуны онлайн бесплатно: впишите свои варианты, крутите колесо и получайте честный случайный результат с анимацией. Без регистрации.',
		updatedAt: '2026-08-23'
	},
	{
		id: 'nickname-generator',
		addedAt: '2026-12-01',
		// Вордстат 01.12.2026: «генератор ников» 27340 (план называл 35559),
		// хвосты «на английском» 1866, «рп ника» 1052, «красивых ников» 930,
		// «рандомайзер ников» 3267. Спрос крупнее в задаче, а не в слове
		// «генератор»: «придумать ник» 48026, «ник для игры» 34387, «ник на
		// английском» 52585, «ник для тг» 18210. Подкластер «красивые ники
		// шрифтом» 945 и «пустой ник для тг» 1147 закрыты fancy-text-generator
		// и invisible-character, сюда не тянем. Топ-5 WebSearch: toolfox,
		// handlegrab, somake, alucare, генераторы слов, а не справочники.
		searchVolume: 27340,
		icon: AtSign,
		category: 'generators',
		translationKey: 'nicknameGenerator',
		path: 'nickname-generator',
		gradient: 'from-violet-500 to-indigo-600',
		recommendedTools: [
			'fancy-text-generator',
			'invisible-character',
			'password-generator'
		],
		difficulty: 'beginner',
		tags: [
			'nickname',
			'username',
			'gamertag',
			'random',
			'telegram',
			'discord',
			'minecraft'
		],
		title: 'Генератор ников',
		description:
			'Придумайте ник для игры или соцсети: крутой, милый, смешной или РП, на русском или английском, по своему имени.',
		useCase:
			'Подобрать ник для новой игры, Telegram, Discord или RP-сервера, когда свои идеи закончились',
		metaTitle: 'Генератор ников - придумать ник на русском и английском',
		metaDescription:
			'Ники для игр, Telegram и Discord: крутые, милые, смешные и РП. По своему имени, на русском или английском, сразу под правила платформы.',
		updatedAt: '2026-12-18'
	}
]
