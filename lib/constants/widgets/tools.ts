import { Widget } from './index'
import {
	BadgeCheck,
	PawPrint,
	Binary,
	Bitcoin,
	Dices,
	Blocks,
	BrickWall,
	Combine,
	Cake,
	CalendarRange,
	Clock,
	Crop,
	Database,
	Car,
	Divide,
	Film,
	FileImage,
	FileMinus,
	FileSignature,
	Fuel,
	Globe2,
	Grid2x2,
	Rows3,
	Wallpaper,
	HardHat,
	ImageIcon,
	Keyboard,
	LinkIcon,
	Monitor,
	Percent,
	Pipette,
	Ruler,
	Scale,
	Scissors,
	Sigma,
	CookingPot,
	Tv,
	ImagePlus,
	HeartHandshake,
	ArrowLeftRight,
	Moon,
	CalendarClock,
	CalendarDays,
	Wallet,
	Briefcase,
	Baby,
	Thermometer,
	Palmtree,
	SpellCheck,
	Banknote,
	Receipt,
	Box,
	Square,
	Sparkles,
	Shrink,
	Sparkle,
	SquareRoundCorner,
	SplitSquareHorizontal,
	TerminalSquare,
	TrendingUp,
	Waves,
	Youtube,
	Zap,
	GraduationCap
} from 'lucide-react'
import { DestinyMatrixIcon } from '@/components/icons/DestinyMatrixIcon'
import { SVGIcon } from '@/components/icons/SVGIcon'

