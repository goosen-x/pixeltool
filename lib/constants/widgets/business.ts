import { Widget } from './index'
import {
	CalendarClock,
	Coins,
	Droplets,
	ListChecks,
	MousePointerClick,
	Percent,
	PieChart,
	Scale,
	Tag,
	Target,
	Timer,
	TrendingUp,
	Users,
	UsersRound
} from 'lucide-react'

/**
 * Бизнес-калькуляторы: юнит-экономика, маркетинговые метрики и управление
 * командой. Часть с category: 'finance' встаёт в существующую «Финансы»,
 * остальные — в новую «Маркетинг».
 */
export const businessWidgets: Widget[] = [
	// --- Финансы ---
	{
		id: 'roi-calculator',
		icon: TrendingUp,
		iconName: 'TrendingUp',
		category: 'finance',
		translationKey: 'roiCalculator',
		path: 'roi-calculator',
		gradient: 'from-emerald-500 to-green-600',
		title: 'Калькулятор ROI',
		metaTitle: 'Калькулятор ROI онлайн - рентабельность инвестиций',
		description:
			'Посчитайте рентабельность вложений: ROI в процентах, чистую прибыль и окупаемость по сумме вложений и возврату.',
		useCase:
			'Оценить, окупился ли проект, рекламная кампания или закупка, и сравнить несколько вариантов вложений между собой',
		recommendedTools: [
			'roas-calculator',
			'cac-ltv-calculator',
			'percent-calculator',
			'compound-interest-calculator',
			'liquidity-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['roi', 'рентабельность', 'инвестиции', 'окупаемость', 'прибыль'],
		metaDescription:
			'Калькулятор ROI: введите сумму вложений и возврат, получите рентабельность инвестиций в процентах, чистую прибыль и, при указании срока, годовой ROI.'
	},
	{
		id: 'breakeven-calculator',
		icon: Scale,
		iconName: 'Scale',
		category: 'finance',
		translationKey: 'breakevenCalculator',
		path: 'breakeven-calculator',
		gradient: 'from-blue-500 to-indigo-600',
		title: 'Калькулятор точки безубыточности',
		metaTitle: 'Точка безубыточности: калькулятор онлайн',
		description:
			'Посчитайте точку безубыточности в штуках и в деньгах по постоянным затратам, цене и переменным затратам на единицу.',
		useCase:
			'Понять, сколько нужно продавать, чтобы выйти в ноль, и с какого объёма бизнес или продукт начинает приносить прибыль',
		recommendedTools: [
			'pricing-calculator',
			'roi-calculator',
			'percent-calculator',
			'liquidity-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['точка безубыточности', 'break-even', 'постоянные затраты', 'маржа'],
		metaDescription:
			'Укажите постоянные расходы, цену и затраты на единицу. Узнайте, сколько нужно продать в штуках и на какую сумму, чтобы выйти в ноль.'
	},
	{
		id: 'pricing-calculator',
		icon: Tag,
		iconName: 'Tag',
		category: 'finance',
		translationKey: 'pricingCalculator',
		path: 'pricing-calculator',
		gradient: 'from-violet-500 to-purple-600',
		title: 'Калькулятор наценки и маржи',
		metaTitle: 'Калькулятор наценки и маржи - цена по себестоимости',
		description:
			'Посчитайте цену по себестоимости и наценке, переведите наценку в маржу и обратно, узнайте прибыль с единицы.',
		useCase:
			'Назначить цену на товар или услугу от себестоимости и не путать наценку с маржой при расчёте прибыли',
		recommendedTools: [
			'breakeven-calculator',
			'roi-calculator',
			'percent-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['наценка', 'маржа', 'ценообразование', 'себестоимость', 'прибыль'],
		metaDescription:
			'Рассчитайте цену и прибыль с единицы товара по себестоимости. Переведите наценку в маржу и обратно и проверьте, почему при наценке 50% маржа равна 33,33%.'
	},
	{
		id: 'liquidity-calculator',
		icon: Droplets,
		iconName: 'Droplets',
		category: 'finance',
		translationKey: 'liquidityCalculator',
		path: 'liquidity-calculator',
		gradient: 'from-cyan-500 to-blue-600',
		title: 'Калькулятор коэффициентов ликвидности',
		metaTitle: 'Коэффициенты ликвидности: калькулятор онлайн',
		description:
			'Посчитайте коэффициенты текущей, быстрой и абсолютной ликвидности по строкам баланса и сверьтесь с нормативами.',
		useCase:
			'Оценить, хватит ли компании оборотных средств рассчитаться по краткосрочным долгам, перед выдачей отсрочки или займа',
		recommendedTools: [
			'roi-calculator',
			'breakeven-calculator',
			'percent-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-28',
		tags: [
			'ликвидность',
			'текущая ликвидность',
			'quick ratio',
			'баланс',
			'финанализ'
		],
		metaDescription:
			'Введите данные из баланса компании. Рассчитайте коэффициенты текущей, быстрой и абсолютной ликвидности и сравните их с ориентирами.'
	},

	// --- Маркетинг ---
	{
		id: 'ctr-calculator',
		icon: MousePointerClick,
		iconName: 'MousePointerClick',
		category: 'marketing',
		translationKey: 'ctrCalculator',
		path: 'ctr-calculator',
		popularity: 270,
		gradient: 'from-orange-500 to-amber-600',
		title: 'Калькулятор CTR',
		metaTitle: 'Калькулятор CTR онлайн - кликабельность объявления',
		description: 'CTR по кликам и показам, обратный расчёт кликов, CPC и CPM',
		useCase:
			'Оценить кликабельность объявления, письма или ссылки и сравнить креативы между собой',
		recommendedTools: [
			'conversion-rate-calculator',
			'cpa-calculator',
			'roas-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['ctr', 'кликабельность', 'клики', 'показы', 'реклама'],
		metaDescription:
			'Калькулятор CTR: делит клики на показы и даёт кликабельность в процентах. Обратный режим считает, сколько кликов принесут показы при нужном CTR.'
	},
	{
		id: 'conversion-rate-calculator',
		icon: Percent,
		iconName: 'Percent',
		category: 'marketing',
		translationKey: 'conversionRateCalculator',
		path: 'conversion-rate-calculator',
		popularity: 330,
		gradient: 'from-green-500 to-emerald-600',
		title: 'Калькулятор конверсии',
		metaTitle: 'Калькулятор конверсии сайта онлайн - CR в процентах',
		description:
			'Посчитайте конверсию по визитам и целевым действиям, прикиньте, сколько заявок даст трафик, или сколько визитов нужно под план.',
		useCase:
			'Оценить конверсию сайта, лендинга или воронки и прикинуть, сколько трафика нужно под план по заявкам',
		recommendedTools: [
			'ctr-calculator',
			'cpa-calculator',
			'cac-ltv-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-30',
		tags: ['конверсия', 'cr', 'conversion rate', 'воронка', 'лендинг'],
		metaDescription:
			'Узнайте конверсию сайта в процентах по числу визитов и заявок. Рассчитайте, сколько заявок даст трафик или сколько визитов нужно для плана.'
	},
	{
		id: 'roas-calculator',
		icon: Target,
		iconName: 'Target',
		category: 'marketing',
		translationKey: 'roasCalculator',
		path: 'roas-calculator',
		gradient: 'from-rose-500 to-red-600',
		title: 'Калькулятор ROAS',
		metaTitle: 'Калькулятор ROAS онлайн - окупаемость рекламы',
		description:
			'Посчитайте ROAS, то есть отношение выручки к расходам на рекламу, в процентах и в виде коэффициента. Заодно калькулятор покажет ДРР.',
		useCase:
			'Быстро оценить окупаемость рекламной кампании или связки и отсеять убыточные каналы',
		recommendedTools: ['drr-calculator', 'roi-calculator', 'cpa-calculator'],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['roas', 'окупаемость рекламы', 'выручка', 'рекламный бюджет', 'ppc'],
		metaDescription:
			'Калькулятор ROAS: делит выручку от рекламы на рекламные расходы и даёт окупаемость в процентах и коэффициентом. Сразу показывает и обратную метрику, ДРР.'
	},
	{
		id: 'drr-calculator',
		icon: PieChart,
		iconName: 'PieChart',
		category: 'marketing',
		translationKey: 'drrCalculator',
		path: 'drr-calculator',
		popularity: 480,
		gradient: 'from-fuchsia-500 to-pink-600',
		title: 'Калькулятор ДРР',
		metaTitle: 'Калькулятор ДРР онлайн - доля рекламных расходов',
		description:
			'Посчитайте ДРР, долю рекламных расходов в выручке, в процентах, а заодно обратный показатель ROAS.',
		useCase:
			'Контролировать, какую часть выручки съедает реклама, и держать её в рамках плана по каналу или товару',
		recommendedTools: ['roas-calculator', 'cpa-calculator', 'roi-calculator'],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['дрр', 'доля рекламных расходов', 'drr', 'маркетплейс', 'выручка'],
		metaDescription:
			'Калькулятор ДРР: делит рекламные расходы на выручку и даёт долю рекламных расходов в процентах. Показывает и обратную метрику, ROAS.'
	},
	{
		id: 'cpa-calculator',
		icon: Coins,
		iconName: 'Coins',
		category: 'marketing',
		translationKey: 'cpaCalculator',
		path: 'cpa-calculator',
		popularity: 590,
		gradient: 'from-amber-500 to-yellow-600',
		title: 'Калькулятор CPA, CPL, CPC и CPM',
		metaTitle: 'Калькулятор CPA, CPC, CPL, CPM - цена целевого действия',
		description:
			'Посчитайте стоимость клика, лида, целевого действия или тысячи показов по бюджету и количеству. Четыре метрики в одном калькуляторе.',
		useCase:
			'Сравнить каналы и связки по цене результата, а не по размеру бюджета, и найти самый дешёвый источник заявок',
		recommendedTools: [
			'ctr-calculator',
			'conversion-rate-calculator',
			'roas-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: ['cpa', 'cpc', 'cpl', 'cpm', 'стоимость лида'],
		metaDescription:
			'Укажите расходы на рекламу и число кликов, заявок, действий или показов. Рассчитайте CPC, CPL, CPA или CPM для сравнения рекламных каналов.'
	},
	{
		id: 'cac-ltv-calculator',
		icon: Users,
		iconName: 'Users',
		category: 'marketing',
		translationKey: 'cacLtvCalculator',
		path: 'cac-ltv-calculator',
		popularity: 240,
		gradient: 'from-indigo-500 to-blue-600',
		title: 'Калькулятор CAC и LTV',
		metaTitle: 'Калькулятор CAC и LTV онлайн - юнит-экономика',
		description:
			'Посчитайте стоимость привлечения клиента и его пожизненную ценность, а также отношение LTV к CAC и срок окупаемости.',
		useCase:
			'Проверить, окупается ли привлечение клиента, и понять, можно ли масштабировать платный трафик без убытка',
		recommendedTools: [
			'roi-calculator',
			'roas-calculator',
			'conversion-rate-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-28',
		tags: [
			'cac',
			'ltv',
			'юнит-экономика',
			'unit economics',
			'окупаемость клиента'
		],
		metaDescription:
			'Рассчитайте стоимость привлечения клиента и его ценность за всё время покупок. Сравните CAC и LTV с учётом среднего чека, числа покупок и маржи.'
	},

	// --- Маркетинг: управление командой ---
	{
		id: 'meeting-cost-calculator',
		icon: CalendarClock,
		iconName: 'CalendarClock',
		category: 'marketing',
		translationKey: 'meetingCostCalculator',
		path: 'meeting-cost-calculator',
		popularity: 170,
		gradient: 'from-slate-500 to-gray-600',
		title: 'Калькулятор стоимости встречи',
		metaTitle: 'Калькулятор стоимости совещания - цена встречи в деньгах',
		description:
			'Посчитайте, во сколько компании обходится совещание: по числу участников, их ставке и длительности, плюс цена за год для регулярных встреч.',
		useCase:
			'Показать команде реальную цену получасового статуса на десять человек и сократить лишние созвоны',
		recommendedTools: [
			'team-capacity-calculator',
			'cycle-time-calculator',
			'rice-calculator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-28',
		tags: [
			'стоимость встречи',
			'совещание',
			'митинг',
			'рабочее время',
			'продуктивность'
		],
		metaDescription:
			'Калькулятор стоимости встречи: перемножает число участников, их среднюю часовую ставку и длительность. Для регулярных совещаний показывает годовую сумму.'
	},
	{
		id: 'team-capacity-calculator',
		icon: UsersRound,
		iconName: 'UsersRound',
		category: 'marketing',
		translationKey: 'teamCapacityCalculator',
		path: 'team-capacity-calculator',
		popularity: 50,
		gradient: 'from-teal-500 to-cyan-600',
		title: 'Калькулятор ёмкости команды',
		metaTitle: 'Калькулятор ёмкости команды на спринт',
		description:
			'Посчитайте, сколько рабочих часов на самом деле есть у команды на спринт, если вычесть встречи, отпуска и буфер на непредвиденное.',
		useCase:
			'Планировать спринт или проект от часов, которые реально есть у команды, а не от числа человеко-дней на бумаге',
		recommendedTools: [
			'cycle-time-calculator',
			'rice-calculator',
			'meeting-cost-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-28',
		tags: [
			'ёмкость команды',
			'capacity planning',
			'спринт',
			'планирование',
			'agile'
		],
		metaDescription:
			'Введите размер команды и длину спринта. Узнайте, сколько часов останется на задачи после встреч, отпусков и резерва на непредвиденные дела.'
	},
	{
		id: 'cycle-time-calculator',
		icon: Timer,
		iconName: 'Timer',
		category: 'marketing',
		translationKey: 'cycleTimeCalculator',
		path: 'cycle-time-calculator',
		popularity: 290,
		gradient: 'from-lime-500 to-green-600',
		title: 'Калькулятор cycle time и пропускной способности',
		metaTitle: 'Калькулятор cycle time и throughput команды',
		description:
			'Посчитайте среднее время выполнения задачи, пропускную способность и незавершённую работу по закону Литтла. Задайте два значения из трёх.',
		useCase:
			'Оценить, за сколько в среднем проходит задача и сколько задач команда закрывает в неделю, чтобы прогнозировать сроки',
		recommendedTools: [
			'team-capacity-calculator',
			'rice-calculator',
			'meeting-cost-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-28',
		tags: ['cycle time', 'throughput', 'закон литтла', 'kanban', 'lead time'],
		metaDescription:
			'Укажите два показателя из трёх. По закону Литтла калькулятор найдёт срок выполнения задачи, число задач в работе или пропускную способность.'
	},
	{
		id: 'rice-calculator',
		icon: ListChecks,
		iconName: 'ListChecks',
		category: 'marketing',
		translationKey: 'riceCalculator',
		path: 'rice-calculator',
		popularity: 140,
		gradient: 'from-purple-500 to-violet-600',
		title: 'Калькулятор RICE и ICE',
		metaTitle: 'Калькулятор RICE и ICE - приоритизация задач',
		description:
			'Посчитайте RICE- и ICE-балл для задачи или гипотезы: охват, влияние, уверенность и трудозатраты сводятся в одно число.',
		useCase:
			'Сравнить фичи и гипотезы по приоритету единым баллом, а не спорить о каждом пункте бэклога по отдельности',
		recommendedTools: [
			'cycle-time-calculator',
			'team-capacity-calculator',
			'meeting-cost-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-28',
		tags: ['rice', 'ice', 'приоритизация', 'бэклог', 'продукт'],
		metaDescription:
			'Сравните приоритеты задач по RICE и ICE. Введите оценки влияния и уверенности, для RICE добавьте охват и трудозатраты, для ICE укажите простоту.'
	}
]
