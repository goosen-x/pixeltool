import { Widget } from './index'
import {
	Grid3X3,
	GalleryVerticalEnd,
	BookOpen,
	BadgeCheck,
	Grid3x3,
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
	Mic,
	Monitor,
	MonitorCheck,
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
	Orbit,
	Heart,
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
	Sun,
	SplitSquareHorizontal,
	TerminalSquare,
	TrendingUp,
	Waves,
	Webcam,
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
		// Ищут «возраст кошки по человеческим меркам», в том числе со словом
		// «таблица», поэтому metaTitle начинается с этих слов.
		popularity: 490,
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
		metaTitle: 'Возраст кошки и собаки по человеческим меркам, калькулятор',
		metaDescription:
			'Введите возраст кошки или собаки в годах или месяцах. Получите человеческий эквивалент по таблицам AAFP и AKC, для собак с учётом размера.',
		updatedAt: '2026-12-28',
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
		popularity: 40,
		icon: SVGIcon,
		// Собственный компонент, а не lucide: без явного имени карточка в блоге
		// не могла подобрать иконку и рисовала запасной «гаечный ключ»
		iconName: 'FileCode',
		category: 'development',
		translationKey: 'svgEncoder',
		path: 'svg-to-base64-encoder',
		gradient: 'from-teal-500 to-cyan-500',
		title: 'SVG URL кодировщик',
		// Заголовок начинается с «svg в css»: ищут «вставить svg в css» и «css
		// добавить svg в псевдоэлемент», а не «кодировщик». «svg в base64» вводит в
		// заблуждение: тул кодирует URL-экранированием, Base64 здесь запасной вариант.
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
		popularity: 60,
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
		// Статья «Как скачать превью и обложку с YouTube» отвечала на тот же запрос
		// «скачать превью с ютуба», поэтому её склеили с тулом 301-редиректом. Ручной
		// способ, Shorts, телефон и «4K» переехали в Seo-блок и FAQ.
		metaTitle: 'Скачать превью с ютуба - обложка видео YouTube по ссылке',
		metaDescription:
			'Скачайте обложку видео YouTube по ссылке: превью 1280×720 и все меньшие размеры, плюс кадры из ролика. Сразу видно, какие размеры есть у видео.',
		updatedAt: '2026-12-18'
	},
	{
		id: 'mock-data-generator',
		// Заголовок про «публичные api», а не про «генератор тестовых данных»: там
		// ждут настройку полей и экспорт в CSV/SQL, а здесь готовые бесплатные API.
		// Эта разница объяснена в MockDataGeneratorSeo.
		popularity: 160,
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
		// Запросы «utm метки тильда» и «utm метки директ» закрыты пресетами платформ
		// и секцией в UtmLinkBuilderSeo.
		popularity: 520,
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
		// В metaTitle «размер изображения онлайн»: без «онлайн» ищут и задачи по
		// информатике. На вопрос, какой размер нужен для обложки в ВК, отвечает
		// текст в ImageSizeCheckerSeo.
		popularity: 440,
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
			'Узнайте размер картинки в пикселях, вес файла, формат и пропорции. При необходимости измените ширину и высоту и скачайте результат.',
		updatedAt: '2026-12-28'
	},
	{
		id: 'keyboard-test',
		popularity: 800,
		icon: Keyboard,
		category: 'utilities',
		translationKey: 'keyboardTest',
		path: 'keyboard-test',
		gradient: 'from-sky-500 to-blue-700',
		title: 'Проверка клавиатуры',
		description:
			'Нажимайте клавиши и смотрите, какие работают. Видно залипание, двойные нажатия и сколько клавиш клавиатура понимает сразу.',
		useCase:
			'Проверить клавиатуру компьютера или ноутбука: после ремонта, пролитой воды, перед покупкой с рук',
		recommendedTools: ['screen-test', 'microphone-test', 'typing-speed-test'],
		difficulty: 'beginner',
		tags: [
			'клавиатура',
			'тест клавиатуры',
			'проверка клавиш',
			'клавиши не работают',
			'залипание',
			'двойное нажатие',
			'keyboard'
		],
		metaTitle: 'Проверка клавиатуры онлайн: тест клавиш на нажатие',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Проверка клавиатуры компьютера и ноутбука онлайн: нажимайте клавиши, рабочие станут зелёными. Покажет залипание и двойные нажатия. Windows и Mac.'
	},
	{
		id: 'microphone-test',
		popularity: 900,
		icon: Mic,
		category: 'utilities',
		translationKey: 'microphoneTest',
		path: 'microphone-test',
		gradient: 'from-rose-500 to-red-700',
		title: 'Проверка микрофона',
		description:
			'Скажите пару слов и увидите, слышно ли вас. Можно записать голос и сразу послушать.',
		useCase:
			'Проверить микрофон наушников, ноутбука или телефона перед звонком, игрой или записью',
		recommendedTools: ['camera-test', 'keyboard-test', 'screen-test'],
		difficulty: 'beginner',
		tags: [
			'микрофон',
			'тест микрофона',
			'наушники',
			'звук',
			'запись голоса',
			'звонок',
			'microphone'
		],
		metaTitle: 'Проверка микрофона онлайн с прослушиванием записи',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Проверьте микрофон онлайн: скажите пару слов, посмотрите громкость, запишите голос и послушайте. Для наушников, ноутбука и телефона, без программ.'
	},
	{
		id: 'camera-test',
		popularity: 850,
		icon: Webcam,
		category: 'utilities',
		translationKey: 'cameraTest',
		path: 'camera-test',
		gradient: 'from-violet-500 to-indigo-700',
		title: 'Проверка камеры',
		description:
			'Включите камеру и посмотрите на себя: видно размер картинки и частоту кадров. Можно сделать снимок и проверить микрофон.',
		useCase:
			'Проверить веб-камеру, камеру ноутбука или телефона перед звонком и после покупки',
		recommendedTools: ['microphone-test', 'screen-test', 'keyboard-test'],
		difficulty: 'beginner',
		tags: [
			'камера',
			'веб-камера',
			'вебка',
			'тест камеры',
			'звонок',
			'микрофон',
			'webcam'
		],
		metaTitle: 'Проверка камеры онлайн, тест веб-камеры и микрофона',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Проверьте веб-камеру, камеру ноутбука или телефона онлайн: картинка, размер, кадры в секунду, снимок. Рядом проверка микрофона. Без программ.'
	},
	{
		id: 'pythagoras-square',
		// «Квадрат Пифагора» и «психоматрица» это одно и то же, поэтому страница одна.
		// Совместимость пары живёт здесь же переключателем, а не отдельной страницей.
		popularity: 1000,
		icon: Grid3x3,
		category: 'esoteric',
		translationKey: 'pythagorasSquare',
		path: 'pythagoras-square',
		gradient: 'from-violet-500 to-purple-700',
		title: 'Квадрат Пифагора',
		description:
			'Психоматрица по дате рождения: расшифровка всех девяти клеток, строк, столбцов и диагоналей, сравнение двух людей.',
		useCase:
			'Построить квадрат Пифагора по дате рождения, прочитать расшифровку и сравнить его с квадратом партнёра',
		recommendedTools: [
			'destiny-matrix-calculator',
			'numerology-calculator',
			'zodiac-compatibility'
		],
		difficulty: 'beginner',
		tags: [
			'квадрат пифагора',
			'психоматрица',
			'нумерология',
			'дата рождения',
			'совместимость'
		],
		metaTitle: 'Квадрат Пифагора по дате рождения с расшифровкой онлайн',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Квадрат Пифагора (психоматрица) по дате рождения: расшифровка каждой клетки и линии, совместимость пары, расчёт для рождённых после 2000 года.'
	},
	{
		id: 'ruler',
		popularity: 870,
		icon: Ruler,
		category: 'utilities',
		translationKey: 'ruler',
		path: 'ruler',
		gradient: 'from-amber-500 to-orange-700',
		title: 'Линейка онлайн',
		description:
			'Приложите предмет к экрану и узнайте его размер в сантиметрах или дюймах. Точный размер настраивается по банковской карте.',
		useCase:
			'Измерить кольцо, винт, батарейку или другую мелочь, когда под рукой нет линейки',
		recommendedTools: ['unit-converter', 'tv-size', 'screen-test'],
		difficulty: 'beginner',
		tags: [
			'линейка',
			'сантиметры',
			'миллиметры',
			'дюймы',
			'измерить',
			'размер',
			'ruler'
		],
		metaTitle: 'Линейка онлайн в см на экране в реальном размере',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Линейка на экране телефона и компьютера: сантиметры, миллиметры и дюймы в реальном размере. Настройка по банковской карте, режим на весь экран.'
	},
	{
		id: 'screen-test',
		popularity: 800,
		icon: MonitorCheck,
		category: 'utilities',
		translationKey: 'screenTest',
		path: 'screen-test',
		gradient: 'from-emerald-500 to-teal-700',
		title: 'Проверка экрана на битые пиксели',
		description:
			'Семь экранов подряд: видно битые пиксели, засветы и полосы. Рядом частота экрана в герцах и картинки для телевизора.',
		useCase:
			'Проверить монитор, телевизор, ноутбук или телефон в магазине, после доставки и перед покупкой с рук',
		recommendedTools: ['white-screen', 'keyboard-test', 'camera-test'],
		difficulty: 'beginner',
		tags: [
			'битые пиксели',
			'монитор',
			'тест монитора',
			'экран',
			'телевизор',
			'засветы',
			'выгорание',
			'герцовка',
			'герцы',
			'dead pixel'
		],
		metaTitle: 'Проверка монитора на битые пиксели онлайн, тест экрана',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Проверьте монитор, телевизор или телефон на битые пиксели и засветы: шесть цветов и плавные переходы. Покажет герцы, есть картинки 4K для флешки.'
	},
	{
		id: 'white-screen',
		popularity: 700,
		icon: Sun,
		category: 'utilities',
		translationKey: 'whiteScreen',
		path: 'white-screen',
		gradient: 'from-amber-400 to-orange-600',
		title: 'Белый экран',
		description:
			'Белый, чёрный, зелёный или любой другой цвет на весь экран. Можно посветить, протереть монитор или скачать фон картинкой.',
		useCase:
			'Залить экран одним цветом: подсветка, чистка монитора, хромакей, чёрный фон на второй монитор',
		recommendedTools: ['screen-test', 'photo-color-picker', 'color-converter'],
		difficulty: 'beginner',
		tags: [
			'белый экран',
			'белый фон',
			'чёрный экран',
			'зелёный экран',
			'хромакей',
			'подсветка',
			'фонарик',
			'white screen'
		],
		metaTitle: 'Белый экран на весь экран онлайн, чёрный и цветной фон',
		updatedAt: '2026-12-28',
		addedAt: '2026-12-28',
		metaDescription:
			'Яркий белый фон на весь экран, кнопки сами пропадают через пару секунд. Есть чёрный, зелёный для хромакея и любой свой цвет. Фон можно скачать.'
	},
	{
		id: 'system-info',
		popularity: 280,
		icon: Monitor,
		category: 'utilities',
		translationKey: 'systemInfo',
		path: 'system-info',
		gradient: 'from-indigo-500 to-purple-600',
		title: 'Информация о системе',
		metaTitle: 'Узнать разрешение экрана и браузер онлайн',
		description:
			'Узнайте браузер, ОС и размеры экрана. Скопируйте отчёт для техподдержки.',
		recommendedTools: ['screen-test', 'keyboard-test', 'color-converter'],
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
		id: 'mandalart',
		path: 'mandalart',
		category: 'utilities',
		translationKey: 'mandalart',
		icon: Grid3X3,
		iconName: 'Grid3X3',
		gradient: 'from-blue-500 to-indigo-600',
		title: 'Планировщик целей «Мандаларт»',
		description:
			'Запишите цель, выберите восемь направлений и добавьте шаги для каждого. Отмечайте сделанное на карте 9×9 или распечатайте её на стену.',
		metaTitle: 'Планировщик целей Мандаларт онлайн | Метод 64 квадратов',
		metaDescription:
			'Составьте план достижения цели по методу 64 квадратов. Заполните таблицу 9×9, скачайте шаблон PDF или распечатайте плакат на девяти листах А4.',
		useCase: 'Разбить большую цель на шаги и распечатать план',
		addedAt: '2026-12-29',
		updatedAt: '2026-12-29',
		difficulty: 'beginner',
		recommendedTools: [
			'days-until',
			'date-difference-calculator',
			'timer-countdown'
		],
		tags: [
			'mandalart',
			'goals',
			'planning',
			'planner',
			'printable',
			'харада',
			'метод 64 квадрата',
			'карта целей'
		]
	},
	{
		id: 'timer-countdown',
		popularity: 1100,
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
		// По «ascii арт генератор» ждут и перевод картинки в символы, поэтому в
		// описаниях названы оба режима: текст и картинка (режим `image` в page.tsx).
		popularity: 110,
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
		// metaTitle отвечает на два запроса: «пиксель арт онлайн» (нарисовать самому)
		// и «пикселизация фото». Английское «pixel art» не берём: под ним ищут
		// мобильную игру-раскраску.
		popularity: 220,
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
		// @imgly/background-removal, модель ISNet quantized (~44 МБ + wasm ~12 МБ),
		// ONNX Runtime Web/WASM: всё считается в браузере, фото не уходит на сервер.
		// Модель отдаётся через наш сервер, не со staticimgly.com: этот CDN
		// открывается не у всех (см. remove-background/model-source.ts).
		popularity: 1160,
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
		// «Excel разница между датами» не берём: это про формулу в самом Экселе, а
		// не про онлайн-калькулятор.
		popularity: 920,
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
		// В заголовке «разница часовых поясов»: под этим ищут калькулятор. «Сколько
		// часовых поясов» и «в скольких часовых поясах» справочные, их не берём.
		popularity: 820,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Выберите два города и сравните местное время. Переведите время встречи на нужную дату с учётом часовых поясов и перехода на летнее время.'
	},
	{
		id: 'crop-image',
		addedAt: '2026-12-18',
		// В metaTitle «обрезать фото онлайн»: без «онлайн» ищут и сами снимки.
		popularity: 810,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Выберите фото, передвиньте рамку и скачайте фрагмент в JPG, PNG или WebP. Есть квадрат, круг, 16:9 и точный размер в пикселях. Фото остаётся на устройстве.'
	},
	{
		id: 'compress-image',
		// В metaTitle два запроса: «сжать изображение» и «уменьшить размер фото».
		// Сжимает canvas.toBlob(), без ML-модели и зависимостей.
		popularity: 980,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Сжать изображение онлайн бесплатно: ползунок качества, живое сравнение веса файла до и после. Работает в браузере, фото не загружается на сервер.'
	},
	{
		id: 'merge-pdf',
		popularity: 1230,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Объедините несколько PDF в один документ. Перетащите файлы, задайте порядок и скачайте результат. Документы остаются в браузере.'
	},
	{
		id: 'compress-pdf',
		// В текстах упор на сканы: именно с ними упираются в лимит вложения почты и
		// госпорталов.
		popularity: 1180,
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
		metaTitle: 'Сжать PDF онлайн — уменьшить размер файла бесплатно',
		updatedAt: '2026-12-28',
		metaDescription:
			'Сожмите PDF до 100 МБ прямо в браузере. Инструмент уменьшит вес фотографий и сканов, а текст на страницах останется доступным для копирования.'
	},
	{
		id: 'pdf-to-jpg',
		popularity: 1170,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Преобразуйте PDF в JPG. Выберите страницы, плотность и качество, скачайте отдельные картинки или архив. Файл остаётся в браузере.'
	},
	{
		id: 'sign-pdf',
		// Заголовок начинается с «печать и подпись», а не с «подписать pdf»: под
		// вторым ищут квалифицированную ЭЦП, которую браузер не сделает. Здесь
		// факсимиле, подпись и печать ставят вместе, поэтому тул один, а не два.
		popularity: 310,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Нарисуйте подпись или загрузите её вместе с печатью в виде картинок. Выберите страницу PDF, настройте размер и скачайте подписанный документ.'
	},
	{
		id: 'zodiac-sign',
		// По «знаки зодиака по датам» ждут и таблицу, и расчёт, поэтому таблица на
		// странице такая же полноправная, как калькулятор. Отдельные знаки вынесены
		// в подстраницы (см. lib/constants/zodiac-pages.ts).
		popularity: 660,
		icon: Sparkles,
		category: 'esoteric',
		translationKey: 'zodiacSign',
		path: 'zodiac-sign',
		gradient: 'from-indigo-500 to-fuchsia-600',
		// H1 во множественном числе: ищут «знаки зодиака по датам», а не «знак
		// зодиака по дате рождения».
		title: 'Знаки зодиака по датам',
		description:
			'Полная таблица знаков зодиака по датам: границы дат, стихия, качество и управитель каждого знака. Плюс определение знака по дате рождения.',
		useCase:
			'Быстро определить знак по дате или свериться с таблицей границ, когда дата попадает на стык двух знаков',
		recommendedTools: [
			'numerology-calculator',
			'destiny-matrix-calculator',
			'natal-chart',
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
		// Заголовок начинается не с «border radius»: под этими словами ищут
		// синтаксис свойства, а не расчёт вложенных углов.
		popularity: 10,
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
		// Заголовок начинается с «гадание да или нет»: шар это форма гадания, а не
		// отдельная задача, а под «магический шар» ищут ещё игры, фильм и «купить».
		// Вторая страница про шар не нужна: две на один запрос мешали бы друг другу.
		popularity: 1150,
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
		// Title и описание про общий «калькулятор объёма» («онлайн», «в м3», «в
		// литрах»). «Объём цилиндра» отдан подстранице cilindra, на неё ведёт ссылка:
		// две страницы не должны спорить за один запрос.
		popularity: 1010,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Рассчитайте объём короба, шара, конуса, цилиндра или трубы по размерам на схеме. Вводите миллиметры, сантиметры или метры, получите м³ и литры.'
	},
	{
		id: 'area-calculator',
		// «Площадь круга» и «площадь треугольника» в заголовок не берём: под ними
		// ищут школьные формулы и решения задач, а не калькулятор.
		popularity: 1020,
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
		// Title под общий запрос («онлайн», «расчёта», «в м2»), а стены, комнату и
		// круг держат свои подстраницы, хаб ссылается на них.
		metaTitle: 'Калькулятор площади онлайн: расчёт в м² и сотках',
		updatedAt: '2026-12-28',
		metaDescription:
			'Рассчитайте площадь комнаты, стен с проёмами, круга, треугольника и других фигур. Введите размеры в мм, см или метрах и получите ответ в м² и сотках.'
	},
	{
		id: 'vat-calculator',
		// Ставка стоит в metaTitle: с 2026 года основная выросла с 20 до 22%.
		popularity: 1210,
		icon: Receipt,
		category: 'finance',
		translationKey: 'vatCalculator',
		path: 'vat-calculator',
		gradient: 'from-blue-600 to-indigo-700',
		title: 'Калькулятор НДС',
		description:
			'Начислить НДС сверху или выделить его из суммы по ставке 22%, 20%, 10%, 7%, 5% или 0%. Итог сразу дублируется прописью для счёта.',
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
		updatedAt: '2026-12-29',
		metaDescription:
			'Калькулятор НДС онлайн: начислить налог сверху или выделить из суммы по ставке 22, 20, 10, 7, 5 или 0 процентов. Сумма с НДС прописью для счёта и договора.'
	},
	{
		id: 'ndfl-calculator',
		// Главная ценность не в арифметике, а в разбивке по ступеням: люди боятся,
		// что при переходе порога весь доход обложат по новой ставке.
		popularity: 970,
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
		updatedAt: '2026-12-30',
		metaDescription:
			'Калькулятор НДФЛ: налог с зарплаты в месяц или за год по шкале 13, 15, 18, 20 и 22%, сумма на руки, обратный расчёт и ставка 30% для нерезидентов.'
	},
	{
		id: 'amount-in-words',
		// Модуль общий с калькулятором НДС, где итог тоже дублируется словами.
		popularity: 1130,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Запишите сумму прописью для счёта или договора. Поддерживаются рубли, доллары и евро. Выберите, как записать копейки, и скопируйте результат.'
	},
	{
		id: 'vacation-pay-calculator',
		// Формулы общие с больничным и декретными (lib/utils/labor.ts).
		popularity: 1050,
		icon: Palmtree,
		category: 'finance',
		translationKey: 'vacationPayCalculator',
		path: 'vacation-pay-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор отпускных',
		description:
			'Отпускные по статье 139 ТК РФ: средний дневной заработок через коэффициент 29,3 и сумма на руки после НДФЛ.',
		useCase:
			'Проверить начисленные отпускные и оценить сумму на руки с учётом дохода с начала года',
		recommendedTools: [
			'production-calendar',
			'salary-calculator',
			'service-length-calculator',
			'ndfl-calculator'
		],
		difficulty: 'beginner',
		tags: ['отпускные', 'отпуск', 'тк рф', 'средний заработок', 'зарплата'],
		metaTitle: 'Калькулятор отпускных онлайн - расчёт по ТК РФ',
		updatedAt: '2026-12-29',
		metaDescription:
			'Калькулятор отпускных: средний дневной заработок по коэффициенту 29,3, сумма начисления и на руки после НДФЛ. Учитывает неполные месяцы расчётного периода.'
	},
	{
		id: 'sick-leave-calculator',
		popularity: 740,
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
		// Формулы общие с больничным (lib/utils/labor.ts).
		popularity: 640,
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
		popularity: 850,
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
		popularity: 840,
		icon: Wallet,
		category: 'finance',
		translationKey: 'salaryCalculator',
		path: 'salary-calculator',
		gradient: 'from-teal-500 to-emerald-700',
		title: 'Калькулятор зарплаты',
		description:
			'Узнайте, сколько получите после НДФЛ или какой оклад просить, чтобы получать нужную сумму на руки.',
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
		updatedAt: '2026-12-30',
		metaDescription:
			'Калькулятор зарплаты: перевод оклада в сумму на руки и обратно с прогрессивной шкалой НДФЛ и вычетом на детей. Расчёт помесячно и за год.'
	},
	{
		id: 'days-until',
		// Хаб для любой даты. У лета, 1 сентября и Нового года свои подстраницы
		// (lib/constants/days-until-pages.ts).
		popularity: 1040,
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
		// Когда выйдет постановление на следующий год, добавить его в
		// lib/utils/production-calendar.ts и поменять год здесь и в текстах.
		popularity: 1280,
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
		updatedAt: '2026-12-28',
		addedAt: '2026-12-25',
		metaDescription:
			'Производственный календарь на 2027 год: 247 рабочих дней, 118 выходных, 1972 часа. Праздники, переносы и короткие дни по месяцам, печать на А4.'
	},
	{
		id: 'moon-calendar',
		// Фазы считаются по Меёсу (гл. 47), а лунный день по восходу Луны в Москве,
		// как в русских календарях. Средний синодический месяц ошибается до 11 часов,
		// а счёт сутками от новолуния даёт другой номер лунного дня.
		popularity: 1270,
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
		// Заголовок про «конвертер валют», а не про «курс валют»: под вторым ждут
		// ленту курсов. Курсы берутся с cbr.ru через /api/cbr-rates с часовым кэшем.
		// ЦБ отдаёт XML в windows-1251, он декодируется вручную.
		popularity: 1110,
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
		// Оценки не написаны вручную, а выводятся из угла между знаками
		// (lib/utils/zodiac-compatibility.ts): 78 уникальных пар объясняются семью
		// аспектами плюс разбором стихий и качеств. Тесты проверяют, что схема
		// согласована: одна стихия всегда даёт тригон, оппозиция всегда одного
		// качества.
		popularity: 1060,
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
		recommendedTools: [
			'zodiac-sign',
			'compatibility-matrix',
			'numerology-calculator'
		],
		difficulty: 'beginner',
		tags: ['совместимость', 'зодиак', 'знаки', 'гороскоп', 'астрология'],
		metaTitle: 'Совместимость знаков зодиака — таблица и разбор пары',
		updatedAt: '2026-09-02',
		metaDescription:
			'Совместимость знаков зодиака: аспект между знаками, стихии и качества с объяснением. Таблица 12×12 со всеми парами, оценка от 1 до 5.'
	},
	{
		id: 'grams-to-cups',
		// Считается от насыпной плотности, а не по готовой таблице: так все меры
		// согласованы между собой, что закреплено тестами.
		popularity: 1070,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Сколько грамм в стакане муки, сахара, соли, риса: таблица для гранёного стакана 200 мл и обычного 250 мл, столовой и чайной ложки с горкой и без.'
	},
	{
		id: 'tv-size',
		// unit-converter даёт диагональ в других единицах, а для телевизора нужны
		// ширина и высота, для чего необходимо соотношение сторон. Ищут и «дюймы в
		// сантиметры», и «диагональ телевизора», поэтому H1 и title держат обе
		// формулировки, а под калькулятором полная таблица.
		popularity: 1140,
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
		metaTitle: 'Диагональ телевизора в дюймах и см, таблица размеров',
		updatedAt: '2026-12-28',
		metaDescription:
			'Перевод дюймов в сантиметры для телевизора: 32″ — 81 см, 43″ — 109 см, 55″ — 140 см, 65″ — 165 см. Ширина и высота экрана, таблица от 24 до 100 дюймов.'
	},
	{
		id: 'image-converter',
		// HEIC намеренно не поддержан: браузеры кроме Safari его не декодируют,
		// нужен WASM-декодер больше мегабайта для всех ради формата, который у
		// большинства не откроется. Об этом сказано прямо на странице.
		popularity: 930,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Конвертер изображений онлайн: WEBP в JPG, PNG в JPG и обратно. Ползунок качества, сравнение веса до и после. Файл не загружается на сервер.'
	},
	{
		id: 'percent-calculator',
		// Чистая арифметика, никакой финансовой специфики (не путать с кредитным/
		// вкладным калькулятором).
		popularity: 1190,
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
		// Под «сколько процентов составляет число от числа» и «процент между двумя
		// числами» сделаны режим «Сколько % составляет» и вопросы в FAQ.
		metaTitle: 'Калькулятор процентов: от числа и между двумя числами',
		updatedAt: '2026-12-28',
		metaDescription:
			'Посчитайте процент от числа, разницу между числами в процентах, скидку или наценку. Узнайте исходную сумму по её части и проценту.'
	},
	{
		id: 'compound-interest-calculator',
		// Заголовок про «сложный процент», а не про «вклад»: под «вкладом» ищут
		// предложения банков, а не расчёт.
		popularity: 870,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Введите сумму вклада, ставку и срок. Сравните рост сбережений при разных периодах капитализации с учётом ежемесячных пополнений.'
	},
	{
		id: 'bitcoin-calculator',
		// Курс берётся у CoinGecko: публичный бесплатный API, запрос идёт прямо из
		// браузера.
		popularity: 500,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор биткоина онлайн: переведите BTC, ETH или USDT в рубли, доллары и евро по текущему курсу CoinGecko и обратно, в реальном времени.'
	},
	{
		id: 'tarot',
		path: 'tarot',
		category: 'esoteric',
		icon: GalleryVerticalEnd,
		gradient: 'from-indigo-600 to-purple-800',
		translationKey: 'tarot',
		title: 'Таро онлайн',
		description:
			'Вытяните карту дня или выберите расклад на отношения, будущее, ситуацию или работу. У каждой карты есть иллюстрация и пояснение.',
		metaTitle:
			'Таро онлайн — расклад на отношения, три карты, да или нет',
		metaDescription:
			'Выберите карту из колоды Таро онлайн. Восемь бесплатных раскладов с расшифровкой на русском языке, без регистрации.',
		useCase: 'Сделать расклад Таро с расшифровкой',
		addedAt: '2026-12-29',
		updatedAt: '2026-12-30',
		recommendedTools: ['tarot-meanings', 'natal-chart', 'compatibility-matrix'],
		difficulty: 'beginner',
		tags: [
			'таро',
			'карта дня',
			'гадание',
			'расклад таро на отношения',
			'расклад таро на будущее',
			'расклад таро на ситуацию',
			'расклад таро на работу',
			'расклад таро на неделю',
			'да нет',
			'три карты',
			'tarot'
		]
	},
	{
		id: 'tarot-meanings',
		path: 'tarot-meanings',
		category: 'esoteric',
		icon: BookOpen,
		gradient: 'from-amber-600 to-orange-800',
		translationKey: 'tarotMeanings',
		title: 'Значение карт Таро',
		description:
			'Все 78 карт Таро с иллюстрациями и расшифровкой. Найдите карту по названию или выберите старшие арканы и нужную масть.',
		metaTitle: 'Значение карт Таро — все 78 карт с картинками и толкованием',
		metaDescription:
			'Справочник старших и младших арканов Таро. Поиск по названию, фильтр по масти, значение и совет каждой карты в прямом положении.',
		useCase: 'Найти значение выпавшей карты Таро',
		addedAt: '2026-12-29',
		updatedAt: '2026-12-29',
		recommendedTools: [
			'tarot',
			'destiny-matrix-calculator',
			'numerology-calculator'
		],
		difficulty: 'beginner',
		tags: [
			'таро',
			'толкование',
			'значения',
			'арканы',
			'мечи',
			'пентакли',
			'жезлы',
			'кубки',
			'tarot'
		]
	},
	{
		id: 'natal-chart',
		path: 'natal-chart',
		category: 'esoteric',
		icon: Orbit,
		gradient: 'from-indigo-500 to-violet-700',
		translationKey: 'natalChart',
		title: 'Натальная карта',
		description:
			'Укажите дату, местное время и место рождения, чтобы узнать асцендент, положение планет в знаках и домах и основные аспекты.',
		metaTitle: 'Натальная карта с расшифровкой по дате рождения',
		metaDescription:
			'Постройте натальную карту онлайн по дате, времени и городу рождения. Асцендент, Солнце, Луна, дома и аспекты с пояснениями. Бесплатно, без регистрации.',
		useCase: 'Рассчитать асцендент и положения планет на момент рождения',
		updatedAt: '2026-12-29',
		recommendedTools: [
			'zodiac-sign',
			'zodiac-compatibility',
			'moon-calendar',
			'tarot'
		],
		difficulty: 'beginner',
		tags: [
			'астрология',
			'асцендент',
			'гороскоп',
			'планеты',
			'натал',
			'дома',
			'natal-chart'
		]
	},
	{
		id: 'compatibility-matrix',
		path: 'compatibility-matrix',
		category: 'esoteric',
		icon: Heart,
		gradient: 'from-rose-500 to-purple-700',
		translationKey: 'compatibilityMatrix',
		title: 'Матрица совместимости',
		description:
			'Введите две даты рождения, чтобы построить матрицу пары, разобрать центральный аркан, линии любви и денег.',
		metaTitle: 'Матрица совместимости по двум датам рождения',
		metaDescription:
			'Рассчитайте матрицу совместимости пары с расшифровкой 22 арканов онлайн. Разберите центр союза, линии отношений и финансов по двум датам рождения.',
		useCase: 'Сопоставить две матрицы судьбы и увидеть общие арканы пары',
		updatedAt: '2026-12-29',
		recommendedTools: [
			'destiny-matrix-calculator',
			'zodiac-compatibility',
			'numerology-calculator'
		],
		difficulty: 'beginner',
		tags: [
			'совместимость',
			'пара',
			'матрица судьбы',
			'арканы',
			'таро',
			'отношения',
			'compatibility-matrix'
		]
	},
	{
		id: 'destiny-matrix-calculator',
		// Эзотерика, не строгая математика: методика (нумерология + арканы Таро) не
		// имеет единого стандарта, разные авторы по-разному сводят числа больше 22.
		// Кармический хвост считается по формуле M-N-D. «Матрица судьбы pdf» в
		// заголовок не берём: под этим ищут книгу, а не отчёт по своему расчёту.
		popularity: 1260,
		icon: DestinyMatrixIcon,
		category: 'esoteric',
		translationKey: 'destinyMatrixCalculator',
		path: 'destiny-matrix-calculator',
		gradient: 'from-violet-500 to-purple-700',
		title: 'Матрица судьбы',
		description: 'Матрица судьбы по дате рождения с расшифровкой каждой точки',
		useCase:
			'Построить полную матрицу судьбы по дате рождения (родовые линии, кармический хвост, таланты, любовь, деньги, текущий возрастной период) для нумерологического разбора личности',
		recommendedTools: [
			'compatibility-matrix',
			'pythagoras-square',
			'numerology-calculator'
		],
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Введите дату рождения, чтобы построить матрицу судьбы. Посмотрите расшифровку точек, линий любви и денег, кармического хвоста и скачайте отчёт в PDF.'
	},
	{
		id: 'unit-converter',
		// Это только хаб с общим конвертером. Люди ищут свою пару единиц, и на такие
		// запросы отвечают страницы пар: см. lib/constants/unit-pairs.ts и
		// /tools/unit-converter/[pair].
		popularity: 1290,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Переведите единицы длины, массы, объёма, площади, скорости, температуры и давления. Выберите величину, исходную и нужную единицу измерения.'
	},
	{
		id: 'ab-test-calculator',
		// popularity намеренно не проставлен: одной главной фразы у задачи нет.
		// Ищут «какая конверсия лучше», «калькулятор конверсии», «сравнение
		// конверсий».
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Укажите число посетителей и целевых действий в каждой группе A/B-теста. Получите доверительные интервалы и проверьте значимость разницы конверсий.'
	},
	{
		id: 'world-aquatics-points-calculator',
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
		popularity: 400,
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
		popularity: 860,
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
		// Расширяет date-difference-calculator под точную задачу «сколько мне лет».
		popularity: 900,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор возраста онлайн: точный возраст в годах, месяцах и днях по дате рождения, дни до следующего дня рождения, день недели рождения.'
	},
	{
		id: 'proportion-calculator',
		popularity: 430,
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
		// Арифметика вокруг литров на 100 км, ни данных извне, ни бэкенда.
		popularity: 910,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор расхода топлива онлайн: сколько бензина и денег уйдёт на поездку по расстоянию и цене литра, плюс расчёт фактического расхода на 100 км.'
	},
	{
		id: 'numerology-calculator',
		// «Нумерология по дате рождения» и «число судьбы» считаются по одной формуле,
		// поэтому один тул, а не два. Механика та же, что у destiny-matrix-calculator.
		popularity: 890,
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
			'pythagoras-square',
			'destiny-matrix-calculator',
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
		// Формула пересекается с concrete-calculator: объём и нормы расхода общие,
		// отличается геометрия (лента по осевой линии, плита, столбы) и добавляется
		// арматура.
		popularity: 800,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор фундамента онлайн: объём бетона и длина арматуры для ленточного, плитного и столбчатого фундамента, расход цемента, песка и щебня.'
	},
	{
		id: 'car-region-codes',
		// Не калькулятор, а справочник: таблица «код → субъект РФ» меняется раз в
		// несколько лет.
		popularity: 720,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Коды регионов на автомобильных номерах России: полная таблица кодов по субъектам с поиском по коду и названию. Отмечены коды, которые больше не выдаются.'
	},
	{
		id: 'concrete-calculator',
		// Расчёт: объём × нормы расхода материалов на м³.
		popularity: 880,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор бетона онлайн: объём заливки по размерам и расход цемента, песка, щебня и воды на 1 м³ для марок М100–М400.'
	},
	{
		id: 'tile-calculator',
		popularity: 600,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Калькулятор плитки онлайн: количество плитки с запасом на подрезку и расход затирки для швов по размерам помещения и плитки.'
	},
	{
		id: 'laminate-calculator',
		// Под «калькулятор раскладки ламината» и «схема укладки» сделана схема
		// раскладки по рядам, под «смещение ламината» выбор смещения. «Сколько
		// ламината в упаковке» закрыт секцией в LaminateCalculatorSeo и FAQ.
		popularity: 570,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Сколько ламината нужно на комнату: доски и упаковки с учётом подрезки, смещение рядов 1/2, 1/3 или свободное, схема раскладки, плинтус и подложка.'
	},
	{
		id: 'wallpaper-calculator',
		addedAt: '2026-11-28',
		// В metaTitle два запроса: «калькулятор обоев» и «сколько рулонов обоев
		// нужно». Справочные «раппорт 64 на обоях что это», «сколько обоев в рулоне»
		// и «ширина рулона» закрыты секциями в WallpaperCalculatorSeo и FAQ.
		popularity: 710,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Сколько рулонов обоев нужно на комнату: расчёт по полосам с учётом ширины рулона 0,53 или 1,06 м, раппорта и стыковки рисунка, окон и дверей.'
	},
	{
		id: 'brick-calculator',
		addedAt: '2026-12-07',
		// Справочные «сколько кирпичей в 1 м3» и «в 1 м2» закрыты таблицей в
		// BrickCalculatorSeo. Облицовку считают здесь же: это кладка в полкирпича.
		popularity: 510,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Расчёт кирпича онлайн: штуки и поддоны на стены дома, расход на 1 м² и в 1 м³ кладки для одинарного, полуторного и двойного кирпича, с проёмами и швом.'
	},
	{
		id: 'reaction-test',
		popularity: 690,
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
		recommendedTools: ['typing-speed-test', 'keyboard-test'],
		difficulty: 'beginner',
		tags: ['reaction', 'test', 'реакция', 'скорость реакции', 'click'],
		metaTitle: 'Тест на реакцию онлайн - проверить скорость в мс',
		updatedAt: '2026-12-28',
		metaDescription:
			'Тест на реакцию онлайн: дождитесь зелёного сигнала и кликните как можно быстрее. 5 раундов, результат в миллисекундах, средний и лучший показатель.'
	},
	{
		id: 'random-movie-generator',
		popularity: 960,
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
		updatedAt: '2026-12-28'
	},
	{
		id: 'typing-speed-test',
		popularity: 540,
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
		recommendedTools: ['keyboard-test', 'reaction-test'],
		difficulty: 'beginner',
		tags: ['typing', 'speed', 'test', 'скорость печати', 'клавиатура'],
		metaTitle: 'Тест скорости печати онлайн - знаков в минуту',
		updatedAt: '2026-12-29',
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Загрузите фото и выберите ширину сетки. Скачайте мозаику из игральных костей картинкой, скопируйте текст или получите схему для выкладки.'
	},
	{
		id: 'inn-checker',
		// Живого реестра ФНС («чей это ИНН») у нас нет. Проверяем, что номер из
		// договора или платёжки набран без опечатки: это чистая арифметика по приказу
		// МНС, считается на клиенте.
		popularity: 1120,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Проверить ИНН онлайн: контрольная сумма для 10 и 12 цифр, определение региона по первым двум цифрам. Считается в браузере, номер никуда не отправляется.'
	},
	{
		id: 'number-base-converter',
		// Запрос «перевод в двоичную систему» учебный: школьникам и студентам нужен
		// не только ответ, но и разбор по разрядам, без него решение не сдать.
		popularity: 770,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Переведите целое или дробное число в двоичную, восьмеричную или другую систему счисления с основанием от 2 до 36. Посмотрите разбор по разрядам.'
	},
	{
		id: 'average-grade-calculator',
		addedAt: '2026-12-09',
		// Три режима под разные запросы: оценки «с весом» и «за четверть», «средний
		// балл аттестата» и «калькулятор качества знаний и успеваемости» для учителей
		// (режим «Класс»).
		popularity: 730,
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
		updatedAt: '2026-12-28',
		metaDescription:
			'Посчитайте средний балл за четверть с весом оценок и узнайте, сколько пятёрок нужно до цели. Есть расчёт балла аттестата и успеваемости класса.'
	}
]
