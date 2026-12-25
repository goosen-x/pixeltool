import { Widget } from './index'
import {
	Baby,
	CalendarHeart,
	Flame,
	HeartPulse,
	Moon,
	PackageX,
	Weight
} from 'lucide-react'

export const healthWidgets: Widget[] = [
	{
		id: 'bmi-calculator',
		// Вордстат 17.08.2026: «имт калькулятор» 339282/мес — чистый
		// generator-intent («онлайн» 17437, «для женщин» 33486, «для мужчин»
		// 8851, «с возрастом» 5912). Крупнейшая по риску/отдаче находка сессии
		// среди бытовых калькуляторов: формула вес/рост² без внешних данных.
		searchVolume: 339282,
		icon: Weight,
		category: 'health',
		translationKey: 'bmiCalculator',
		path: 'bmi-calculator',
		gradient: 'from-rose-500 to-red-600',
		title: 'Калькулятор ИМТ',
		description:
			'Посчитайте индекс массы тела по росту и весу и узнайте категорию по стандарту ВОЗ.',
		useCase:
			'Узнать свой индекс массы тела и понять, в норме ли соотношение роста и веса',
		recommendedTools: [
			'heart-rate-zones',
			'date-difference-calculator',
			'timer-countdown',
			'world-aquatics-points-calculator'
		],
		difficulty: 'beginner',
		tags: ['bmi', 'imt', 'health', 'weight', 'height', 'body-mass-index'],
		metaTitle: 'Калькулятор ИМТ - индекс массы тела онлайн',
		updatedAt: '2026-08-17',
		metaDescription:
			'Калькулятор ИМТ онлайн: посчитайте индекс массы тела по росту и весу, узнайте категорию по стандарту ВОЗ: недостаток, норма, избыток или ожирение.'
	},
	{
		id: 'calorie-calculator',
		// Вордстат 19.08.2026: «калькулятор калорий» 69956/мес + «калькулятор
		// кбжу» 16515/мес — та же входная форма, что у bmi-calculator
		// (вес/рост/возраст/пол), плюс уровень активности. Формула
		// Миффлина-Сан Жеора — стандартная, задокументированная, без
		// внешних данных.
		searchVolume: 86471,
		icon: Flame,
		category: 'health',
		translationKey: 'calorieCalculator',
		path: 'calorie-calculator',
		gradient: 'from-orange-500 to-amber-600',
		title: 'Калькулятор калорий и КБЖУ',
		description:
			'Посчитайте суточную норму калорий и КБЖУ по весу, росту, возрасту и уровню активности по формуле Миффлина-Сан Жеора.',
		useCase:
			'Узнать суточную норму калорий и баланс белков, жиров и углеводов для похудения, поддержания веса или набора массы',
		recommendedTools: [
			'bmi-calculator',
			'date-difference-calculator',
			'percent-calculator',
			'grams-to-cups',
			'world-aquatics-points-calculator'
		],
		difficulty: 'beginner',
		tags: ['calories', 'kbju', 'nutrition', 'calculator', 'health', 'diet'],
		metaTitle: 'Калькулятор калорий и КБЖУ онлайн',
		updatedAt: '2026-08-19',
		metaDescription:
			'Калькулятор калорий и КБЖУ онлайн: посчитайте суточную норму калорий и баланс белков, жиров и углеводов по весу, росту, возрасту и уровню активности.'
	},
	{
		id: 'pregnancy-calculator',
		// Вордстат: кластер «беременность» — ПДР, дата родов, срок беременности и
		// декрет — 18–20 тыс./мес суммарно. Механика та же, что у
		// expiry-date-calculator (дата + срок → дата), только в обратную сторону.
		// Тема чувствительная: тул считает арифметику по дате и прямо говорит,
		// что не заменяет врача и УЗИ.
		searchVolume: 19000,
		icon: Baby,
		category: 'health',
		translationKey: 'pregnancyCalculator',
		path: 'pregnancy-calculator',
		gradient: 'from-pink-400 to-rose-600',
		title: 'Калькулятор беременности и ПДР',
		description: 'Дата родов, срок в неделях, триместр и дата выхода в декрет',
		useCase:
			'Узнать предполагаемую дату родов и текущий срок беременности в неделях, чтобы спланировать приёмы и декретный отпуск',
		recommendedTools: [
			'ovulation-calculator',
			'expiry-date-calculator',
			'date-difference-calculator'
		],
		difficulty: 'beginner',
		tags: ['беременность', 'пдр', 'срок', 'роды', 'декрет'],
		metaTitle: 'Калькулятор беременности: ПДР и срок по неделям',
		updatedAt: '2026-12-16',
		metaDescription:
			'Калькулятор беременности онлайн: предполагаемая дата родов по правилу Негеле, акушерский срок в неделях, триместр и дата декрета. По менструации с поправкой на цикл или по дате зачатия.'
	},
	{
		id: 'ovulation-calculator',
		addedAt: '2026-12-05',
		// Вордстат 05.12.2026: «калькулятор овуляции» 12510/мес (хвосты
		// «рассчитать» 4558, «онлайн» 3354, «для зачатия» 843), соседние
		// «рассчитать овуляцию» 17185 и «календарь овуляции» 14857 (из них
		// «рассчитать» 3947). Топ-5 выдачи: калькуляторы и приложения, интент
		// расчётный. Сырое «когда овуляция» 56361 информационное, его берёт
		// статья. Отдельно от pregnancy-calculator: там срок уже наступившей
		// беременности, здесь окно до зачатия.
		searchVolume: 12510,
		icon: CalendarHeart,
		category: 'health',
		translationKey: 'ovulationCalculator',
		path: 'ovulation-calculator',
		gradient: 'from-fuchsia-500 to-pink-600',
		title: 'Калькулятор овуляции',
		description:
			'Рассчитайте день овуляции и фертильные дни по первому дню месячных и длине цикла, с календарём на полгода вперёд.',
		useCase:
			'Узнать, в какие дни цикла шанс забеременеть выше всего, и когда начинать тесты на овуляцию',
		recommendedTools: [
			'pregnancy-calculator',
			'date-difference-calculator',
			'bmi-calculator'
		],
		difficulty: 'beginner',
		tags: ['ovulation', 'fertility', 'cycle', 'calendar', 'conception'],
		metaTitle: 'Калькулятор овуляции: рассчитать овуляцию и фертильные дни',
		updatedAt: '2026-12-05',
		metaDescription:
			'Рассчитать овуляцию онлайн по дате последних месячных и длине цикла: день овуляции, фертильные дни, начало тестов и календарь овуляции на полгода.'
	},
	{
		id: 'expiry-date-calculator',
		// Вордстат 19.08.2026: «калькулятор срока годности продукта»
		// 48537/мес, чистый generator-intent («продуктов» 2489, «онлайн»
		// 11253, «бесплатно» 1692). Обратная операция к
		// date-difference-calculator: там разница между двумя известными
		// датами, здесь — известная дата + срок → неизвестная дата.
		// Перенесено из 'utilities' в 'health' 20.08.2026 — срок годности
		// продуктов/лекарств смысловое ближе к здоровью, чем к утилитам.
		searchVolume: 48537,
		icon: PackageX,
		category: 'health',
		translationKey: 'expiryDateCalculator',
		path: 'expiry-date-calculator',
		gradient: 'from-yellow-500 to-lime-600',
		// H1 со словом «калькулятор»: в Вебмастере (неделя по 08.12.2026)
		// «калькулятор срока годности» дал 4807 показов и 3 клика на 8,6
		// месте, а «срок годности продуктов калькулятор» на 5,6 даёт CTR 6%.
		title: 'Калькулятор срока годности',
		description:
			'Посчитайте, до какого числа годен продукт или лекарство, по дате изготовления и сроку годности с упаковки, а заодно сколько дней до этой даты осталось.',
		useCase:
			'Узнать дату, когда истекает срок годности продукта или лекарства, по дате производства и сроку годности с упаковки',
		recommendedTools: [
			'date-difference-calculator',
			'timer-countdown',
			'percent-calculator'
		],
		difficulty: 'beginner',
		tags: ['expiry', 'shelf-life', 'date', 'calculator', 'food'],
		metaTitle:
			'Калькулятор срока годности онлайн — до какого числа годен продукт',
		updatedAt: '2026-12-25',
		metaDescription:
			'Калькулятор срока годности продуктов и лекарств: введите дату изготовления и срок годности с упаковки и узнайте, до какого числа годен товар и сколько дней осталось.'
	},
	{
		id: 'sleep-calculator',
		// Вордстат 21.11.2026: «калькулятор сна» 25224/мес (план конвейера).
		// Расчёт по циклам 90 минут плюс время на засыпание, всё в браузере.
		searchVolume: 25224,
		icon: Moon,
		category: 'health',
		translationKey: 'sleepCalculator',
		path: 'sleep-calculator',
		gradient: 'from-indigo-500 to-violet-600',
		title: 'Калькулятор сна',
		description:
			'Подскажет, во сколько лечь или поставить будильник, чтобы проснуться в конце цикла сна, а не посреди глубокого сна.',
		useCase:
			'Узнать, когда ложиться спать под нужное время подъёма или на сколько ставить будильник, если ложитесь сейчас',
		recommendedTools: [
			'calorie-calculator',
			'bmi-calculator',
			'heart-rate-zones',
			'timer-countdown'
		],
		difficulty: 'beginner',
		tags: ['sleep', 'son', 'sleep-cycle', 'alarm', 'bedtime', 'health'],
		metaTitle: 'Калькулятор сна по циклам: когда лечь и проснуться',
		updatedAt: '2026-11-24',
		metaDescription:
			'Калькулятор сна онлайн: во сколько лечь, чтобы встать в 7:00 бодрым, или на сколько ставить будильник, если ложитесь сейчас. Считает по циклам 90 минут с учётом времени на засыпание.'
	},
	{
		id: 'heart-rate-zones',
		addedAt: '2026-12-03',
		// Вордстат 03.12.2026: «норма пульса по возрасту» 15389/мес (хвосты
		// «таблица» 9314, «у женщин по возрасту» 7938, «у мужчин» 2771),
		// «пульсовые зоны» 4269 (тренировки, бег, расчёт). Сырое «норма
		// пульса» 194652 не берём в счёт: там «после еды», «давление» и т.п.
		// Нормы покоя по таблице PALS (AHA), зоны по Карвонену, всё в браузере.
		searchVolume: 15389,
		icon: HeartPulse,
		category: 'health',
		translationKey: 'heartRateZones',
		path: 'heart-rate-zones',
		gradient: 'from-rose-500 to-pink-600',
		title: 'Норма пульса по возрасту и пульсовые зоны',
		description:
			'Узнайте норму пульса в покое для своего возраста, сверьте с ней свой замер и получите пять пульсовых зон для тренировок по формуле Карвонена.',
		useCase:
			'Понять, нормальный ли у вас пульс в покое, и узнать, в каком диапазоне держать пульс на пробежке или кардиотренировке',
		recommendedTools: [
			'sleep-calculator',
			'bmi-calculator',
			'calorie-calculator',
			'timer-countdown'
		],
		difficulty: 'beginner',
		tags: [
			'heart-rate',
			'pulse',
			'karvonen',
			'training-zones',
			'running',
			'health'
		],
		metaTitle: 'Норма пульса по возрасту: таблица и пульсовые зоны',
		updatedAt: '2026-12-03',
		metaDescription:
			'Норма пульса по возрасту: таблица для детей и взрослых и проверка своего замера. Пять пульсовых зон для бега и кардио по формуле Карвонена.'
	}
]