export const toolWidgets: Widget[] = [
	{
		id: 'pet-age-calculator',
		addedAt: '2026-12-13',
		// Wordstat 2026-12-13: «возраст кошки по человеческим меркам» 7797/мес,
		// «… таблица» 3376; собаки 5894. Чужого интента в головной фразе нет.
		searchVolume: 7797,
		icon: PawPrint,
		iconName: 'PawPrint',
		category: 'entertainment',
		translationKey: 'petAgeCalculator',
		path: 'pet-age-calculator',
		gradient: 'from-violet-500 to-teal-500',
		title: 'Возраст кошки и собаки по человеческим меркам',
		description:
			'Узнайте возраст кошки или собаки по человеческим меркам: введите годы или месяцы и сравните результат с таблицей.',
		useCase:
			'Перевести известный возраст питомца в условные человеческие годы с учётом нелинейной шкалы и размера собаки.',
		metaTitle: 'Возраст кошки по человеческим меркам: таблица и калькулятор',
		metaDescription:
			'Введите возраст кошки или собаки в годах или месяцах. Получите человеческий эквивалент по таблицам AAFP и AKC, для собак с учётом размера.',
		updatedAt: '2026-12-13',
		recommendedTools: [
			'age-calculator',
			'date-difference-calculator',
			'fraction-calculator'
		],
		tags: ['pet', 'cat', 'dog', 'age', 'calculator', 'years'],
		difficulty: 'beginner'
	},
	{
		id: 'svg-encoder',
		searchVolume: 39,
		icon: SVGIcon,
		// Собственный компонент, а не lucide: без явного имени карточка в блоге
		// не могла подобрать иконку и рисовала запасной «гаечный ключ»
		iconName: 'FileCode',
		category: 'development',
		translationKey: 'svgEncoder',
		path: 'svg-to-base64-encoder',
		gradient: 'from-teal-500 to-cyan-500',
		title: 'SVG URL кодировщик',
		// Ведущая формулировка спроса — «svg в css» 138/мес (внутри «вставить svg
		// в css», «css добавить svg в псевдоэлемент»), а не «кодировщик», которого
		// почти не ищут. «svg в base64» — всего 39 и вдобавок вводит в
		// заблуждение: тул кодирует URL-экранированием, а не в Base64.
		metaTitle: 'SVG в CSS: кодировщик для background-image',
		updatedAt: '2026-12-07',
		description:
			'Кодирует SVG в data URL для background-image: строка CSS, класс Tailwind и вариант в Base64',
		useCase: 'Вставить SVG-фон прямо в CSS, без отдельного файла',
		recommendedTools: ['qr-generator', 'color-converter', 'youtube-thumbnail'],
		difficulty: 'beginner',
		tags: ['svg', 'encoder', 'base64', 'css', 'background'],
		metaDescription:
			'Вставьте SVG и получите готовую строку для background-image, класс Tailwind и data URL в Base64. Работает в браузере, файл никуда не отправляется.'
	},
	{
		id: 'youtube-thumbnail',
		searchVolume: 67,
		icon: Youtube,
		category: 'images',
		translationKey: 'youtubeThumbnail',
		path: 'youtube-thumbnail-downloader',
		gradient: 'from-red-500 to-pink-500',
		title: 'Скачать превью с YouTube',
		description:
			'Скачайте обложку видео YouTube по ссылке. Выберите один из пяти размеров или кадр из ролика.',
		useCase:
			'Скачать обложку видео с YouTube в нужном разрешении, например для поста или презентации',
		recommendedTools: ['qr-generator', 'svg-encoder', 'utm-builder'],
		difficulty: 'beginner',
		tags: ['youtube', 'thumbnail', 'download', 'media', 'video'],
		// Статья «Как скачать превью и обложку с YouTube» делила с тулом запрос
		// «скачать превью с ютуба» (GSC за 28 дней по 14.12.2026: статья 719
		// показов на 9,4, тул 483 на 9,1). Статью склеили с тулом 301-редиректом,
		// её ручной способ, Shorts, телефон и «4K» переехали в Seo-блок и FAQ.
		metaTitle: 'Скачать превью с ютуба - обложка видео YouTube по ссылке',
		metaDescription:
			'Скачайте обложку видео YouTube по ссылке: превью 1280×720 и все меньшие размеры, плюс кадры из ролика. Сразу видно, какие размеры есть у видео.',
		updatedAt: '2026-12-18'
	},
	{
		id: 'mock-data-generator',
		// Было 18438 — цифра ничем не подтверждалась. Вордстат 07.08.2026 (прогнан
		// с прод-сервера, см. память wordstat-vpn-blocker): головной термин
		// «тестовые данные» 6025, но это ловушка — WebSearch топ-5 весь про
		// методологию QA (Хабр, глоссарии), ни одного инструмента. Уточнение
		// «генератор тестовых данных онлайн» тоже не подходит: рынок там —
		// конфигурируемые генераторы полей (Mockaroo, hitak.ru) с экспортом в
		// CSV/SQL, а наш тул — витрина готовых бесплатных API без настройки
		// полей. Ближайший реально совпадающий кластер — «публичные api» 516,
		// рядом «api для разработчиков» 445, «fake api» 133, «mock api» 129.
		// Разница с генераторами явно объяснена в MockDataGeneratorSeo.
		searchVolume: 516,
		icon: Database,
		category: 'development',
		translationKey: 'mockDataGenerator',
		path: 'mock-data-generator',
		gradient: 'from-emerald-500 to-teal-600',
		title: 'Бесплатные публичные API для тестов',
		description:
			'18 бесплатных публичных API: пользователи, товары, рецепты, погода, страны. Живой JSON-ответ без регистрации и ключей',
		useCase:
			'Посмотреть, как выглядит настоящий JSON-ответ, и взять адрес для теста или прототипа фронтенда без регистрации и ключей',
		recommendedTools: ['html-tree', 'css-specificity', 'qr-generator'],
		difficulty: 'beginner',
		tags: ['api', 'mock', 'data', 'json', 'testing', 'development'],
		metaTitle: 'Бесплатные публичные API - примеры JSON-ответов для тестов',
		metaDescription:
			'Каталог бесплатных публичных API: пользователи, товары, погода, цитаты. Живой просмотр JSON-ответа без регистрации и ключей, для тестов и прототипов.',
		updatedAt: '2026-12-25'
	},
	{
		id: 'utm-builder',
		// Вордстат 07.08.2026 (прогнан с прод-сервера): «utm метки» 10311 (было
		// 10613, близко), интент чистый — WebSearch топ-6 весь про генераторы
		// UTM-меток. Рядом «utm метки тильда» 816 и «utm метки директ» 777 —
		// закрыто пресетами платформ и секцией в UtmLinkBuilderSeo.
		searchVolume: 10311,
		icon: LinkIcon,
		category: 'utilities',
		translationKey: 'utmBuilder',
		path: 'utm-link-builder',
		gradient: 'from-pink-500 to-rose-500',
		recommendedTools: ['qr-generator', 'youtube-thumbnail'],
		title: 'UTM конструктор ссылок',
		description:
			'Соберите ссылку с UTM-метками, чтобы видеть в аналитике, откуда пришёл каждый посетитель',
		useCase: 'Создание UTM-меток для отслеживания маркетинговых кампаний',
		difficulty: 'beginner',
		tags: ['utm', 'marketing', 'analytics', 'tracking', 'campaign'],
		metaTitle: 'Генератор UTM-меток - конструктор ссылок для кампаний',
		metaDescription:
			'UTM-конструктор ссылок для маркетинговых кампаний. Отслеживайте источники трафика в Google Analytics и Яндекс.Метрике.',
		updatedAt: '2026-08-07'
	},
	{
		id: 'image-size-checker',
		// Было 74390 — цифра ничем не подтверждалась. Вордстат 03.08.2026: сырое
		// «размер изображения» 50 644 расщеплено на три разных интента, и наш —
		// меньшая часть: «изменить/уменьшить размер» ~18 000 (это редактор, не мы),
		// «размер растрового изображения»/«для хранения изображения размером»
		// ~11 000 (школьная информатика, вообще не инструмент), плюс «какой размер
		// изображения» 6007 — оказался не проверкой, а рекомендацией («для обложки
		// в вк», «для ютуба»). Здесь стоит «размер изображения онлайн» 6332 —
		// самый чистый инструментальный из измеренных. Крупный смежный кластер
		// («какой размер картинки для площадки», только по обложкам ВК ~4700/мес)
		// закрыт текстом в ImageSizeCheckerSeo, а не подменой числа.
		searchVolume: 6332,
		icon: ImageIcon,
		category: 'images',
		translationKey: 'imageSizeChecker',
		path: 'image-size-checker',
		gradient: 'from-cyan-500 to-blue-600',
		title: 'Проверка размера изображений',
		description:
			'Покажет размер в пикселях, вес, формат и соотношение сторон. Если размер не подходит, поменяйте его тут же и скачайте файл',
		useCase:
			'Проверить, подходит ли картинка под требования площадки или макета, и подогнать ширину и высоту, если нет',
		recommendedTools: ['crop-image', 'favicon-generator', 'youtube-thumbnail'],
		difficulty: 'beginner',
		tags: [
			'image',
			'size',
			'dimensions',
			'checker',
			'analyzer',
			'aspect-ratio'
		],
		metaTitle: 'Размер изображения онлайн - узнать и изменить в пикселях',
		metaDescription:
			'Узнайте размер изображения в пикселях, вес, формат и соотношение сторон, а если не подходит, задайте новую ширину и высоту и скачайте файл. Картинки не загружаются на сервер.',
		updatedAt: '2026-12-23'
	},
	{
		id: 'system-info',
		searchVolume: 1605,
		icon: Monitor,
		category: 'utilities',
		translationKey: 'systemInfo',
		path: 'system-info',
		gradient: 'from-indigo-500 to-purple-600',
		title: 'Информация о системе',
		metaTitle: 'Узнать разрешение экрана и браузер онлайн',
		description:
			'Узнайте браузер, ОС и размеры экрана. Скопируйте отчёт для техподдержки.',
		recommendedTools: ['color-converter', 'qr-generator', 'css-specificity'],
		difficulty: 'beginner',
		updatedAt: '2026-12-23',
		tags: [
			'system',
			'hardware',
			'monitor',
			'resolution',
			'architecture',
			'device',
			'browser',
			'user-agent'
		],
		useCase:
			'Узнать разрешение экрана, браузер, операционную систему и разрядность (32/64-бит)',
		metaDescription:
			'Узнайте разрешение экрана, версию браузера, операционную систему и User-Agent. Всё онлайн, без установки программ.'
	},
	{
		id: 'timer-countdown',
		searchVolume: 156789,
		icon: Clock,
		category: 'datetime',
		translationKey: 'timerCountdown',
		path: 'timer-countdown',
		gradient: 'from-orange-500 to-red-600',
		title: 'Таймер и секундомер',
		metaTitle: 'Таймер, секундомер и Помодоро онлайн со звуком',
		updatedAt: '2026-07-30',
		description:
			'Таймер обратного отсчёта, секундомер с миллисекундами и таймер Помодоро, который сам переключает работу и перерывы',
		recommendedTools: ['team-randomizer', 'draw-lots', 'dice-roller'],
		difficulty: 'beginner',
		tags: [
			'timer',
			'countdown',
			'stopwatch',
			'pomodoro',
			'time',
			'productivity'
		],
		useCase:
			'Обратный отсчёт для готовки и спорта, секундомер с миллисекундами, Помодоро для работы и учёбы',
		metaDescription:
			'Таймер обратного отсчёта, секундомер с миллисекундами и таймер Помодоро с автопереключением работа/перерыв. Со звуком, бесплатно, без установки.'
	},
	{
		id: 'ascii-art-generator',
		// Вордстат: «ascii арт генератор» 155 (старое «ascii art» 3815 было
		// слишком широким, залавливало «ai art»). SERP 07.08.2026 весь про
		// image-to-ASCII конвертеры (textstudio, rakko.tools, asciiart.eu) — тул
		// это умеет (режим `image` в page.tsx), просто короткое description ниже
		// упоминало только текст. Поправлено.
		searchVolume: 155,
		icon: TerminalSquare,
		category: 'utilities',
		translationKey: 'asciiArtGenerator',
		path: 'ascii-art-generator',
		gradient: 'from-green-500 to-emerald-600',
		title: 'ASCII-арт генератор',
		description: 'Превращайте текст и картинки в ASCII-арт',
		recommendedTools: [
			'text-case-converter',
			'emoji-list',
			'fancy-text-generator'
		],
		difficulty: 'intermediate',
		tags: [
			'ascii',
			'art',
			'text',
			'image',
			'converter',
			'generator',
			'creative'
		],
		useCase: 'Сделать ASCII-арт для терминала или подписи',
		metaTitle: 'ASCII-арт генератор - из текста и изображений',
		metaDescription:
			'Генератор ASCII-арта из текста и изображений: текстовые баннеры разными шрифтами, перевод картинки в символы и библиотека готовых рисунков.',
		updatedAt: '2026-12-25'
	},
	{
		id: 'pixel-art-editor',
		// Вордстат: «пиксель арт онлайн» 1102 (генераторный интент — рисовать/
		// сделать/создать) + отдельный кластер «пикселизация фото» 908 (фото →
		// пиксель-арт). Головной англ. «pixel art» 15869 — ловушка, забита
		// мобильной игрой-раскраской «Pixel Art: Color by Number» (взлом,
		// coloring, игра), в searchVolume не берём.
		searchVolume: 1102,
		icon: Blocks,
		category: 'images',
		translationKey: 'pixelArtEditor',
		path: 'pixel-art-editor',
		gradient: 'from-fuchsia-500 to-purple-600',
		title: 'Пиксель-арт редактор',
		description:
			'Нарисуйте пиксель-арт по сетке или превратите фото в пиксельную картинку. Выберите ретро-палитру и скачайте PNG.',
		useCase:
			'Рисование пиксель-арта с нуля или превращение фото в пиксельную картинку для аватарок, спрайтов и иконок',
		recommendedTools: [
			'ascii-art-generator',
			'favicon-generator',
			'emoji-list'
		],
		difficulty: 'beginner',
		tags: [
			'pixel',
			'art',
			'pixel-art',
			'sprite',
			'image',
			'converter',
			'generator',
			'creative',
			'canvas'
		],
		metaTitle: 'Пиксель-арт онлайн - нарисовать и сделать из фото',
		updatedAt: '2026-12-03',
		metaDescription:
			'Пиксель-арт онлайн: рисуйте по сетке или сделайте пиксельную картинку из фото. Ретро-палитры Game Boy, NES, PICO-8. Экспорт PNG, без регистрации.'
	},
	{
		id: 'remove-background',
		// Вордстат: «удалить фон» 292964/мес — крупнейшая находка за сессию,
		// весь разбор чистый generator-intent («онлайн» 89114, «с фото» 20650,
		// «бесплатно» 17648, «с картинки» 12152). Технически: @imgly/
		// background-removal, модель ISNet quantized (~44 МБ + wasm ~12 МБ),
		// ONNX Runtime Web/WASM — целиком в браузере, фото не уходит на сервер.
		// Модель отдаётся через наш сервер, не со staticimgly.com: из России
		// без VPN тот CDN не грузился (см. remove-background/model-source.ts).
		searchVolume: 292964,
		icon: Scissors,
		category: 'images',
		translationKey: 'removeBackground',
		path: 'remove-background',
		gradient: 'from-cyan-500 to-blue-600',
		title: 'Удалить фон с фото',
		description:
			'Удалите фон с фото прямо в браузере. Снимок не отправляется на сервер.',
		useCase:
			'Убрать фон с фотографии для маркетплейса, аватарки или дизайна, не загружая её на чужой сервер',
		recommendedTools: [
			'favicon-generator',
			'image-size-checker',
			'qr-generator'
		],
		difficulty: 'beginner',
		tags: [
			'background',
			'remove',
			'photo',
			'image',
			'transparent',
			'png',
			'ai'
		],
		metaTitle: 'Удалить фон с фото онлайн - бесплатно, в браузере',
		updatedAt: '2026-12-08',
		metaDescription:
			'Удалите фон с фото онлайн бесплатно. Обработка идёт полностью в браузере, фото не отправляется на сервер. Скачайте PNG с прозрачным фоном.'
	},
	{
		id: 'date-difference-calculator',
		// Вордстат: «калькулятор дат между датами» 43517/мес + «калькулятор
		// дней между датами» 30472/мес + «сколько дней между датами» 6637 +
		// «разница между датами» ~3700 чисто. Крупнейшая находка сессии после
		// remove-background — весь разбор чистый generator-intent, ни одной
		// ловушки. «Excel разница между датами» (~1000) не берём — это про
		// формулу в самом Экселе, не про онлайн-тул.
		searchVolume: 43517,
		icon: CalendarRange,
		category: 'datetime',
		translationKey: 'dateDifferenceCalculator',
		path: 'date-difference-calculator',
		gradient: 'from-sky-500 to-indigo-600',
		title: 'Сколько дней между датами',
		description:
			'Посчитайте разницу между двумя датами: дней, недель, месяцев и лет, а также отдельно рабочих дней.',
		useCase:
			'Посчитать количество дней между двумя датами для дедлайна, срока действия документа, юбилея или отчётного периода',
		recommendedTools: [
			'production-calendar',
			'timer-countdown',
			'random-number-generator',
			'pet-age-calculator'
		],
		difficulty: 'beginner',
		tags: [
			'date',
			'days',
			'calendar',
			'calculator',
			'difference',
			'business-days'
		],
		metaTitle: 'Калькулятор дней между датами онлайн',
		updatedAt: '2026-08-16',
		metaDescription:
			'Калькулятор дней между датами: узнайте точную разницу в днях, неделях, месяцах и годах, а также число рабочих дней между двумя датами.'
	},
	{
		id: 'timezone-difference',
		// Вордстат: «часовые пояса» 426903 сырых расщепился на три подтерма.
		// Только «разница часовых поясов» 32421, реальный калькуляторный
		// интент (топ-5 27.08.2026: planetcalc×3, avtospecplast, gmt.su,
		// сплошь калькуляторы). «Сколько часовых поясов» 29988 и «в скольких
		// часовых поясах» 22808, справочная ловушка (топ-5/7: Википедия,
		// РБК, АиФ, госпортал, ни одного тула), не берём в head.
		searchVolume: 32421,
		icon: Globe2,
		category: 'datetime',
		translationKey: 'timezoneDifference',
		path: 'timezone-difference',
		gradient: 'from-cyan-500 to-blue-600',
		title: 'Разница часовых поясов',
		description:
			'Узнайте текущее время в другом городе и переведите время встречи между часовыми поясами',
		useCase:
			'Узнать, сколько сейчас времени у собеседника в другом городе, или подобрать время созвона так, чтобы оно не пришлось на ночь',
		recommendedTools: [
			'date-difference-calculator',
			'age-calculator',
			'timer-countdown'
		],
		difficulty: 'beginner',
		tags: [
			'timezone',
			'time',
			'difference',
			'clock',
			'world-time',
			'converter'
		],
		metaTitle: 'Разница часовых поясов онлайн',
		updatedAt: '2026-11-29',
		metaDescription:
			'Узнайте разницу во времени между городами и переведите время встречи: выберите два часовых пояса, инструмент покажет точное смещение и время в обоих городах прямо сейчас.'
	},
	{
		id: 'crop-image',
		addedAt: '2026-12-18',
		// Вордстат 18.12.2026, «обрезать фото онлайн». В широкой фразе
		// «обрезать фото» (83 016) есть и поиск самих снимков.
		searchVolume: 28742,
		icon: Crop,
		category: 'images',
		translationKey: 'cropImage',
		path: 'crop-image',
		gradient: 'from-teal-500 to-cyan-600',
		title: 'Обрезать фото',
		description:
			'Выделите фрагмент фото рамкой, задайте размер в пикселях или вырежьте круг для аватарки.',
		useCase:
			'Убрать лишнее по краям снимка или подготовить обложку с нужными пропорциями.',
		recommendedTools: [
			'compress-image',
			'image-size-checker',
			'remove-background'
		],
		difficulty: 'beginner',
		tags: ['crop', 'image', 'photo', 'avatar', 'circle', 'aspect-ratio'],
		metaTitle: 'Обрезать фото онлайн по размеру или по кругу',
		updatedAt: '2026-12-18',
		metaDescription:
			'Выберите фото, передвиньте рамку и скачайте фрагмент в JPG, PNG или WebP. Есть квадрат, круг, 16:9 и точный размер в пикселях. Фото остаётся на устройстве.'
	},
	{
		id: 'compress-image',
		// Вордстат: «сжать фото» 57238/мес + «сжать изображение» 17597/мес +
		// «уменьшить размер фото» 29263/мес — крупнейшая находка сессии по
		// объёму. Весь разбор чистый: «онлайн» 15633+6117, «без потери
		// качества» 6706+2332, «бесплатно» 5110+632. Технически проще всех
		// тулов сессии — canvas.toBlob(), без ML-модели и зависимостей.
		searchVolume: 57238,
		icon: Shrink,
		category: 'images',
		translationKey: 'compressImage',
		path: 'compress-image',
		gradient: 'from-emerald-500 to-teal-600',
		title: 'Сжать изображение',
		description:
			'Уменьшите вес фото без потери качества. Сжатие идёт прямо в браузере, с ползунком качества и живым сравнением размера.',
		useCase:
			'Сжать фото перед загрузкой на сайт, в форму или мессенджер: уменьшить вес файла, сохранив картинку узнаваемой',
		recommendedTools: [
			'image-converter',
			'image-size-checker',
			'remove-background'
		],
		difficulty: 'beginner',
		tags: ['compress', 'image', 'photo', 'resize', 'jpeg', 'webp', 'size'],
		metaTitle: 'Сжать изображение онлайн - уменьшить размер фото',
		updatedAt: '2026-08-16',
		metaDescription:
			'Сжать изображение онлайн бесплатно: ползунок качества, живое сравнение веса файла до и после. Работает в браузере, фото не загружается на сервер.'
	},
	{
		id: 'merge-pdf',
		// Вордстат: «объединить pdf» 691216/мес — крупнейший чистый спрос во
		// всём PDF-кластере. Цифра снята по кириллической формулировке без
		// «онлайн»; старая проверка по «merge pdf online» давала 32667, и
		// расхождение на порядок держится на форме запроса, а не на интенте.
		// Перемерить головную фразу заголовка стоит до того, как строить на
		// этом числе планы (см. docs/backlog.md).
		searchVolume: 691216,
		icon: Combine,
		category: 'images',
		translationKey: 'mergePdf',
		path: 'merge-pdf',
		gradient: 'from-red-500 to-rose-600',
		title: 'Объединить PDF',
		description:
			'Склейте несколько PDF в один документ: порядок задаётся списком, страницы переносятся без перерисовки. Файлы не уходят на сервер.',
		useCase:
			'Собрать один файл из отсканированных по частям договора, приложений и справок, чтобы отправить одним вложением, а не десятью',
		recommendedTools: [
			'compress-pdf',
			'pdf-to-jpg',
			'compress-image',
			'sign-pdf'
		],
		difficulty: 'beginner',
		tags: ['pdf', 'объединить', 'склеить', 'документы', 'сканы'],
		metaTitle: 'Объединить PDF онлайн - склеить файлы в один',
		updatedAt: '2026-09-01',
		metaDescription:
			'Объединить PDF-файлы в один документ бесплатно: перетащите файлы, задайте порядок, скачайте результат. Работает в браузере, документы не загружаются на сервер.'
	},
	{
		id: 'compress-pdf',
		// Вордстат: «сжать pdf» 306487/мес, тот же квирк формулировки, что у
		// объединения (со словом «онлайн» старая проверка давала 3838).
		// Кластер держится на сканах: люди упираются в лимит вложения почты и
		// госпорталов, отсюда и постоянный спрос.
		searchVolume: 306487,
		icon: FileMinus,
		category: 'images',
		translationKey: 'compressPdf',
		path: 'compress-pdf',
		gradient: 'from-amber-500 to-red-600',
		title: 'Сжать PDF',
		description:
			'Уменьшите вес PDF. «Сильно» пережимает сканы и фото в картинки, а текстовые страницы оставляет текстом. «Бережно» ничего не трогает в содержимом и только пересобирает файл. Вес результата видно сразу.',
		useCase:
			'Уложить скан или презентацию в лимит вложения почты и форм госпорталов, где обычно стоит потолок в 5-10 МБ',
		recommendedTools: ['merge-pdf', 'pdf-to-jpg', 'compress-image', 'sign-pdf'],
		difficulty: 'beginner',
		tags: ['pdf', 'сжать', 'уменьшить размер', 'вес файла', 'сканы'],
		// Search Console, декабрь 2026: «сжать пдф» 673 показа на 12,3 месте
		// при CTR 11%, то есть сниппет работает, не хватает позиции. В FAQ
		// добавлены вопросы про приватность, предел размера и пароль.
		metaTitle: 'Сжать PDF онлайн — уменьшить размер файла бесплатно',
		updatedAt: '2026-12-15',
		metaDescription:
			'Сжать PDF онлайн бесплатно и без регистрации: сканы и фото уменьшаются в разы, текстовые страницы остаются текстом. Файл до 100 МБ не загружается на сервер.'
	},
	{
		id: 'pdf-to-jpg',
		// Вордстат: «pdf в jpg» 304722/мес. Часть того же PDF-кластера;
		// формулировка расхожая и однозначная, омонимов нет.
		searchVolume: 304722,
		icon: FileImage,
		category: 'images',
		translationKey: 'pdfToJpg',
		path: 'pdf-to-jpg',
		gradient: 'from-sky-500 to-indigo-600',
		title: 'PDF в JPG',
		description:
			'Сохраните страницы PDF картинками: выбор страниц, плотность и качество. Одна страница скачается файлом, несколько придут архивом.',
		useCase:
			'Достать страницу из PDF картинкой, чтобы вставить её в презентацию, отправить в мессенджер или загрузить туда, где PDF не принимают',
		recommendedTools: ['compress-pdf', 'merge-pdf', 'compress-image'],
		difficulty: 'beginner',
		tags: ['pdf', 'jpg', 'конвертер', 'картинки', 'страницы'],
		metaTitle: 'PDF в JPG онлайн - сохранить страницы картинками',
		updatedAt: '2026-12-08',
		metaDescription:
			'Конвертировать PDF в JPG бесплатно: выберите страницы, плотность и качество, скачайте картинку или архив. Работает в браузере, файл не загружается на сервер.'
	},
	{
		id: 'sign-pdf',
		// Вордстат 02.09.2026. Головные фразы крупные, но почти весь их объём —
		// квалифицированная ЭЦП, которую браузер не сделает: у «подписать pdf»
		// (8465) в хвосте `сертификатом` 1404, `эцп` 955, `криптопро` 463;
		// у «подписать документ онлайн» (12277) — `эцп` 2280, `контур` 1579.
		// Наш интент — факсимиле: «печать и подпись онлайн» 1722 (там
		// `подпись и печать пдф онлайн` 800, `в пдф вставить печать и подпись`
		// 239), «поставить печать на документ» тул-часть ~875, «поставить
		// подпись в pdf» 378, «добавить подпись в pdf» 282. Итого порядка
		// 4-5 тыс. Ставим 1722 — единственную фразу, которая целиком наша и
		// объясняет, почему подпись и печать живут в одном туле, а не в двух.
		searchVolume: 1722,
		icon: FileSignature,
		category: 'images',
		translationKey: 'signPdf',
		path: 'sign-pdf',
		gradient: 'from-violet-500 to-purple-600',
		title: 'Печать и подпись на PDF',
		description:
			'Поставьте подпись и печать на документ: нарисуйте роспись или загрузите картинкой, перетащите на нужное место, скачайте PDF.',
		useCase:
			'Подписать счёт, акт или договор факсимильной подписью и печатью, не распечатывая и не сканируя документ заново',
		recommendedTools: ['merge-pdf', 'compress-pdf', 'remove-background'],
		difficulty: 'beginner',
		tags: ['pdf', 'подпись', 'печать', 'факсимиле', 'документы'],
		metaTitle: 'Печать и подпись на PDF онлайн - поставить на документ',
		updatedAt: '2026-11-28',
		metaDescription:
			'Поставить печать и подпись на PDF онлайн бесплатно: нарисуйте подпись или загрузите картинкой, разместите на странице, скачайте документ. Работает в браузере.'
	},
	{
		id: 'zodiac-sign',
		// Вордстат 02.09.2026: головная «знаки зодиака по датам рождения» 18248,
		// «узнать знак зодиака» 4985. Интент наполовину справочный — таблица
		// 1957, по месяцам и датам 2311, даты по знакам таблица 1709; собственно
		// расчёт «какой знак зодиака по дате рождения» 1166. Поэтому таблица на
		// странице такая же полноправная, как калькулятор. Хвост по отдельным
		// знакам вынесен в подстраницы (см. lib/constants/zodiac-pages.ts):
		// все двенадцать проверены и дают вместе 23768/мес.
		searchVolume: 18248,
		icon: Sparkles,
		category: 'esoteric',
		translationKey: 'zodiacSign',
		path: 'zodiac-sign',
		gradient: 'from-indigo-500 to-fuchsia-600',
		// H1 во множественном числе: «знаки зодиака по датам» 3215 показов
		// против 86 у «знак зодиака по дате рождения» (Вебмастер, 02–15.09.2026).
		title: 'Знаки зодиака по датам',
		description:
			'Полная таблица знаков зодиака по датам: границы дат, стихия, качество и управитель каждого знака. Плюс определение знака по дате рождения.',
		useCase:
			'Быстро определить знак по дате или свериться с таблицей границ, когда дата попадает на стык двух знаков',
		recommendedTools: [
			'numerology-calculator',
			'destiny-matrix-calculator',
			'age-calculator',
			'zodiac-compatibility'
		],
		difficulty: 'beginner',
		tags: ['зодиак', 'знак зодиака', 'гороскоп', 'дата рождения', 'астрология'],
		metaTitle: 'Знаки зодиака по датам: таблица дат, стихий и управителей',
		updatedAt: '2026-12-24',
		metaDescription:
			'Знаки зодиака по датам рождения: таблица дат всех 12 знаков со стихиями и управителями и калькулятор по дате. Пограничные даты помечаются отдельно.'
	},
	{
		id: 'nested-border-radius',
		// Вордстат 02.09.2026: у самой задачи спроса нет — «вложенные скругления»
		// 7 показов, «радиус скругления css» 0. Головная «border radius» 3112 —
		// это поиск синтаксиса свойства («border radius 0», «border radius
		// padding», «border radius 20px»), а не расчёта вложенных углов.
		// Тул сделан по просьбе как рабочая утилита, а не под трафик; если
		// понадобится трафик, его стоит сделать частью генератора border-radius,
		// который головную фразу и закрывает.
		searchVolume: 7,
		icon: SquareRoundCorner,
		category: 'development',
		subcategory: 'css',
		translationKey: 'nestedBorderRadius',
		path: 'nested-border-radius',
		gradient: 'from-cyan-500 to-blue-600',
		title: 'Радиус вложенных скруглений',
		description:
			'Посчитайте border-radius вложенного элемента так, чтобы дуги шли на одинаковом расстоянии: Rᵢ = Rₑ − E. Угол видно на превью, CSS готов к копированию.',
		useCase:
			'Подобрать радиус внутренней карточки, кнопки или картинки внутри скруглённого контейнера, чтобы угол не выглядел разъехавшимся',
		recommendedTools: [
			'css-clamp-calculator',
			'flexbox-generator',
			'css-box-shadow'
		],
		difficulty: 'beginner',
		tags: ['css', 'border-radius', 'скругление', 'вёрстка', 'интерфейс'],
		metaTitle: 'Радиус вложенных скруглений - калькулятор border-radius',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор border-radius для вложенных элементов: радиус внутреннего равен радиусу внешнего минус отступ. Наглядное превью угла и CSS через переменные.'
	},
	{
		id: 'magic-ball',
		// Вордстат 02.09.2026. Головная не «магический шар», а «гадание да нет»
		// 215510 («онлайн» 83270) — шар это её форма, а не отдельная задача.
		// Вторым кластером «шар предсказаний» 16107, там весь хвост тул-интентный
		// («онлайн» 5561, «онлайн бесплатно» 1389). Само «магический шар» 10885
		// брать головной нельзя: в хвосте игры, фильм и «купить». Две страницы
		// под это делать нельзя — будут каннибализировать друг друга.
		searchVolume: 215510,
		icon: Sparkle,
		category: 'generators',
		translationKey: 'magicBall',
		path: 'magic-ball',
		gradient: 'from-violet-600 to-indigo-800',
		title: 'Гадание да или нет',
		description:
			'Шар предсказаний ответит на вопрос, требующий «да» или «нет»: двадцать реплик как у настоящей игрушки, история в браузере, без регистрации.',
		useCase:
			'Сдвинуть с места решение, в котором застряли, и по своей реакции на ответ понять, чего на самом деле хотелось',
		recommendedTools: ['coin-flip', 'draw-lots', 'fortune-wheel'],
		difficulty: 'beginner',
		tags: [
			'гадание',
			'да или нет',
			'шар предсказаний',
			'магический шар',
			'решение'
		],
		metaTitle: 'Гадание да или нет онлайн — шар предсказаний',
		updatedAt: '2026-12-25',
		metaDescription:
			'Гадание да или нет онлайн бесплатно: шар предсказаний даёт один из двадцати ответов. Без регистрации, история вопросов хранится только в вашем браузере.'
	},
	{
		id: 'volume-calculator',
		// Вордстат 02.09.2026: «калькулятор объёма» 64210, интент чистый
		// («онлайн» 24030, «в м3» 17100, «цилиндра» 16548, «в литрах» 5234).
		// Смежная «объём цилиндра» 93442 тоже тул-интентная — только «формула»
		// 19674 справочная. Объём выгоднее площади: у площади крупные фразы
		// школьные (у «площади треугольника» 161006 хвост про формулы и
		// «найдите площадь»), а цилиндр считают, когда есть реальная бочка.
		// Декабрь 2026: хаб ловил «объём цилиндра» на 16,5 месте и спорил с
		// подстраницей cilindra, которая по той же фразе стоит выше. Title и
		// описание теперь про общий «калькулятор объёма» («онлайн», «в м3»,
		// «в литрах»), а цилиндр отдан подстранице, на неё ведёт ссылка.
		searchVolume: 64210,
		icon: Box,
		category: 'math',
		translationKey: 'volumeCalculator',
		path: 'volume-calculator',
		gradient: 'from-sky-500 to-blue-700',
		title: 'Калькулятор объёма',
		description:
			'Объём короба, шара, конуса, цилиндра и трубы со схемой фигуры. Результат сразу в кубометрах и литрах, размеры вводятся в мм, см или м.',
		useCase:
			'Посчитать, сколько войдёт в бочку или ёмкость, и сколько материала уйдёт на стенки трубы',
		recommendedTools: [
			'area-calculator',
			'concrete-calculator',
			'unit-converter'
		],
		difficulty: 'beginner',
		tags: ['объём', 'цилиндр', 'труба', 'литры', 'кубометры'],
		metaTitle: 'Калькулятор объёма онлайн в м³ и литрах: короб, шар, конус',
		updatedAt: '2026-12-15',
		metaDescription:
			'Калькулятор объёма онлайн: короб, шар, конус, усечённый конус, цилиндр и труба. Схема фигуры с обозначениями, ввод в мм, см или метрах, ответ в м³ и литрах.'
	},
	{
		id: 'area-calculator',
		// Вордстат 02.09.2026: «калькулятор площади» 73325 — интент чистый
		// («онлайн» 27942, «расчёта» 9939, «в м2» 6621, «комнаты» 6018,
		// «стен» 5876, «круга» 5549, «треугольника» 4975, «трубы» 3832).
		// Головной брать «площадь круга» 116431 или «площадь треугольника»
		// 161006 нельзя: там школьный интент (формулы, «найдите площадь»),
		// конкуренция — Википедия и решебники.
		searchVolume: 73325,
		icon: Square,
		category: 'math',
		translationKey: 'areaCalculator',
		path: 'area-calculator',
		gradient: 'from-emerald-500 to-green-700',
		title: 'Калькулятор площади',
		description:
			'Площадь прямоугольника, круга, треугольника, трапеции и стен комнаты со схемой фигуры. Размеры в мм, см или м, ответ в м², для участка ещё и в сотках.',
		useCase:
			'Посчитать площадь стен под обои или краску с вычетом окон и дверей, или площадь участка в сотках',
		recommendedTools: [
			'volume-calculator',
			'tile-calculator',
			'foundation-calculator'
		],
		difficulty: 'beginner',
		tags: ['площадь', 'комната', 'стены', 'круг', 'треугольник'],
		// Search Console, декабрь 2026: «калькулятор площади» на 14,5 месте.
		// Title под общий кластер («онлайн», «расчёта», «в м2»), а стены,
		// комнату и круг держат свои подстраницы, хаб ссылается на них.
		metaTitle: 'Калькулятор площади онлайн: расчёт в м² и сотках',
		updatedAt: '2026-12-15',
		metaDescription:
			'Калькулятор площади онлайн: прямоугольник, круг, кольцо, треугольник по трём сторонам, трапеция и стены с проёмами. Ввод в мм, см или метрах, ответ в м² и сотках.'
	},
	{
		id: 'vat-calculator',
		// Вордстат: «калькулятор НДС» 364869. Единственная позиция очереди со
		// сроком годности: основная ставка выросла до 22% с 2026, и выдача
		// пока полна страниц со старыми 20%. Чем позже возьмёмся, тем меньше
		// преимущество.
		searchVolume: 364869,
		icon: Receipt,
		category: 'finance',
		translationKey: 'vatCalculator',
		path: 'vat-calculator',
		gradient: 'from-blue-600 to-indigo-700',
		title: 'Калькулятор НДС',
		description:
			'Начислить НДС сверху или выделить его из суммы по ставке 22%, 10%, 7%, 5% или 0%. Итог сразу дублируется прописью для счёта.',
		useCase:
			'Посчитать налог в договоре, где написано «в том числе НДС», или сформировать цену с налогом для счёта',
		recommendedTools: [
			'amount-in-words',
			'ndfl-calculator',
			'percent-calculator',
			'inn-checker'
		],
		difficulty: 'beginner',
		tags: ['ндс', 'налог', 'счёт', 'бухгалтерия', '22%'],
		metaTitle: 'Калькулятор НДС 22% онлайн - начислить и выделить',
		updatedAt: '2026-12-25',
		metaDescription:
			'Калькулятор НДС онлайн: начислить налог сверху или выделить из суммы по ставке 22, 10, 7, 5 или 0 процентов. Сумма с НДС прописью для счёта и договора.'
	},
	{
		id: 'ndfl-calculator',
		// Вордстат: «НДФЛ» 57093. Берём вместе с НДС: тема смежная, а расчёт
		// тривиальный. Главная ценность не в арифметике, а в разбивке по
		// ступеням — люди боятся, что при переходе порога весь доход обложат
		// по новой ставке.
		searchVolume: 57093,
		icon: Banknote,
		category: 'finance',
		translationKey: 'ndflCalculator',
		path: 'ndfl-calculator',
		gradient: 'from-emerald-600 to-teal-700',
		title: 'Калькулятор НДФЛ',
		description:
			'НДФЛ с зарплаты по шкале 2026 года, обратный расчёт, нерезиденты',
		useCase:
			'Узнать, сколько останется на руки с зарплаты, и проверить, что повышенная ставка берётся только с превышения',
		recommendedTools: [
			'vat-calculator',
			'percent-calculator',
			'amount-in-words',
			'inn-checker'
		],
		difficulty: 'beginner',
		tags: ['ндфл', 'налог', 'зарплата', 'прогрессивная шкала', 'на руки'],
		metaTitle: 'Калькулятор НДФЛ 2026: налог с зарплаты и сумма на руки',
		updatedAt: '2026-12-16',
		metaDescription:
			'Калькулятор НДФЛ: налог с зарплаты в месяц или за год по шкале 13, 15, 18, 20 и 22%, сумма на руки, обратный расчёт и ставка 30% для нерезидентов.'
	},
	{
		id: 'amount-in-words',
		// Вордстат: «сумма прописью» 178941, в комментарии к кандидату стояло
		// «лучший риск/отдача сессии» — детерминированный алгоритм, ноль
		// внешних данных. Модуль общий с калькулятором НДС, где итог тоже
		// дублируется словами.
		searchVolume: 178941,
		icon: SpellCheck,
		category: 'finance',
		translationKey: 'amountInWords',
		path: 'amount-in-words',
		gradient: 'from-violet-600 to-purple-700',
		title: 'Сумма прописью',
		description:
			'Число или сумма словами по-русски, с правильным родом и склонением. Рубли, доллары, евро; дроби в целых и долях; запись «цифрами и прописью» для договора.',
		useCase:
			'Заполнить счёт, договор или доверенность, где сумму положено дублировать прописью',
		recommendedTools: ['vat-calculator', 'text-case-converter', 'text-counter'],
		difficulty: 'beginner',
		tags: ['сумма прописью', 'число словами', 'счёт', 'договор', 'бухгалтерия'],
		metaTitle: 'Сумма прописью онлайн для счёта и договора',
		updatedAt: '2026-12-25',
		metaDescription:
			'Переведите сумму или список сумм в слова на русском. Рубли, доллары и евро, копейки цифрами или словами. Скопируйте результат, в том числе запись цифрами и прописью для договора.'
	},
	{
		id: 'vacation-pay-calculator',
		// Вордстат: «калькулятор отпускных» 88889 — крупнейший в трудовом
		// кластере. Формулы общие с больничным и декретными (lib/utils/labor.ts),
		// поэтому вся пятёрка сделана вместе: по отдельности каждый мелкий.
		searchVolume: 88889,
		icon: Palmtree,
		category: 'finance',
		translationKey: 'vacationPayCalculator',
		path: 'vacation-pay-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор отпускных',
		description:
			'Отпускные по статье 139 ТК РФ: средний дневной заработок через коэффициент 29,3 и сумма на руки после НДФЛ.',
		useCase:
			'Проверить, сколько начислят за отпуск, и понять, почему месяц с отпуском выходит дешевле обычного',
		recommendedTools: [
			'production-calendar',
			'salary-calculator',
			'service-length-calculator',
			'ndfl-calculator'
		],
		difficulty: 'beginner',
		tags: ['отпускные', 'отпуск', 'тк рф', 'средний заработок', 'зарплата'],
		metaTitle: 'Калькулятор отпускных онлайн - расчёт по ТК РФ',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор отпускных: средний дневной заработок по коэффициенту 29,3, сумма начисления и на руки после НДФЛ. Учитывает неполные месяцы расчётного периода.'
	},
	{
		id: 'sick-leave-calculator',
		searchVolume: 23063,
		icon: Thermometer,
		category: 'finance',
		translationKey: 'sickLeaveCalculator',
		path: 'sick-leave-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор больничного',
		description:
			'Пособие по временной нетрудоспособности: заработок за два года делится на 730, процент зависит от стажа. С учётом МРОТ и предельной базы.',
		useCase:
			'Прикинуть, сколько заплатят за дни болезни, и проверить расчёт бухгалтерии',
		recommendedTools: [
			'service-length-calculator',
			'vacation-pay-calculator',
			'maternity-calculator'
		],
		difficulty: 'beginner',
		tags: ['больничный', 'нетрудоспособность', 'стаж', 'пособие', 'мрот'],
		metaTitle: 'Калькулятор больничного онлайн - расчёт пособия по стажу',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор больничного листа: средний заработок за два года, процент по страховому стажу, ограничения по МРОТ и предельной базе взносов.'
	},
	{
		id: 'maternity-calculator',
		// Вордстат: «калькулятор декретных выплат» 16516. Самый мелкий в
		// кластере, но формулы общие с больничным, так что почти бесплатный.
		searchVolume: 16516,
		icon: Baby,
		category: 'finance',
		translationKey: 'maternityCalculator',
		path: 'maternity-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор декретных',
		description:
			'Пособие по беременности и родам: 140, 156 или 194 дня, средний заработок за два года с вычетом исключаемых дней. Налогом не облагается.',
		useCase:
			'Посчитать декретное пособие и понять, как исключаемые дни увеличивают его размер',
		recommendedTools: [
			'sick-leave-calculator',
			'pregnancy-calculator',
			'vacation-pay-calculator'
		],
		difficulty: 'beginner',
		tags: ['декретные', 'беременность', 'пособие', 'бир', 'отпуск'],
		metaTitle: 'Калькулятор декретных: пособие по беременности и родам',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор декретных выплат: 140, 156 или 194 дня, средний заработок за два года минус исключаемые дни. Стаж на размер не влияет, НДФЛ не удерживается.'
	},
	{
		id: 'service-length-calculator',
		searchVolume: 36585,
		icon: Briefcase,
		category: 'finance',
		translationKey: 'serviceLengthCalculator',
		path: 'service-length-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор стажа',
		description:
			'Трудовой стаж по периодам из трудовой книжки: годы, месяцы и дни, плюс процент больничного, который этому стажу соответствует.',
		useCase:
			'Сложить периоды работы из трудовой книжки и узнать, в какую ступень больничного вы попадаете',
		recommendedTools: [
			'sick-leave-calculator',
			'vacation-pay-calculator',
			'date-difference-calculator'
		],
		difficulty: 'beginner',
		tags: ['стаж', 'трудовая книжка', 'периоды работы', 'больничный', 'кадры'],
		metaTitle: 'Калькулятор трудового стажа онлайн - по периодам работы',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор трудового стажа: сложение периодов из трудовой книжки в годы, месяцы и дни. День увольнения входит в стаж, показан процент больничного.'
	},
	{
		id: 'salary-calculator',
		searchVolume: 36388,
		icon: Wallet,
		category: 'finance',
		translationKey: 'salaryCalculator',
		path: 'salary-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор зарплаты',
		description:
			'Оклад и сумма на руки в обе стороны, с прогрессивной шкалой НДФЛ и стандартным вычетом на детей.',
		useCase:
			'Перевести оклад из вакансии в деньги на карте или наоборот: назвать оклад, чтобы на руки вышла нужная сумма',
		recommendedTools: [
			'production-calendar',
			'ndfl-calculator',
			'vacation-pay-calculator',
			'percent-calculator'
		],
		difficulty: 'beginner',
		tags: ['зарплата', 'оклад', 'на руки', 'ндфл', 'гросс нетто'],
		metaTitle: 'Калькулятор зарплаты онлайн - оклад и сумма на руки',
		updatedAt: '2026-09-02',
		metaDescription:
			'Калькулятор зарплаты: перевод оклада в сумму на руки и обратно с прогрессивной шкалой НДФЛ и вычетом на детей. Расчёт помесячно и за год.'
	},
	{
		id: 'days-until',
		// Вордстат 02.09.2026: шаблон «сколько дней до X». «До лета» 86971,
		// «до 1 сентября» 66165, «до Нового года» 25313. Цифры шумные —
		// стемминг склеивает «лета», «лет» и «года», это видно по хвосту, где
		// три разные фразы идут с почти одинаковой частотой. Порядок величины
		// верен, точное число нет. Хаб плюс подстраницы на три проверенные даты.
		searchVolume: 86971,
		icon: CalendarClock,
		category: 'datetime',
		translationKey: 'daysUntil',
		path: 'days-until',
		gradient: 'from-orange-500 to-amber-600',
		title: 'Сколько дней до даты',
		description:
			'Счётчик дней до Нового года, лета, 1 сентября или своей даты. С разбивкой на недели и рабочие дни, обновляется сам в полночь.',
		useCase:
			'Узнать, сколько осталось до праздника, отпуска или дедлайна, и сколько из этих дней рабочие',
		recommendedTools: [
			'production-calendar',
			'date-difference-calculator',
			'age-calculator',
			'timer-countdown'
		],
		difficulty: 'beginner',
		tags: ['сколько дней', 'счётчик', 'до нового года', 'до лета', 'дата'],
		metaTitle: 'Сколько дней до даты — счётчик до праздника или события',
		updatedAt: '2026-12-25',
		metaDescription:
			'Сколько дней осталось до Нового года, лета, 1 сентября или любой своей даты. Разбивка на недели и рабочие дни, счётчик обновляется сам.'
	},
	{
		id: 'production-calendar',
		// Вордстат 25.12.2026: «производственный календарь 2027» 1 464 107,
		// «календарь 2027» 3 760 694, «праздники 2027» 1 193 666, «рабочие дни
		// 2027» 122 316. Пик спроса декабрь и январь. Когда выйдет
		// постановление на следующий год, добавить его в
		// lib/utils/production-calendar.ts и поменять год здесь и в текстах.
		searchVolume: 1464107,
		icon: CalendarDays,
		category: 'datetime',
		translationKey: 'productionCalendar',
		path: 'production-calendar',
		gradient: 'from-red-500 to-rose-700',
		title: 'Производственный календарь 2027',
		description:
			'Рабочие и выходные дни 2027 года по месяцам, переносы, короткие дни и норма часов. Можно посчитать свой период и распечатать на А4.',
		useCase:
			'Узнать, сколько рабочих дней и часов в месяце, как отдыхаем в праздники и когда взять отпуск',
		recommendedTools: [
			'vacation-pay-calculator',
			'salary-calculator',
			'days-until',
			'date-difference-calculator'
		],
		difficulty: 'beginner',
		tags: [
			'производственный календарь',
			'календарь 2027',
			'праздники 2027',
			'рабочие дни',
			'норма часов',
			'выходные'
		],
		metaTitle: 'Производственный календарь 2027: праздники и норма часов',
		updatedAt: '2026-12-25',
		addedAt: '2026-12-25',
		metaDescription:
			'Производственный календарь на 2027 год: 247 рабочих дней, 118 выходных, 1972 часа. Праздники, переносы и короткие дни по месяцам, печать на А4.'
	},
	{
		id: 'moon-calendar',
		// Вордстат: «лунный календарь» 1154811 — крупнейшая цель очереди,
		// крупнее матрицы судьбы. С 28.11.2026 фазы считаются по Меёсу
		// (гл. 47), а лунный день — по восходу Луны в Москве, как в русских
		// календарях. Раньше был средний синодический месяц с ошибкой до 11
		// часов и лунный день «сутками от новолуния», номер расходился с
		// calend.ru и mirkosmosa через раз.
		searchVolume: 1154811,
		icon: Moon,
		category: 'esoteric',
		translationKey: 'moonCalendar',
		path: 'moon-calendar',
		gradient: 'from-slate-600 to-indigo-900',
		title: 'Лунный календарь',
		description:
			'Фаза Луны и лунный день на сегодня с точным временем начала, знак Луны, календарь на месяц с картинкой диска, ближайшие новолуние и полнолуние.',
		useCase: 'Узнать фазу Луны и лунный день для Москвы на выбранную дату',
		recommendedTools: ['zodiac-sign', 'numerology-calculator', 'days-until'],
		difficulty: 'beginner',
		tags: ['луна', 'лунный календарь', 'фазы луны', 'лунный день', 'новолуние'],
		metaTitle: 'Лунный календарь — фаза Луны и лунный день сегодня',
		updatedAt: '2026-12-17',
		metaDescription:
			'Лунный календарь на месяц: фаза Луны и лунный день на сегодня со временем начала по восходу Луны, Луна в знаке, точное время новолуния и полнолуния.'
	},
	{
		id: 'currency-converter',
		// Вордстат: «конвертер валют» 174090 — тул-интент внутри огромного
		// «курса валют» 1296889, который сам по себе контентная модель (лента),
		// а не инструмент, и потому отклонён. Первый в очереди тул с внешней
		// зависимостью: курсы тянутся с cbr.ru через /api/cbr-rates с часовым
		// кэшем. ЦБ отдаёт XML в windows-1251 — декодируется вручную.
		searchVolume: 174090,
		icon: ArrowLeftRight,
		category: 'finance',
		translationKey: 'currencyConverter',
		path: 'currency-converter',
		gradient: 'from-green-600 to-emerald-800',
		title: 'Конвертер валют',
		description:
			'Перевод между валютами по официальному курсу Центробанка. Кросс-курс через рубль, номинал учитывается автоматически.',
		useCase:
			'Пересчитать сумму в договоре или отчёте по официальному курсу на нужную дату',
		recommendedTools: [
			'unit-converter',
			'percent-calculator',
			'vat-calculator'
		],
		difficulty: 'beginner',
		tags: ['валюта', 'курс', 'цб рф', 'доллар', 'евро'],
		metaTitle: 'Конвертер валют онлайн — по курсу ЦБ РФ',
		updatedAt: '2026-09-02',
		metaDescription:
			'Конвертер валют по официальному курсу Центробанка: доллар, евро, юань и ещё три десятка валют. Кросс-курс через рубль, номинал учитывается.'
	},
	{
		id: 'zodiac-compatibility',
		// Вордстат: «совместимость знаков зодиака» 98654. Оценки не написаны
		// вручную, а выводятся из угла между знаками (lib/utils/zodiac-compatibility.ts):
		// 78 уникальных пар объясняются семью аспектами плюс разбором стихий
		// и качеств. Тесты проверяют, что схема согласована — одна стихия
		// всегда даёт тригон, оппозиция всегда одного качества.
		searchVolume: 98654,
		icon: HeartHandshake,
		category: 'esoteric',
		translationKey: 'zodiacCompatibility',
		path: 'zodiac-compatibility',
		gradient: 'from-pink-500 to-rose-700',
		title: 'Совместимость знаков зодиака',
		description:
			'Совместимость двух знаков с объяснением: аспект, стихии, качества. Плюс таблица 12×12 со всеми парами сразу.',
		useCase:
			'Узнать, как сочетаются два знака, и прочитать, откуда взялась оценка из пяти звёзд',
		recommendedTools: ['zodiac-sign', 'moon-calendar', 'numerology-calculator'],
		difficulty: 'beginner',
		tags: ['совместимость', 'зодиак', 'знаки', 'гороскоп', 'астрология'],
		metaTitle: 'Совместимость знаков зодиака — таблица и разбор пары',
		updatedAt: '2026-09-02',
		metaDescription:
			'Совместимость знаков зодиака: аспект между знаками, стихии и качества с объяснением. Таблица 12×12 со всеми парами, оценка от 1 до 5.'
	},
	{
		id: 'grams-to-cups',
		// Вордстат 04.09.2026: «граммы в стаканах» 103284, хвост чистейший —
		// «сколько грамм в стакане» 89299, «стакан сахара в граммах» 32692,
		// «стакан муки» 31412, «в гранёном стакане» 20895. Ноль внешних данных.
		// Считается от насыпной плотности, а не по готовой таблице: так все меры
		// согласованы между собой, что закреплено тестами.
		searchVolume: 103284,
		icon: CookingPot,
		category: 'health',
		translationKey: 'gramsToCups',
		path: 'grams-to-cups',
		gradient: 'from-orange-400 to-amber-600',
		title: 'Граммы в стаканы и ложки',
		description:
			'Сколько грамм в стакане и ложке: мука, сахар, рис и другие продукты',
		useCase:
			'Приготовить по рецепту, где всё в граммах, когда весов под рукой нет',
		recommendedTools: [
			'unit-converter',
			'calorie-calculator',
			'proportion-calculator'
		],
		difficulty: 'beginner',
		tags: ['граммы', 'стакан', 'ложка', 'кулинария', 'рецепт'],
		metaTitle: 'Сколько грамм в стакане: граммы в стаканы и ложки',
		updatedAt: '2026-12-23',
		metaDescription:
			'Сколько грамм в стакане муки, сахара, соли, риса: таблица для гранёного стакана 200 мл и обычного 250 мл, столовой и чайной ложки с горкой и без.'
	},
	{
		id: 'tv-size',
		// Вордстат 04.09.2026: «дюймы в сантиметры» 183903, но интент не
		// линейный перевод — хвост про телевизоры: «дюймы телевизора в
		// сантиметры» 43444, «диагональ дюймы в сантиметры» 25443, плюс
		// конкретные размеры (32 дюйма 12010, 43 дюйма 9091, 55 дюймов 8949).
		// unit-converter это не закрывает: он даёт диагональ в других единицах,
		// а нужны ширина и высота, для чего необходимо соотношение сторон.
		// Вебмастер, неделя по 08.12.2026: кластер стоит на 8–10 месте с CTR
		// 2–3% — «дюймы в сантиметры телевизор» 9536 показов, «диагональ
		// телевизора в сантиметрах» 9113, «диагональ телевизора» 8817, «по
		// размеру» 6631, «размеры телевизоров в дюймах и см» 1852. Поэтому H1
		// и title держат обе формулировки, а под калькулятором полная таблица.
		searchVolume: 183903,
		icon: Tv,
		category: 'math',
		translationKey: 'tvSize',
		path: 'tv-size',
		gradient: 'from-slate-500 to-zinc-700',
		title: 'Диагональ телевизора: дюймы в сантиметры',
		description:
			'Переводит диагональ из дюймов в сантиметры и считает ширину и высоту экрана. Схема в пропорции, таблица размеров от 24 до 100 дюймов и расстояние до дивана.',
		useCase:
			'Понять, влезет ли телевизор в нишу или на тумбу, до того как его покупать',
		recommendedTools: [
			'unit-converter',
			'area-calculator',
			'image-size-checker'
		],
		difficulty: 'beginner',
		tags: ['телевизор', 'диагональ', 'дюймы', 'сантиметры', 'размер экрана'],
		metaTitle: 'Диагональ телевизора в сантиметрах и дюймах: таблица размеров',
		updatedAt: '2026-12-24',
		metaDescription:
			'Перевод дюймов в сантиметры для телевизора: 32″ — 81 см, 43″ — 109 см, 55″ — 140 см, 65″ — 165 см. Ширина и высота экрана, таблица от 24 до 100 дюймов.'
	},
	{
		id: 'image-converter',
		// Вордстат 04.09.2026: кластер конвертеров форматов, которого у нас не
		// было вовсе. «webp в jpg» 45858, «png в jpg» 25274 (Вордстат склеивает
		// направления), «конвертер изображений» 5388. HEIC (39240) намеренно не
		// поддержан: браузеры кроме Safari его не декодируют, нужен WASM-декодер
		// больше мегабайта для всех ради формата, который у большинства не
		// откроется. Об этом сказано прямо на странице.
		searchVolume: 45858,
		icon: ImagePlus,
		category: 'images',
		translationKey: 'imageConverter',
		path: 'image-converter',
		gradient: 'from-fuchsia-500 to-purple-700',
		title: 'Конвертер изображений',
		description:
			'Конвертер JPG, PNG и WebP в браузере: до 30 картинок одним ZIP',
		useCase:
			'Перевести скачанный с сайта WebP в привычный JPG или уменьшить вес тяжёлого PNG-скриншота',
		recommendedTools: ['compress-image', 'remove-background', 'pdf-to-jpg'],
		difficulty: 'beginner',
		tags: ['конвертер', 'webp', 'jpg', 'png', 'изображения'],
		metaTitle: 'Конвертер изображений онлайн — WEBP, JPG, PNG',
		updatedAt: '2026-11-30',
		metaDescription:
			'Конвертер изображений онлайн: WEBP в JPG, PNG в JPG и обратно. Ползунок качества, сравнение веса до и после. Файл не загружается на сервер.'
	},
	{
		id: 'percent-calculator',
		// Вордстат 19.08.2026: «калькулятор процентов» кластер 334205/мес —
		// «процент от числа» 29878, «процент от суммы» 28878. Чистая
		// арифметика, никакой финансовой специфики (не путать с кредитным/
		// вкладным калькулятором) — самый дешёвый в реализации кандидат
		// из всего объединённого списка проверенного спроса.
		searchVolume: 334205,
		icon: Percent,
		category: 'math',
		translationKey: 'percentCalculator',
		path: 'percent-calculator',
		gradient: 'from-amber-500 to-orange-600',
		title: 'Калькулятор процентов',
		description:
			'Посчитайте процент от числа, сколько процентов одно число составляет от другого, разницу в процентах, скидку или наценку.',
		useCase:
			'Быстро посчитать процент от суммы, долю одного числа в другом, скидку, наценку или на сколько процентов одно число больше или меньше другого',
		recommendedTools: [
			'date-difference-calculator',
			'expiry-date-calculator',
			'random-number-generator',
			'compound-interest-calculator',
			'average-grade-calculator'
		],
		difficulty: 'beginner',
		tags: ['percent', 'percentage', 'calculator', 'discount', 'markup'],
		// Вордстат 02.12.2026: «сколько процентов составляет число от числа» 13700,
		// «процент между двумя числами» 5597 (+ «разница в процентах между двумя
		// числами» 3497) — отсюда режим «Сколько % составляет» и FAQ ниже.
		metaTitle: 'Калькулятор процентов: от числа и между двумя числами',
		updatedAt: '2026-12-08',
		metaDescription:
			'Калькулятор процентов онлайн: процент от числа, сколько процентов составляет одно число от другого, разница в процентах между двумя числами, число по проценту, скидка и наценка.'
	},
	{
		id: 'compound-interest-calculator',
		// Вордстат 28.08.2026: «калькулятор сложного процента» 39525/мес —
		// все словоформы («сложных процентов», «сложный процент калькулятор»)
		// схлопываются Вордстатом в один головной термин. Чистый интент («с
		// пополнением» 3731, «с капитализацией» 1241, «инвестиции» 1336),
		// WebSearch топ-5 подтвердил (T-Банк, SF Education, InvestMint,
		// 100calc, Pro.Finansy) — без банковского суб-интента, в отличие от
		// вклада/кредита.
		searchVolume: 39525,
		icon: TrendingUp,
		category: 'finance',
		translationKey: 'compoundInterestCalculator',
		path: 'compound-interest-calculator',
		gradient: 'from-emerald-500 to-teal-600',
		title: 'Калькулятор сложного процента',
		description:
			'Посчитайте, во что вырастет вклад или инвестиция с капитализацией и ежемесячным пополнением. Расчёт идёт по дням, без приближённой формулы.',
		useCase:
			'Прикинуть итоговую сумму вклада или инвестиции с учётом капитализации процентов и регулярных пополнений на несколько лет вперёд',
		recommendedTools: [
			'percent-calculator',
			'bitcoin-calculator',
			'roi-calculator'
		],
		difficulty: 'beginner',
		tags: [
			'percent',
			'interest',
			'calculator',
			'finance',
			'deposit',
			'investment'
		],
		metaTitle: 'Калькулятор сложного процента онлайн - с капитализацией',
		updatedAt: '2026-12-25',
		metaDescription:
			'Калькулятор сложного процента онлайн: посчитайте рост вклада или инвестиции с ежедневной, ежемесячной, ежеквартальной или годовой капитализацией и ежемесячным пополнением.'
	},
	{
		id: 'bitcoin-calculator',
		// Вордстат 23.08.2026: «калькулятор биткоина» 7635 + «в рубли» 1375 +
		// «онлайн» 581 ≈ 9600/мес. Интент подтверждён WebSearch — топ-10
		// сплошь конвертеры BTC↔RUB, конкуренция от финансовых агрегаторов
		// (myfin, bankiros, bitget), не от банков. Курс — CoinGecko, публичный
		// бесплатный API, кэш на стороне клиента на время сессии.
		searchVolume: 9591,
		icon: Bitcoin,
		category: 'finance',
		translationKey: 'bitcoinCalculator',
		path: 'bitcoin-calculator',
		gradient: 'from-orange-500 to-amber-600',
		title: 'Калькулятор биткоина',
		description:
			'Переведите биткоин, эфириум или USDT в рубли, доллары или евро по текущему курсу и обратно.',
		useCase:
			'Быстро узнать, сколько стоит нужная сумма криптовалюты в привычных деньгах, или наоборот, сколько криптовалюты можно купить на имеющуюся сумму',
		recommendedTools: [
			'percent-calculator',
			'random-number-generator',
			'password-generator',
			'currency-converter'
		],
		difficulty: 'beginner',
		tags: ['bitcoin', 'crypto', 'btc', 'eth', 'calculator', 'converter'],
		metaTitle: 'Калькулятор биткоина - курс в рубли и доллары онлайн',
		updatedAt: '2026-08-23',
		metaDescription:
			'Калькулятор биткоина онлайн: переведите BTC, ETH или USDT в рубли, доллары и евро по текущему курсу CoinGecko и обратно, в реальном времени.'
	},
	{
		id: 'destiny-matrix-calculator',
		// Вордстат 19.08.2026: «матрица судьбы» 999861/мес сырых, крупнейшая
		// находка во всём объединённом списке кандидатов. Эзотерика, не
		// строгая математика: методика (нумерология + арканы Таро) не имеет
		// единого стандарта, разные авторы по-разному сводят числа больше
		// 22. Позиционный вопрос решён 29.08.2026, выделена отдельная
		// категория 'esoteric' вместо того, чтобы прятать тул в utilities.
		// Обновление 31.08.2026: тул вырос с 5 базовых точек до родового
		// квадрата, диагоналей рода, линий любви/денег/таланта и матрицы лет.
		// Вордстат подтвердил спрос на все новые разделы: «таланты в матрице
		// судьбы» 2477/мес (крупнейший из новых кластеров), «линия любви» 146,
		// «линия денег» 125, «родовые линии» 88, «родовой квадрат» 49. Фразу
		// «матрица судьбы pdf» (64/мес) сознательно не используем как якорь
		// для фичи PDF-экспорта: почти весь объём там про скачивание книги
		// Новоселова/Ладини, не про отчёт по своему расчёту.
		// Обновление 31.08.2026, конкурентный разбор: «расшифровка матрицы
		// судьбы» 25202/мес, крупнейший непокрытый кластер, слово раньше не
		// встречалось ни в metaTitle, ни в заголовках. «Кармический хвост в
		// матрице судьбы» 14104/мес, формула M-N-D, у нас M и D уже
		// считались, добавлена только точка N.
		// Оба кластера у конкурентов (matrica-sudby.ru, tvoyamatritsa.ru)
		// платные (от 580 до 44000 ₽ за полную расшифровку), у нас бесплатно,
		// это и есть отстройка. Совместимость (5850/мес) сознательно не
		// делаем здесь, слишком крупная фича для отдельного захода, будет
		// отдельным инструментом.
		searchVolume: 999861,
		icon: DestinyMatrixIcon,
		category: 'esoteric',
		translationKey: 'destinyMatrixCalculator',
		path: 'destiny-matrix-calculator',
		gradient: 'from-violet-500 to-purple-700',
		title: 'Матрица судьбы',
		description: 'Матрица судьбы по дате рождения с расшифровкой каждой точки',
		useCase:
			'Построить полную матрицу судьбы по дате рождения (родовые линии, кармический хвост, таланты, любовь, деньги, текущий возрастной период) для нумерологического разбора личности',
		recommendedTools: ['numerology-calculator', 'date-difference-calculator'],
		difficulty: 'beginner',
		tags: [
			'destiny-matrix',
			'numerology',
			'tarot',
			'psychomatrix',
			'birthdate',
			'talents'
		],
		metaTitle: 'Матрица судьбы: расчёт и расшифровка по дате рождения',
		updatedAt: '2026-12-22',
		metaDescription:
			'Введите дату рождения и получите матрицу судьбы со схемой и расшифровкой точек, линий любви и денег, кармического хвоста. Бесплатный расчёт и скачивание PDF-отчёта.'
	},
	{
		id: 'unit-converter',
		// Вордстат 19.08.2026: зонтичный «конвертер единиц измерения» всего
		// 445/мес (ловушка — люди ищут СВОЮ пару, не абстрактный конвертер, см.
		// generator-keyword-trap). Реальный спрос — в конкретных парах,
		// см. lib/constants/unit-pairs.ts и /tools/unit-converter/[pair].
		// 46 проверенных пар суммарно 2 019 777/мес: первые 6 построены
		// 19.08.2026, ещё 10 из волны 1 — 22.08.2026, и 30 из волны 2 —
		// 22.08.2026 (8 новых категорий: объём, площадь, скорость, энергия,
		// мощность, сила, угол, ток). Эта запись —
		// только хаб-страница с интерактивным конвертером, SEO-вес несут
		// страницы пар.
		searchVolume: 2019777,
		icon: Ruler,
		category: 'math',
		translationKey: 'unitConverter',
		path: 'unit-converter',
		gradient: 'from-teal-500 to-cyan-600',
		title: 'Конвертер единиц измерения',
		description:
			'Переводите длину, вес, объём, площадь, давление и ещё 7 категорий единиц: метрических, английских и специальных, с точными формулами.',
		useCase:
			'Быстро перевести сантиметры в дюймы, фунты в килограммы, гектары в сотки или градусы в радианы',
		recommendedTools: [
			'percent-calculator',
			'date-difference-calculator',
			'px-rem-converter',
			'grams-to-cups',
			'tv-size',
			'number-base-converter',
			'currency-converter'
		],
		difficulty: 'beginner',
		tags: [
			'unit',
			'converter',
			'length',
			'weight',
			'volume',
			'area',
			'temperature',
			'metric'
		],
		metaTitle: 'Конвертер единиц измерения онлайн',
		updatedAt: '2026-12-25',
		metaDescription:
			'Конвертер единиц измерения: длина, вес, объём, площадь, скорость, температура, давление, энергия, мощность, сила, угол и ток - с точными коэффициентами перевода.'
	},
	{
		id: 'ab-test-calculator',
		// Вордстат 20.08.2026: прямая
		// фраза «ab тест калькулятор» почти не ищут (1/мес) — searchVolume
		// намеренно не проставлен, головного термина с реальным спросом нет.
		// Спрос сидит в задаче: «какая конверсия лучше» 544, «калькулятор
		// конверсии» 744, «сравнение конверсий» 118. Сделано по прямому
		// запросу пользователя, а не по методологии «интент → спрос».
		icon: SplitSquareHorizontal,
		category: 'utilities',
		translationKey: 'abTestCalculator',
		path: 'ab-test-calculator',
		gradient: 'from-fuchsia-500 to-purple-600',
		title: 'Калькулятор A/B-теста',
		description:
			'Сравните конверсию контроля и вариантов теста: доверительный интервал и статистическая значимость разницы.',
		useCase:
			'Проверить, значимо ли отличается конверсия варианта A/B-теста от контроля, или разница объясняется случайностью выборки',
		recommendedTools: ['percent-calculator', 'utm-builder'],
		difficulty: 'intermediate',
		tags: [
			'ab-test',
			'split-test',
			'conversion',
			'confidence-interval',
			'statistics',
			'marketing'
		],
		metaTitle: 'Калькулятор A/B-теста: доверительный интервал онлайн',
		updatedAt: '2026-08-20',
		metaDescription:
			'Калькулятор A/B-теста онлайн: впишите посетителей и конверсии контроля и вариантов, и узнайте доверительный интервал конверсии и значима ли разница статистически.'
	},
	{
		id: 'world-aquatics-points-calculator',
		// По прямому запросу пользователя, а не по методологии «интент →
		// спрос» — searchVolume намеренно не проставлен, Вордстат не
		// снимался.
		icon: Waves,
		category: 'health',
		translationKey: 'worldAquaticsPointsCalculator',
		path: 'world-aquatics-points-calculator',
		gradient: 'from-sky-500 to-blue-600',
		title: 'Калькулятор очков ФИНА (World Aquatics)',
		description:
			'Переведите время в плавании в очки ФИНА (сейчас World Aquatics) и обратно по официальным таблицам базовых времён.',
		useCase:
			'Узнать, сколько очков World Aquatics стоит результат в плавании, или какое время нужно показать для заданного числа очков',
		recommendedTools: ['ab-test-calculator', 'percent-calculator'],
		difficulty: 'intermediate',
		tags: [
			'swimming',
			'world-aquatics',
			'fina-points',
			'sport',
			'calculator',
			'lcm',
			'scm'
		],
		metaTitle: 'Калькулятор очков ФИНА по плаванию 2026/27 (World Aquatics)',
		updatedAt: '2026-12-25',
		metaDescription:
			'Калькулятор очков ФИНА (World Aquatics): переведите время в плавании в очки по официальным таблицам 2026/27 или узнайте время для нужных очков.'
	},
	{
		id: 'photo-color-picker',
		// Вордстат: «определить цвет(ов) по фото онлайн» 4312+1833 и близкие
		// формулировки, суммарно ~4000+. Интент сверен 19.08.2026 (WebSearch
		// топ-5) — везде тот же сценарий: загрузить фото → пипетка → HEX/RGB,
		// без ловушек (не путается с цветокоррекцией/подбором краски).
		searchVolume: 4312,
		icon: Pipette,
		category: 'images',
		translationKey: 'photoColorPicker',
		path: 'photo-color-picker',
		gradient: 'from-pink-500 to-purple-600',
		title: 'Определить цвет по фото',
		description:
			'Узнайте название, HEX, RGB и HSL любого пикселя на фото: загрузите картинку и нажмите на нужную точку',
		useCase: 'Подобрать точный код цвета с фотографии для дизайна или вёрстки',
		recommendedTools: [
			'color-converter',
			'color-contrast',
			'image-size-checker',
			'pixel-art-editor'
		],
		difficulty: 'beginner',
		tags: ['color', 'picker', 'eyedropper', 'photo', 'image', 'hex', 'rgb'],
		metaTitle: 'Определить цвет по фото онлайн: HEX и RGB',
		metaDescription:
			'Загрузите фото и нажмите на нужную точку: получите название цвета по-русски и код в HEX, RGB и HSL. Файлы не уходят на сервер.',
		updatedAt: '2026-12-25'
	},
	{
		id: 'fraction-calculator',
		// Вордстат: «калькулятор дробей» 37409/мес, чистый (klerk.ru, calcus.ru,
		// calc.by и другие — все реальные дробные калькуляторы). Интент сверен
		// 22.08.2026 (WebSearch топ-5), ни одного постороннего результата.
		searchVolume: 37409,
		icon: Divide,
		category: 'math',
		translationKey: 'fractionCalculator',
		path: 'fraction-calculator',
		gradient: 'from-sky-500 to-blue-600',
		title: 'Калькулятор дробей',
		description:
			'Складывайте, вычитайте, умножайте и делите обыкновенные дроби и смешанные числа. Ответ сокращается сам, а под ним видно решение по шагам',
		useCase:
			'Посчитать сумму, разность, произведение или частное двух дробей для домашнего задания или расчёта пропорции',
		recommendedTools: [
			'percent-calculator',
			'number-base-converter',
			'average-grade-calculator'
		],
		difficulty: 'beginner',
		tags: ['fraction', 'calculator', 'math', 'arithmetic', 'gcd'],
		metaTitle: 'Калькулятор дробей онлайн: сложение и деление',
		metaDescription:
			'Сложение, вычитание, умножение и деление дробей и смешанных чисел онлайн. Решение по шагам с общим знаменателем, сокращением и выделением целой части.',
		updatedAt: '2026-12-25'
	},
	{
		id: 'age-calculator',
		// Вордстат: «калькулятор возраста» ~15000-20000/мес чистых (сырых
		// 41508) — очищено от омонима с подзапросами про ИМТ. Интент сверен
		// 22.08.2026, чистый. Расширяет date-difference-calculator под
		// точную задачу «сколько мне лет».
		searchVolume: 41508,
		icon: Cake,
		category: 'datetime',
		translationKey: 'ageCalculator',
		path: 'age-calculator',
		gradient: 'from-pink-500 to-rose-600',
		title: 'Калькулятор возраста',
		description:
			'Посчитайте точный возраст в годах, месяцах и днях по дате рождения и узнайте, сколько дней осталось до дня рождения.',
		useCase:
			'Узнать точный возраст человека на сегодня или на любую другую дату, сколько дней осталось до дня рождения',
		recommendedTools: [
			'date-difference-calculator',
			'expiry-date-calculator',
			'pet-age-calculator'
		],
		difficulty: 'beginner',
		tags: ['age', 'calculator', 'birthday', 'date', 'возраст'],
		metaTitle: 'Калькулятор возраста онлайн: сколько лет по дате рождения',
		updatedAt: '2026-08-22',
		metaDescription:
			'Калькулятор возраста онлайн: точный возраст в годах, месяцах и днях по дате рождения, дни до следующего дня рождения, день недели рождения.'
	},
	{
		id: 'proportion-calculator',
		// Вордстат: «калькулятор пропорции» 6104/мес, чистый математический
		// кластер — правило креста. Дешёвая в реализации чистая арифметика.
		searchVolume: 6104,
		icon: Scale,
		category: 'math',
		translationKey: 'proportionCalculator',
		path: 'proportion-calculator',
		gradient: 'from-indigo-500 to-violet-600',
		title: 'Калькулятор пропорции',
		description:
			'Решите пропорцию a/b = c/d: оставьте одно число пустым, и калькулятор найдёт его по трём остальным по правилу креста.',
		useCase:
			'Найти неизвестный член пропорции: пересчитать рецепт под другое число порций, развести бензин с маслом в нужном соотношении, увеличить чертёж с сохранением пропорций',
		recommendedTools: ['percent-calculator', 'fraction-calculator', 'tv-size'],
		difficulty: 'beginner',
		tags: ['proportion', 'calculator', 'ratio', 'пропорция', 'math'],
		metaTitle: 'Калькулятор пропорции онлайн: правило креста',
		updatedAt: '2026-12-25',
		metaDescription:
			'Калькулятор пропорции онлайн: решите a/b = c/d по правилу креста. Оставьте одно число пустым, и калькулятор найдёт его по трём остальным.'
	},
	{
		id: 'fuel-calculator',
		// Вордстат: «калькулятор расхода топлива» 43 365/мес. Интент чистый —
		// арифметика вокруг литров на 100 км, ни данных извне, ни бэкенда.
		searchVolume: 43365,
		icon: Fuel,
		category: 'auto',
		translationKey: 'fuelCalculator',
		path: 'fuel-calculator',
		gradient: 'from-orange-500 to-amber-600',
		title: 'Калькулятор расхода топлива',
		description:
			'Сколько бензина и денег уйдёт на поездку и какой расход у машины',
		useCase:
			'Прикинуть бюджет на дорогу перед поездкой и проверить, насколько реальный расход отличается от паспортного',
		recommendedTools: ['percent-calculator', 'unit-converter'],
		difficulty: 'beginner',
		tags: ['fuel', 'calculator', 'топливо', 'бензин', 'расход', 'авто'],
		metaTitle: 'Калькулятор расхода топлива на 100 км',
		updatedAt: '2026-12-24',
		metaDescription:
			'Калькулятор расхода топлива онлайн: сколько бензина и денег уйдёт на поездку по расстоянию и цене литра, плюс расчёт фактического расхода на 100 км.'
	},
	{
		id: 'numerology-calculator',
		// Вордстат: «нумерология по дате рождения» 41 060/мес плюс «число судьбы»
		// 25 236/мес — соседние строки одного кластера с общей формулой, поэтому
		// один тул, а не два. Механика та же, что у destiny-matrix-calculator.
		searchVolume: 41060,
		icon: Sigma,
		category: 'esoteric',
		translationKey: 'numerologyCalculator',
		path: 'numerology-calculator',
		gradient: 'from-violet-500 to-purple-700',
		title: 'Нумерология по дате рождения',
		description:
			'Число жизненного пути и число дня рождения по дате: сумма цифр сворачивается до одной, мастер-числа 11, 22 и 33 остаются как есть.',
		useCase:
			'Узнать своё число жизненного пути (оно же число судьбы) и принятую трактовку по дате рождения',
		recommendedTools: [
			'destiny-matrix-calculator',
			'age-calculator',
			'zodiac-compatibility'
		],
		difficulty: 'beginner',
		tags: ['нумерология', 'число судьбы', 'жизненный путь', 'дата рождения'],
		metaTitle: 'Нумерология по дате рождения: число судьбы',
		updatedAt: '2026-12-02',
		metaDescription:
			'Нумерология по дате рождения онлайн: число жизненного пути (число судьбы) и число дня рождения с трактовкой. Мастер-числа 11, 22 и 33 не сворачиваются.'
	},
	{
		id: 'foundation-calculator',
		// Вордстат: «калькулятор фундамента» 27 379/мес. Формула пересекается с
		// concrete-calculator — объём и нормы расхода общие, отличается геометрия
		// (лента по осевой линии, плита, столбы) и добавляется арматура.
		searchVolume: 27379,
		icon: Blocks,
		category: 'construction',
		translationKey: 'foundationCalculator',
		path: 'foundation-calculator',
		gradient: 'from-slate-500 to-stone-700',
		title: 'Калькулятор фундамента',
		description:
			'Объём бетона и длина арматуры для ленточного, плитного и столбчатого фундамента по размерам дома.',
		useCase:
			'Посчитать, сколько бетона и арматуры нужно на фундамент дома, бани или забора, и сколько мешков цемента для этого купить',
		recommendedTools: [
			'concrete-calculator',
			'brick-calculator',
			'tile-calculator'
		],
		difficulty: 'beginner',
		tags: ['фундамент', 'calculator', 'бетон', 'арматура', 'стройка'],
		metaTitle: 'Калькулятор фундамента: бетон и арматура',
		updatedAt: '2026-12-22',
		metaDescription:
			'Калькулятор фундамента онлайн: объём бетона и длина арматуры для ленточного, плитного и столбчатого фундамента, расход цемента, песка и щебня.'
	},
	{
		id: 'car-region-codes',
		// Вордстат: «регионы по номерам автомобилей» 21 248/мес. Не калькулятор,
		// а справочник: таблица «код → субъект РФ» меняется раз в несколько лет,
		// себестоимость поддержки нулевая.
		searchVolume: 21248,
		icon: Car,
		category: 'auto',
		translationKey: 'carRegionCodes',
		path: 'car-region-codes',
		gradient: 'from-sky-500 to-blue-700',
		title: 'Регионы по номерам автомобилей',
		description:
			'Справочник кодов регионов на автомобильных номерах России: поиск по коду и по названию субъекта, с пометкой снятых с выдачи кодов.',
		useCase:
			'Узнать, какому региону принадлежит код на номере машины, или найти все коды нужного субъекта',
		recommendedTools: [
			'latin-cyrillic-checker',
			'fuel-calculator',
			'unit-converter'
		],
		difficulty: 'beginner',
		tags: ['авто', 'номера', 'регионы', 'коды', 'гибдд'],
		metaTitle: 'Коды регионов на номерах авто России',
		updatedAt: '2026-08-28',
		metaDescription:
			'Коды регионов на автомобильных номерах России: полная таблица кодов по субъектам с поиском по коду и названию. Отмечены коды, которые больше не выдаются.'
	},
	{
		id: 'concrete-calculator',
		// Вордстат: «калькулятор бетона» 39723/мес, стройка — объём × нормы
		// расхода материалов на м³. Интент сверен 22.08.2026, чистый
		// (коммерческий уклон в выдаче держат производители, но интент
		// задачи тот же расчёт объёма и состава).
		searchVolume: 39723,
		icon: HardHat,
		category: 'construction',
		translationKey: 'concreteCalculator',
		path: 'concrete-calculator',
		gradient: 'from-stone-500 to-neutral-700',
		title: 'Калькулятор бетона',
		description:
			'Посчитайте объём бетона по размерам заливки и расход цемента, песка, щебня и воды под нужную марку.',
		useCase:
			'Рассчитать, сколько бетона нужно на фундамент, стяжку или плиту, и сколько мешков цемента для этого купить',
		recommendedTools: ['tile-calculator', 'brick-calculator', 'unit-converter'],
		difficulty: 'beginner',
		tags: ['concrete', 'calculator', 'бетон', 'фундамент', 'стройка'],
		metaTitle: 'Калькулятор бетона онлайн: расход на м³',
		updatedAt: '2026-08-22',
		metaDescription:
			'Калькулятор бетона онлайн: объём заливки по размерам и расход цемента, песка, щебня и воды на 1 м³ для марок М100–М400.'
	},
	{
		id: 'tile-calculator',
		// Вордстат: «калькулятор плитки» 14771/мес, стройка. Интент сверен
		// 22.08.2026, чистый (коммерческий уклон в выдаче держат продавцы
		// плитки, интент задачи тот же — сколько плитки и затирки купить).
		searchVolume: 14771,
		icon: Grid2x2,
		category: 'construction',
		translationKey: 'tileCalculator',
		path: 'tile-calculator',
		gradient: 'from-cyan-500 to-teal-600',
		title: 'Калькулятор плитки',
		description:
			'Посчитайте количество плитки с запасом на подрезку и расход затирки для швов по размерам помещения.',
		useCase:
			'Узнать, сколько плитки купить на ванную, кухню или пол с учётом запаса на подрезку, и сколько нужно затирки для швов',
		recommendedTools: [
			'concrete-calculator',
			'wallpaper-calculator',
			'percent-calculator'
		],
		difficulty: 'beginner',
		tags: ['tile', 'calculator', 'плитка', 'затирка', 'стройка'],
		metaTitle: 'Калькулятор плитки онлайн: количество и затирка',
		updatedAt: '2026-08-22',
		metaDescription:
			'Калькулятор плитки онлайн: количество плитки с запасом на подрезку и расход затирки для швов по размерам помещения и плитки.'
	},
	{
		id: 'laminate-calculator',
		// Вордстат 17.11.2026: «калькулятор ламината» 5319, «сколько нужно
		// ламината» 5081, «расчет ламината» 2352; отдельно «калькулятор
		// раскладки ламината» 618, «со схемой» 365, «схема укладки» 290 —
		// под них схема раскладки по рядам. «Сколько ламината в упаковке»
		// 2617 закрыт секцией в LaminateCalculatorSeo и FAQ, «смещение
		// ламината» 513 — выбором смещения. Подложка ~0, только строкой.
		searchVolume: 12752,
		icon: Rows3,
		category: 'construction',
		translationKey: 'laminateCalculator',
		path: 'laminate-calculator',
		gradient: 'from-amber-500 to-orange-600',
		title: 'Калькулятор ламината',
		description:
			'Посчитайте, сколько досок и упаковок ламината нужно на комнату, со схемой раскладки по рядам и плинтусом.',
		useCase:
			'Узнать, сколько упаковок ламината купить на комнату с учётом подрезки и смещения рядов, и сколько нужно плинтуса и подложки',
		recommendedTools: [
			'tile-calculator',
			'wallpaper-calculator',
			'area-calculator',
			'concrete-calculator'
		],
		difficulty: 'beginner',
		tags: ['laminate', 'floor', 'calculator', 'flooring', 'layout', 'room'],
		metaTitle: 'Калькулятор ламината на комнату со схемой раскладки',
		updatedAt: '2026-12-25',
		metaDescription:
			'Сколько ламината нужно на комнату: доски и упаковки с учётом подрезки, смещение рядов 1/2, 1/3 или свободное, схема раскладки, плинтус и подложка.'
	},
	{
		id: 'wallpaper-calculator',
		addedAt: '2026-11-28',
		// Вордстат 28.11.2026: «калькулятор обоев» 21089 («на комнату» 10043,
		// «онлайн» 7977, «количества обоев» 3517, «по площади» 1954);
		// «сколько нужно обоев» 24226 («на комнату» 9842, «сколько рулонов
		// обоев нужно» 9811, «сколько метров» 7851), «расчет обоев» 10724.
		// Топ-5 выдачи: калькуляторы и статьи с ручным расчётом по полосам.
		// «Раппорт 64 на обоях что это» 610 и хвосты раппорта ~3,6k закрыты
		// секцией в WallpaperCalculatorSeo. «Сколько обоев в рулоне» 7942
		// и «ширина рулона» 3624 справочные, тоже секцией и FAQ.
		searchVolume: 21089,
		icon: Wallpaper,
		category: 'construction',
		translationKey: 'wallpaperCalculator',
		path: 'wallpaper-calculator',
		gradient: 'from-fuchsia-500 to-purple-600',
		title: 'Калькулятор обоев',
		description:
			'Посчитайте, сколько рулонов обоев нужно на комнату, с учётом ширины рулона, раппорта рисунка, окон и дверей.',
		useCase:
			'Узнать, сколько рулонов обоев купить на комнату или стену, когда у обоев есть рисунок с подгонкой, а в стенах окна и двери',
		recommendedTools: [
			'area-calculator',
			'laminate-calculator',
			'tile-calculator'
		],
		difficulty: 'beginner',
		tags: ['wallpaper', 'calculator', 'rolls', 'room', 'pattern', 'repair'],
		metaTitle: 'Калькулятор обоев: сколько рулонов нужно на комнату',
		updatedAt: '2026-11-28',
		metaDescription:
			'Сколько рулонов обоев нужно на комнату: расчёт по полосам с учётом ширины рулона 0,53 или 1,06 м, раппорта и стыковки рисунка, окон и дверей.'
	},
	{
		id: 'brick-calculator',
		addedAt: '2026-12-07',
		// Вордстат 07.12.2026: «расчет кирпича» 8292 («количества кирпича»
		// 3370, «для кладки» 1123), «калькулятор кирпича» 5991 («онлайн»
		// 1707, «кладки кирпича» 1267, «на стену» 724, «на дом» 482),
		// «расход кирпича» 4317. Справочные «сколько кирпичей в 1 м3» 1259
		// и «в 1 м2» 1103 закрыты таблицей в BrickCalculatorSeo.
		// «Облицовочного» 370, отдельный тул не нужен: облицовка это
		// полкирпича. Топ-5 выдачи: калькуляторы кладки (toolfox, kalk.pro),
		// интент чистый. Число в плане (10198) шире головной фразы.
		searchVolume: 10198,
		icon: BrickWall,
		category: 'construction',
		translationKey: 'brickCalculator',
		path: 'brick-calculator',
		gradient: 'from-orange-600 to-red-700',
		title: 'Калькулятор кирпича',
		description:
			'Посчитайте, сколько кирпича и поддонов нужно на стены дома с учётом толщины кладки, швов и проёмов.',
		useCase:
			'Узнать, сколько кирпича купить на дом, гараж или забор, сколько это поддонов и какой расход на 1 м² стены',
		recommendedTools: [
			'foundation-calculator',
			'concrete-calculator',
			'area-calculator'
		],
		difficulty: 'beginner',
		tags: ['brick', 'masonry', 'wall', 'calculator', 'construction', 'house'],
		metaTitle: 'Калькулятор кирпича: расчёт количества на дом и стену',
		updatedAt: '2026-12-07',
		metaDescription:
			'Расчёт кирпича онлайн: штуки и поддоны на стены дома, расход на 1 м² и в 1 м³ кладки для одинарного, полуторного и двойного кирпича, с проёмами и швом.'
	},
	{
		id: 'reaction-test',
		// Вордстат: «тест на реакцию» ~19000-20000/мес чистых (сырых
		// ~28000, загрязнён диаскин-тестом/химией/аллергией). Интент сверен
		// 22.08.2026 — выдача раздроблена между мелкими игроками, монополиста нет.
		searchVolume: 19000,
		icon: Zap,
		category: 'entertainment',
		translationKey: 'reactionTest',
		path: 'reaction-test',
		gradient: 'from-lime-500 to-green-600',
		title: 'Тест на реакцию',
		description:
			'Проверьте скорость реакции в миллисекундах: дождитесь зелёного сигнала и кликните как можно быстрее, за 5 раундов.',
		useCase:
			'Измерить время простой зрительно-моторной реакции для развлечения, сравнения с друзьями или тренировки перед игрой',
		recommendedTools: ['typing-speed-test'],
		difficulty: 'beginner',
		tags: ['reaction', 'test', 'реакция', 'скорость реакции', 'click'],
		metaTitle: 'Тест на реакцию онлайн - проверить скорость в мс',
		updatedAt: '2026-12-25',
		metaDescription:
			'Тест на реакцию онлайн: дождитесь зелёного сигнала и кликните как можно быстрее. 5 раундов, результат в миллисекундах, средний и лучший показатель.'
	},
	{
		id: 'random-movie-generator',
		// Вордстат 23.08.2026: «случайный фильм» 53484/мес. Интент подтверждён
		// WebSearch — топ-8 сплошь генераторы случайного фильма
		// (randomfilm.ru, randomgeeks.ru и подобные), не омоним.
		searchVolume: 53484,
		icon: Film,
		category: 'entertainment',
		translationKey: 'randomMovieGenerator',
		path: 'random-movie-generator',
		gradient: 'from-red-500 to-rose-600',
		recommendedTools: ['fortune-wheel', 'draw-lots', 'random-number-generator'],
		difficulty: 'beginner',
		tags: ['movie', 'film', 'фильм', 'кино', 'random', 'generator'],
		title: 'Случайный фильм',
		description:
			'Рандомайзер фильмов на случай, когда не знаете, что посмотреть. Выберите жанр или просто нажмите кнопку, и выпадет случайный фильм с рейтингом и постером с Кинопоиска.',
		useCase:
			'Быстро выбрать фильм для вечернего просмотра, когда листать каталоги надоело',
		metaTitle: 'Случайный фильм: рандомайзер фильмов на вечер',
		metaDescription:
			'Рандомайзер фильмов: выберите жанр или получите случайный фильм одним нажатием. Рейтинги Кинопоиска и IMDb и постеры, чтобы быстро решить, что посмотреть.',
		updatedAt: '2026-12-25'
	},
	{
		id: 'typing-speed-test',
		// Вордстат: «тест скорости печати» 10477+/мес во всех формах.
		// Интент сверен 22.08.2026 — nabiraem.ru лидер, но рынок не
		// монополизирован.
		searchVolume: 10477,
		icon: Keyboard,
		category: 'entertainment',
		translationKey: 'typingSpeedTest',
		path: 'typing-speed-test',
		gradient: 'from-fuchsia-500 to-purple-600',
		title: 'Тест скорости печати',
		description:
			'Наберите текст как можно быстрее и точнее, и тест покажет скорость в знаках и словах в минуту и точность набора.',
		useCase:
			'Проверить свою скорость печати вслепую в знаках или словах в минуту и точность набора без ошибок',
		recommendedTools: ['reaction-test'],
		difficulty: 'beginner',
		tags: ['typing', 'speed', 'test', 'скорость печати', 'клавиатура'],
		metaTitle: 'Тест скорости печати онлайн - знаков в минуту',
		updatedAt: '2026-12-15',
		metaDescription:
			'Тест скорости печати онлайн: наберите текст и узнайте скорость в знаках и словах в минуту, а также точность набора. Таймер стартует с первого нажатия.'
	},
	{
		id: 'dice-art',
		icon: Dices,
		category: 'images',
		translationKey: 'diceArt',
		path: 'dice-art',
		gradient: 'from-slate-600 to-zinc-800',
		title: 'Изображение в кости',
		description:
			'Превратите фото в мозаику из игральных костей: загрузите картинку, выберите размер сетки и заберите готовый арт текстом или картинкой.',
		useCase:
			'Собрать портрет или логотип из игральных костей для постера, поста, аватарки или чтобы потом выложить настоящими костями на столе',
		recommendedTools: [
			'compress-image',
			'image-converter',
			'photo-color-picker',
			'pixel-art-editor'
		],
		difficulty: 'beginner',
		tags: ['dice', 'ascii', 'art', 'unicode', 'mosaic', 'image', 'кости'],
		metaTitle: 'Изображение в кости онлайн — арт из игральных костей',
		updatedAt: '2026-09-06',
		metaDescription:
			'Сделать арт из игральных костей онлайн: загрузите фото, выберите ширину сетки и заберите мозаику текстом, картинкой или схемой для выкладки. Работает в браузере, фото никуда не загружается.'
	},
	{
		id: 'inn-checker',
		// Вордстат: «проверить ИНН» 176 503. Часть спроса недостижима — она про
		// живой реестр ФНС («чей это ИНН»), которого у нас нет и не будет.
		// Достижима вторая половина: убедиться, что номер из договора или
		// платёжки набран без опечатки. Это чистая арифметика по приказу МНС,
		// считается на клиенте и не врёт.
		searchVolume: 176503,
		icon: BadgeCheck,
		category: 'finance',
		translationKey: 'innChecker',
		path: 'inn-checker',
		gradient: 'from-sky-500 to-blue-600',
		title: 'Проверка ИНН',
		description:
			'Проверьте ИНН по контрольной сумме: инструмент ловит опечатку в номере организации или человека и показывает регион, где номер выдан.',
		useCase:
			'Перед оплатой сверить ИНН контрагента из договора или счёта и убедиться, что в номере нет опечатки',
		recommendedTools: ['amount-in-words', 'vat-calculator', 'car-region-codes'],
		difficulty: 'beginner',
		tags: ['инн', 'inn', 'проверка', 'контрагент', 'реквизиты', 'налоговая'],
		metaTitle: 'Проверка ИНН онлайн — контрольная сумма и регион',
		updatedAt: '2026-09-07',
		metaDescription:
			'Проверить ИНН онлайн: контрольная сумма для 10 и 12 цифр, определение региона по первым двум цифрам. Считается в браузере, номер никуда не отправляется.'
	},
	{
		id: 'number-base-converter',
		// Вордстат: «перевод в двоичную систему» 26 543. Запрос учебный —
		// приходят школьники и студенты, которым нужен не только ответ, но и
		// разбор по разрядам: без него решение не сдать.
		searchVolume: 26543,
		icon: Binary,
		category: 'math',
		translationKey: 'numberBaseConverter',
		path: 'number-base-converter',
		gradient: 'from-violet-500 to-indigo-600',
		title: 'Перевод в двоичную систему',
		description:
			'Переводите числа между двоичной, восьмеричной, десятичной и шестнадцатеричной системами. Под ответом разбор по разрядам, дроби тоже переводятся.',
		useCase:
			'Перевести число в двоичную систему для домашнего задания или разобраться, что означает шестнадцатеричный код',
		recommendedTools: [
			'percent-calculator',
			'fraction-calculator',
			'color-converter'
		],
		difficulty: 'beginner',
		tags: [
			'двоичная',
			'binary',
			'hex',
			'системы счисления',
			'перевод',
			'разряды'
		],
		metaTitle: 'Перевод в двоичную и другие системы счисления онлайн',
		updatedAt: '2026-09-07',
		metaDescription:
			'Перевод чисел в двоичную, восьмеричную и шестнадцатеричную систему онлайн: разбор по разрядам, дробная часть, любое основание от 2 до 36. Считается в браузере.'
	},
	{
		id: 'average-grade-calculator',
		addedAt: '2026-12-09',
		// Вордстат 09.12.2026: «калькулятор среднего балла» 22810 (план давал
		// 9234: «оценок» 5459, «онлайн» 2420, «аттестата» 2300, «с весом» 777),
		// «посчитать средний балл» 14652, «средний балл аттестата» 26558
		// (в основном справочное «какой нужен для колледжа»). Шире всего
		// «калькулятор оценок» 326592: «с весами/с весом» 9442+9405, «за
		// четверть» 7399; «оценка квартиры» 1227 там омоним. Учительский
		// кластер «калькулятор качества знаний и успеваемости» 6198 (+СОУ)
		// закрыт режимом «Класс». Топ-5 выдачи: калькуляторы аттестата
		// (t-j.ru, klerk.ru, ppt.ru), интент чистый.
		searchVolume: 22810,
		icon: GraduationCap,
		category: 'math',
		translationKey: 'averageGradeCalculator',
		path: 'average-grade-calculator',
		gradient: 'from-emerald-500 to-teal-600',
		title: 'Калькулятор среднего балла',
		description:
			'Посчитайте средний балл оценок за четверть (с весами из электронного дневника), средний балл аттестата или успеваемость и качество знаний класса.',
		useCase:
			'Узнать, какая выходит оценка за четверть и сколько пятёрок нужно до цели, посчитать средний балл аттестата для колледжа или показатели класса для отчёта',
		recommendedTools: [
			'percent-calculator',
			'fraction-calculator',
			'proportion-calculator'
		],
		difficulty: 'beginner',
		tags: ['grades', 'average', 'gpa', 'school', 'calculator', 'weighted'],
		metaTitle: 'Калькулятор среднего балла оценок и аттестата',
		updatedAt: '2026-12-09',
		metaDescription:
			'Калькулятор среднего балла онлайн: оценки за четверть с весом и сколько пятёрок нужно до цели, средний балл аттестата до сотых, успеваемость и качество знаний класса.'
	}
]
