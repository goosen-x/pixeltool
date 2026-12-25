import { Widget } from './index'
import {
	ArrowLeftRight,
	Box,
	Circle,
	Grid3X3,
	Hash,
	Layers,
	Minimize2,
	Palette,
	Ruler,
	Sparkles,
	Spline,
	Square
} from 'lucide-react'

export const cssWidgets: Widget[] = [
	{
		id: 'css-clamp-calculator',
		searchVolume: 173,
		icon: Ruler,
		iconName: 'Ruler',
		category: 'development',
		subcategory: 'css',
		translationKey: 'clampCalculator',
		path: 'css-clamp-calculator',
		gradient: 'from-amber-500 to-orange-500',
		title: 'CSS clamp(): адаптивный шрифт без медиазапросов',
		metaTitle: 'CSS clamp() - калькулятор адаптивного шрифта',
		description:
			'Задайте минимальный и максимальный размер, калькулятор соберёт clamp(). Шрифт будет плавно тянуться за шириной экрана.',
		useCase:
			'Адаптивная типографика и отступы, плавно масштабируемые между размерами экрана',
		recommendedTools: [
			'px-rem-converter',
			'grid-generator',
			'flexbox-generator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-01',
		tags: ['css', 'clamp', 'адаптивный шрифт', 'fluid', 'typography'],
		metaDescription:
			'Соберите clamp() для адаптивного шрифта: укажите размеры на мобильном и десктопе, получите готовую строку CSS. Текст будет плавно расти вместе с экраном.'
	},
	{
		id: 'flexbox-generator',
		searchVolume: 1758,
		icon: Box,
		category: 'development',
		subcategory: 'css',
		translationKey: 'flexboxGenerator',
		path: 'flexbox-generator',
		gradient: 'from-blue-500 to-indigo-500',
		title: 'CSS Flexbox генератор',
		metaTitle: 'CSS Flexbox генератор: justify-content и align-items',
		// Карточка тула (ToolCard) обрезает description через line-clamp-2 — с
		// прежней формулировкой обрыв приходился прямо на середину
		// перечисления через запятую («настройте направление,...»), выглядело
		// как сломанный текст. Одна связная фраза после двоеточия — как у
		// grid-generator — обрывается по границе клаузы, а не списка.
		description:
			'Визуальный генератор CSS Flexbox: расположите и выровняйте элементы, скопируйте готовый код CSS или Tailwind.',
		useCase:
			'Собрать адаптивную раскладку на Flexbox и заодно разобраться, как работают его свойства',
		recommendedTools: [
			'grid-generator',
			'css-clamp-calculator',
			'css-specificity'
		],
		difficulty: 'beginner',
		updatedAt: '2026-08-16',
		tags: ['css', 'flexbox', 'layout', 'responsive', 'alignment'],
		metaDescription:
			'Расположите элементы в ряд или столбец, выровняйте их и настройте отступы, и генератор Flexbox сразу покажет готовый CSS и Tailwind. Бесплатно, в браузере.'
	},
	{
		id: 'grid-generator',
		searchVolume: 1699,
		icon: Grid3X3,
		category: 'development',
		subcategory: 'css',
		translationKey: 'gridGenerator',
		path: 'grid-generator',
		gradient: 'from-green-500 to-emerald-500',
		title: 'CSS Grid генератор',
		metaTitle: 'CSS Grid генератор: grid-template-columns и gap онлайн',
		description:
			'Визуальный генератор CSS Grid: постройте адаптивную сетку без кода и скопируйте результат в CSS или Tailwind.',
		useCase:
			'Собрать адаптивную сетку на CSS Grid и разобраться, как устроены grid-макеты',
		recommendedTools: [
			'flexbox-generator',
			'css-clamp-calculator',
			'css-specificity'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-11-29',
		tags: ['css', 'grid', 'layout', 'responsive', 'css-grid'],
		metaDescription:
			'Соберите сетку из нужных колонок и строк, задайте отступы и выравнивание, а генератор сразу покажет готовый CSS и Tailwind. Бесплатно, прямо в браузере.'
	},
	{
		id: 'css-specificity',
		searchVolume: 75,
		icon: Hash,
		category: 'development',
		subcategory: 'css',
		translationKey: 'cssSpecificity',
		path: 'css-specificity-calculator',
		gradient: 'from-indigo-500 to-blue-600',
		title: 'Специфичность CSS: калькулятор веса селектора',
		metaTitle: 'Специфичность CSS - калькулятор веса селекторов',
		description:
			'Вставьте селекторы или CSS и сравните их вес. Калькулятор покажет специфичность A-B-C и вклад каждой части селектора.',
		useCase: 'Разбор конфликтов стилей: расчёт и сравнение веса CSS-селекторов',
		recommendedTools: ['css-minifier', 'grid-generator', 'flexbox-generator'],
		difficulty: 'advanced',
		updatedAt: '2026-12-17',
		tags: ['css', 'специфичность', 'селекторы', 'каскад', 'specificity'],
		metaDescription:
			'Посчитайте специфичность CSS-селектора и поймите, почему один стиль перебивает другой. Разбор каскада, !important и типичных конфликтов.'
	},
	{
		id: 'bezier-curve',
		searchVolume: 115,
		icon: Spline,
		category: 'development',
		subcategory: 'css',
		translationKey: 'bezierCurve',
		path: 'css-bezier-curve-generator',
		gradient: 'from-purple-500 to-indigo-500',
		title: 'Cubic-bezier: кривая плавности для CSS',
		metaTitle: 'cubic-bezier - генератор easing для transition и animation',
		description:
			'Потяните за контрольные точки и получите свою cubic-bezier() для transition-timing-function или animation-timing-function.',
		useCase:
			'Подбор кривой easing для CSS-переходов и анимаций: ease, ease-in-out и свои cubic-bezier',
		recommendedTools: [
			'css-keyframes',
			'css-box-shadow',
			'css-clamp-calculator'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-07-13',
		tags: ['css', 'cubic-bezier', 'easing', 'ease', 'transition', 'animation'],
		metaDescription:
			'Соберите свою кривую cubic-bezier мышью и сразу увидьте движение. Готовое значение для transition-timing-function и animation-timing-function копируется одной кнопкой.'
	},
	{
		id: 'color-converter',
		searchVolume: 1132,
		icon: Palette,
		category: 'development',
		subcategory: 'css',
		translationKey: 'colorConverter',
		path: 'color-converter',
		gradient: 'from-pink-500 to-purple-500',
		title: 'Конвертер цветов',
		metaTitle: 'Конвертер цветов онлайн - hex в rgb, hsl, cmyk',
		description:
			'Переводите цвет между HEX, RGB, HSL, CMYK и LAB: вставьте значение в любом формате, остальные посчитаются сами, а рядом появится название цвета.',
		useCase:
			'Перевести цвет из макета в нужный формат: HEX для CSS, RGB или HSL для подстройки, CMYK для печати',
		recommendedTools: ['svg-encoder', 'bezier-curve', 'css-clamp-calculator'],
		difficulty: 'beginner',
		updatedAt: '2026-12-25',
		tags: ['color', 'converter', 'hex', 'rgb', 'hsl', 'cmyk'],
		metaDescription:
			'Конвертер цветов онлайн: hex в rgb, rgb в hex, hsl, cmyk, lab. Вставьте цвет и получите все форматы сразу. Бесплатно.'
	},
	{
		id: 'css-minifier',
		searchVolume: 85,
		icon: Minimize2,
		iconName: 'Palette',
		category: 'development',
		subcategory: 'css',
		translationKey: 'cssMinifier',
		path: 'css-minifier',
		gradient: 'from-pink-500 to-purple-600',
		title: 'Сжать CSS: минификация онлайн',
		metaTitle: 'Сжать CSS онлайн - минификатор и оптимизация кода',
		description:
			'Сожмите CSS в браузере: вставьте код или загрузите файл, затем скопируйте результат или скачайте minified.css.',
		useCase: 'Сжатие и оптимизация CSS-кода для ускорения загрузки страницы',
		recommendedTools: ['css-gradient', 'color-converter'],
		difficulty: 'beginner',
		updatedAt: '2026-12-22',
		tags: [
			'сжать css',
			'минификатор',
			'css',
			'оптимизация',
			'minify',
			'compress'
		],
		metaDescription:
			'Минификатор CSS: вставьте код и заберите сжатую версию. Убирает комментарии и пробелы, сокращает цвета и нули. Файл становится легче, страница грузится быстрее.'
	},
	{
		id: 'px-rem-converter',
		searchVolume: 90,
		icon: ArrowLeftRight,
		category: 'development',
		subcategory: 'css',
		translationKey: 'pxRemConverter',
		path: 'px-rem-converter',
		gradient: 'from-pink-500 to-rose-600',
		title: 'Конвертер px, rem и em',
		metaTitle: 'Перевести rem в px и px в rem - конвертер единиц CSS',
		description:
			'Переведите rem в px или px в rem: введите значение с единицей, а базовый размер шрифта поменяйте, если он не 16px.',
		recommendedTools: [
			'css-clamp-calculator',
			'color-converter',
			'grid-generator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-15',
		tags: ['px', 'rem', 'em', 'px to rem', 'rem to px', 'css'],
		useCase:
			'Перевод rem в пиксели и обратно при вёрстке типографики, отступов и адаптивных макетов',
		metaDescription:
			'Сколько пикселей в 1 rem? Переводите rem в px и обратно с любым базовым размером шрифта. Готовая таблица соответствий для 8, 12, 16, 24 и 32px.'
	},
	{
		id: 'css-box-shadow',
		searchVolume: 2758,
		icon: Square,
		category: 'development',
		subcategory: 'css',
		translationKey: 'cssBoxShadow',
		path: 'css-box-shadow-generator',
		gradient: 'from-gray-600 to-gray-800',
		// Инструмент назывался ровно как статья /blog/css-shadows («Тень в CSS:
		// box-shadow и text-shadow»), вплоть до «с готовым кодом» в metaTitle
		// против «с готовыми примерами» в заголовке статьи. Развели по интенту:
		// тулу достаётся транзакционное «генератор», статье — обучающее
		// «тень в CSS».
		title: 'Генератор теней CSS',
		metaTitle: 'Генератор box-shadow и text-shadow онлайн с готовым кодом',
		description:
			'Настройте тень блока или текста ползунками и заберите готовый CSS: смещение, размытие, растяжение, внутренняя тень.',
		recommendedTools: [
			'css-gradient',
			'color-converter',
			'css-keyframes',
			'nested-border-radius'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-07-13',
		tags: ['css', 'box-shadow', 'text-shadow', 'тень', 'shadow', 'inset'],
		useCase:
			'Подбор тени для карточек, кнопок и текста с предпросмотром и готовыми пресетами',
		metaDescription:
			'Соберите тень для блока или текста: двигайте ползунки, смотрите результат вживую и копируйте CSS. Есть готовые пресеты: мягкая, внутренняя, при наведении, неон.'
	},
	{
		id: 'css-gradient',
		searchVolume: 865,
		icon: Layers,
		category: 'development',
		subcategory: 'css',
		translationKey: 'cssGradient',
		path: 'css-gradient-generator',
		gradient: 'from-purple-500 via-pink-500 to-red-500',
		title: 'CSS градиент: генератор фона онлайн',
		metaTitle: 'CSS градиент онлайн - генератор фона linear, radial, conic',
		description:
			'Линейный, радиальный и конический градиент с кодом CSS и Tailwind',
		recommendedTools: [
			'css-box-shadow',
			'color-converter',
			'px-rem-converter',
			'nested-border-radius'
		],
		difficulty: 'intermediate',
		updatedAt: '2026-12-25',
		tags: ['css', 'gradient', 'linear', 'radial', 'conic', 'generator'],
		useCase:
			'Создание линейных, радиальных и конических CSS градиентов с визуальным редактором',
		metaDescription:
			'Настройте цвета, направление и тип градиента - линейный, радиальный или конический - и получите готовый CSS для фона. Бесплатно, с живым предпросмотром.'
	},
	{
		id: 'color-contrast',
		searchVolume: 4244,
		icon: Circle,
		category: 'development',
		subcategory: 'css',
		translationKey: 'colorContrast',
		path: 'color-contrast-checker',
		gradient: 'from-black to-white',
		title: 'Контраст текста и фона: проверка по WCAG',
		metaTitle: 'Контраст текста и фона - проверка цветов по WCAG',
		description:
			'Подберите цвет текста и фона так, чтобы надпись читалась: коэффициент контрастности и вердикт по WCAG считаются сразу.',
		recommendedTools: ['color-converter', 'css-gradient', 'css-box-shadow'],
		difficulty: 'intermediate',
		updatedAt: '2026-12-08',
		tags: [
			'контраст цветов',
			'проверка контраста',
			'контраст',
			'wcag',
			'accessibility',
			'a11y'
		],
		useCase:
			'Проверка читаемости текста на фоне и соответствия контраста уровням WCAG AA и AAA',
		metaDescription:
			'Проверьте контраст текста и фона: введите два цвета и получите коэффициент контрастности с оценкой по WCAG AA и AAA. Подскажем, как исправить, если не проходит.'
	},
	{
		id: 'css-keyframes',
		searchVolume: 23,
		icon: Sparkles,
		category: 'development',
		subcategory: 'css',
		translationKey: 'cssKeyframes',
		path: 'css-keyframes-generator',
		gradient: 'from-blue-500 to-purple-600',
		// Как и у генератора теней: инструмент назывался ровно так же, как
		// статья /blog/css-animations, и они делили головную фразу. Тулу —
		// транзакционное «конструктор», статье — «CSS-анимации».
		title: 'Конструктор CSS-анимаций на @keyframes',
		metaTitle: 'Конструктор @keyframes - CSS-анимации с готовым кодом',
		description:
			'Соберите анимацию на @keyframes или возьмите готовую: появление, пульсация, загрузка, анимация кнопки при наведении.',
		recommendedTools: ['bezier-curve', 'css-box-shadow', 'css-gradient'],
		difficulty: 'advanced',
		updatedAt: '2026-07-13',
		tags: ['css', 'animation', 'keyframes', 'анимация', 'transition'],
		useCase:
			'Готовые CSS-анимации для кнопок, карточек и загрузчиков плюс конструктор своих @keyframes',
		metaDescription:
			'Готовые примеры CSS-анимаций с кодом: появление, пульсация, лоадер, эффект при наведении. Или соберите свою анимацию на @keyframes и скопируйте CSS.'
	}
]
