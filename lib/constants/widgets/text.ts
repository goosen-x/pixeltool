import { Widget } from './index'
import {
	Asterisk,
	CaseSensitive,
	EyeOff,
	FileSearch,
	Ellipsis,
	GitCompare,
	Languages,
	Laugh,
	Replace,
	Smile,
	UserPen,
	Volume2,
	WandSparkles
} from 'lucide-react'

export const textWidgets: Widget[] = [
	{
		id: 'special-symbols-picker',
		popularity: 20,
		icon: Asterisk,
		category: 'text',
		translationKey: 'specialSymbolsPicker',
		path: 'special-symbols-picker',
		gradient: 'from-violet-500 to-indigo-600',
		recommendedTools: [
			'password-generator',
			'qr-generator',
			'utm-builder',
			'fancy-text-generator'
		],
		difficulty: 'beginner',
		tags: ['symbols', 'unicode', 'characters', 'copy', 'paste'],
		title: 'Специальные символы',
		description:
			'Стрелки, математические знаки, валюты и другие символы Unicode. Клик по символу копирует его',
		useCase:
			'Скопировать символ, которого нет на клавиатуре, и вставить в текст',
		metaTitle: 'Специальные символы Unicode - копировать в один клик',
		metaDescription:
			'Подборка специальных символов Unicode с копированием в один клик. Стрелки, математические знаки, валюты, эмодзи и другие символы.',
		updatedAt: '2026-08-07'
	},
	{
		id: 'fancy-text-generator',
		// Заголовок начинается с «красивый шрифт», а не со «стилизованный текст»:
		// так это называют люди. Шрифт для ника ищут отдельно, поэтому ник есть и
		// в заголовке, и в FAQ.
		popularity: 1240,
		icon: WandSparkles,
		category: 'text',
		translationKey: 'fancyTextGenerator',
		path: 'fancy-text-generator',
		gradient: 'from-fuchsia-500 to-pink-600',
		recommendedTools: [
			'special-symbols-picker',
			'text-case-converter',
			'password-generator',
			'nickname-generator'
		],
		difficulty: 'beginner',
		tags: ['text', 'unicode', 'fonts', 'style', 'generator', 'nickname'],
		title: 'Красивый шрифт для ника и текста',
		description:
			'Бесплатный генератор красивых шрифтов онлайн. Впишите ник, имя или текст и скопируйте его в нужном Unicode-начертании для соцсетей и игр',
		useCase:
			'Красивый шрифт для ника в играх и соцсетях, стилизация текста для постов, профилей и сообщений',
		metaTitle: 'Красивый шрифт онлайн - для ника, соцсетей и текста',
		metaDescription:
			'Сделайте красивый шрифт для ника или текста бесплатно: жирный, курсив, готика и другие Unicode-стили. Копируйте и вставляйте куда угодно, скачивать шрифты не нужно.',
		updatedAt: '2026-08-17'
	},
	{
		id: 'text-case-converter',
		// Заголовок начинается с «текст заглавными буквами», а не с «конвертер
		// регистра»: так люди называют задачу. «Верхний регистр» и «прописные и
		// строчные буквы» не берём: под ними ищут требования к паролю («пароль
		// должен содержать...»). camelCase и snake_case держим в FAQ и тегах.
		popularity: 460,
		icon: CaseSensitive,
		category: 'text',
		translationKey: 'textCaseConverter',
		path: 'text-case-converter',
		gradient: 'from-indigo-500 to-purple-600',
		title: 'Текст заглавными буквами и регистр текста',
		description:
			'Переведите текст в заглавные буквы, camelCase, snake_case и другие форматы регистра онлайн. Все варианты появляются сразу и копируются одним кликом',
		useCase:
			'Текст заглавными буквами для заголовков и постов, camelCase/snake_case/kebab-case для кода',
		recommendedTools: [
			'text-counter',
			'fancy-text-generator',
			'special-symbols-picker',
			'translit',
			'name-declension'
		],
		difficulty: 'beginner',
		tags: [
			'text',
			'case',
			'converter',
			'uppercase',
			'lowercase',
			'camelCase',
			'snake_case'
		],
		metaTitle: 'Текст заглавными буквами онлайн - конвертер регистра',
		metaDescription:
			'Переведите текст в заглавные буквы, Title Case, camelCase, snake_case, kebab-case и другие форматы регистра онлайн - сразу все варианты, без ввода заново.',
		updatedAt: '2026-12-07'
	},
	{
		id: 'emoji-list',
		// В заголовке «скопировать», а не «список эмодзи»: за этим и приходят.
		// «Все эмодзи» не берём: под этими словами ищут игры и ботов («угадай все
		// по эмодзи»).
		popularity: 630,
		icon: Smile,
		category: 'text',
		translationKey: 'emojiList',
		path: 'emoji-list',
		gradient: 'from-yellow-400 to-orange-500',
		title: 'Эмодзи: скопировать одним кликом',
		description:
			'Просмотрите и скопируйте 1900+ актуальных эмодзи по категориям',
		recommendedTools: [
			'special-symbols-picker',
			'fancy-text-generator',
			'text-emoticons'
		],
		difficulty: 'beginner',
		tags: ['emoji', 'emoticons', 'unicode', 'copy', 'paste', 'symbols'],
		useCase: 'Быстрый поиск и копирование эмодзи для соцсетей и чатов',
		metaTitle: 'Эмодзи скопировать - список по категориям одним кликом',
		metaDescription:
			'Скопировать эмодзи онлайн: более 1900 штук в 7 категориях, включая флаги и сердечки, актуально на Unicode 17.0. Вставка одним кликом, без установки клавиатуры.',
		updatedAt: '2026-08-17'
	},
	{
		id: 'text-emoticons',
		// Заголовок начинается со «смайлики из символов», рядом «каомодзи»: так их
		// и ищут. «Эмотиконы» оставляем как термин пояснения: для массовой
		// аудитории слово слишком техническое.
		popularity: 700,
		icon: Laugh,
		category: 'text',
		translationKey: 'textEmoticons',
		path: 'text-emoticons',
		gradient: 'from-purple-500 to-pink-600',
		title: 'Смайлики из символов и каомодзи',
		description: 'ASCII смайлики и японские каомодзи для чатов',
		recommendedTools: [
			'emoji-list',
			'special-symbols-picker',
			'fancy-text-generator'
		],
		difficulty: 'beginner',
		tags: ['emoticons', 'ascii', 'kaomoji', 'text', 'expressions', 'japanese'],
		useCase:
			'Найти и скопировать смайлик из символов для чата, ника или комментария',
		metaTitle: 'Смайлики из символов и каомодзи - скопировать одним кликом',
		metaDescription:
			'Смайлики из символов и японские каомодзи: милые, грустные, злые. Готовая коллекция для Discord, Steam, Telegram и других чатов. Копирование в один клик.',
		updatedAt: '2026-12-11'
	},
	{
		id: 'text-to-speech',
		// «Читалка текста голосом», а НЕ «озвучить текст»: под озвучкой ждут
		// нейросетевой голос и файл MP3. Тул работает на Speech Synthesis API
		// браузера: голоса системные, аудиофайла нет. Поэтому честно обещаем только
		// чтение вслух.
		popularity: 130,
		icon: Volume2,
		category: 'text',
		translationKey: 'textToSpeech',
		path: 'text-to-speech',
		gradient: 'from-green-500 to-teal-600',
		title: 'Читалка текста голосом',
		description:
			'Прослушайте любой текст голосом браузера, ничего не устанавливая',
		recommendedTools: ['text-counter', 'text-diff', 'special-symbols-picker'],
		difficulty: 'beginner',
		tags: [
			'tts',
			'читалка',
			'чтение вслух',
			'speech',
			'voice',
			'accessibility'
		],
		useCase:
			'Прослушать статью или вычитать свой текст: на слух опечатки и корявые фразы заметны лучше, чем глазами',
		metaTitle: 'Читалка текста голосом онлайн: прослушать в браузере',
		metaDescription:
			'Читалка текста голосом: вставьте текст и прослушайте его голосом браузера. Выбор голоса, скорость и тон, без регистрации и установки программ.',
		updatedAt: '2026-12-16'
	},
	{
		id: 'text-counter',
		popularity: 550,
		icon: FileSearch,
		category: 'text',
		translationKey: 'textCounter',
		path: 'text-counter',
		gradient: 'from-indigo-500 to-purple-600',
		title: 'Счётчик текста',
		description:
			'Считает слова, символы, абзацы и время чтения прямо при вводе',
		useCase: 'Проверить длину поста, статьи или эссе перед публикацией',
		recommendedTools: [
			'text-to-speech',
			'fancy-text-generator',
			'text-case-converter'
		],
		difficulty: 'beginner',
		tags: ['text', 'counter', 'seo', 'words', 'characters', 'social-media'],
		metaTitle: 'Счётчик символов и слов онлайн - с пробелами и без',
		metaDescription:
			'Счётчик символов с пробелами и без, слов и предложений. Показывает, сколько осталось до лимита соцсетей и тегов title и description.',
		updatedAt: '2026-08-17'
	},
	{
		id: 'text-diff',
		// Тул сравнивает вставленный текст, а не файлы Word и PDF, см. секцию в
		// TextDiffToolSeo.
		popularity: 620,
		icon: GitCompare,
		category: 'text',
		translationKey: 'textDiff',
		path: 'text-diff-tool',
		gradient: 'from-purple-500 to-indigo-600',
		title: 'Сравнение текстов',
		description:
			'Вставьте два текста и сразу увидите отличия: удалённое красным, добавленное зелёным, а изменённые слова выделены внутри строки.',
		recommendedTools: [
			'json-tools',
			'text-counter',
			'javascript-syntax-checker'
		],
		difficulty: 'intermediate',
		tags: ['diff', 'compare', 'text', 'code', 'changes'],
		useCase:
			'Найти, что поменялось между двумя версиями кода, договора или статьи',
		// В title «сравнить тексты онлайн» и «два текста», в FAQ вопросы, с
		// которыми приходят: Word и PDF, антиплагиат, приватность.
		metaTitle: 'Сравнить тексты онлайн: найти отличия в двух текстах',
		metaDescription:
			'Сравнить два текста онлайн и найти отличия: изменённые слова подсвечиваются в сплошном тексте, бок о бок или построчно. Без регистрации, тексты не уходят на сервер.',
		updatedAt: '2026-12-23'
	},
	{
		id: 'latin-cyrillic-checker',
		// «Переводчик раскладки» в заголовок не берём: это соседняя задача,
		// перенабор «ghbdtn» → «привет», а не поиск двойников.
		popularity: 380,
		icon: Languages,
		category: 'text',
		translationKey: 'latinCyrillicChecker',
		path: 'latin-cyrillic-checker',
		gradient: 'from-rose-500 to-orange-600',
		title: 'Латиница в кириллице: поиск букв-двойников',
		description:
			'Найдите в тексте буквы, набранные не тем алфавитом: русскую «о» вместо латинской и наоборот. Подсветим и заменим одним нажатием.',
		useCase:
			'Проверить пароль, ник, артикул или строку кода на скрытую подмену букв, из-за которой текст не находится поиском и не совпадает при сравнении',
		recommendedTools: [
			'invisible-character',
			'translit',
			'car-region-codes',
			'text-diff'
		],
		difficulty: 'beginner',
		tags: ['латиница', 'кириллица', 'омоглифы', 'раскладка', 'текст'],
		metaTitle: 'Проверка на латиницу и кириллицу онлайн: найти чужие буквы',
		updatedAt: '2026-12-25',
		metaDescription:
			'Проверка текста на буквы из другого алфавита: находит латинские буквы в русских словах и наоборот, подсвечивает подмену и заменяет её одним нажатием.'
	},
	{
		id: 'invisible-character',
		// Люди хотят скопировать пустой символ для ника или сообщения.
		// «Непечатаемые символы в word» в title/description не идут: это встроенная
		// функция Word. «Невидимый пробел для иллюстрации стим» не про Adobe
		// Illustrator, а про поле названия витрины/скриншота в Steam, см. Seo-блок
		// на странице.
		popularity: 940,
		icon: EyeOff,
		category: 'text',
		translationKey: 'invisibleCharacter',
		path: 'invisible-character',
		gradient: 'from-slate-500 to-zinc-600',
		title: 'Невидимый символ',
		description:
			'Нажмите на площадку, скопируйте невидимый символ и вставьте в имя или сообщение. Здесь же можно проверить, что попало в буфер обмена.',
		useCase:
			'Скопировать невидимый символ для пустого ника в Telegram, Steam, PUBG или ВК',
		recommendedTools: [
			'special-symbols-picker',
			'fancy-text-generator',
			'emoji-list',
			'nickname-generator'
		],
		difficulty: 'beginner',
		tags: ['invisible', 'symbol', 'unicode', 'blank', 'nickname', 'zero-width'],
		metaTitle: 'Невидимый символ для ника, Telegram и Steam - копировать',
		updatedAt: '2026-12-24',
		metaDescription:
			'Скопируйте невидимый символ для имени в Telegram, Steam или игре. Проверка вставки, ручное копирование и запасные варианты, если приложение отклоняет символ.'
	},
	{
		id: 'morse-code-translator',
		popularity: 780,
		icon: Ellipsis,
		category: 'text',
		translationKey: 'morseCodeTranslator',
		path: 'morse-code-translator',
		gradient: 'from-orange-500 to-red-600',
		title: 'Переводчик азбуки Морзе',
		description:
			'Переводите текст в азбуку Морзе и обратно на русском и английском, сигнал можно прослушать.',
		useCase:
			'Перевести текст в код Морзе или расшифровать полученную морзянку на русском или английском языке',
		recommendedTools: [
			'text-case-converter',
			'special-symbols-picker',
			'text-to-speech'
		],
		difficulty: 'beginner',
		tags: ['morse', 'code', 'translator', 'text', 'converter', 'sound'],
		// Голую «азбуку морзе» держит статья /blog/azbuka-morze с полными
		// таблицами, тул целится в переводчик и ссылается на неё за таблицей и
		// историей.
		metaTitle:
			'Переводчик азбуки Морзе онлайн — на русский и обратно, со звуком',
		updatedAt: '2026-12-25',
		metaDescription:
			'Переводчик азбуки Морзе онлайн: текст в точки и тире и обратно, на русском и английском. Расшифровка кода на русский, прослушивание сигнала, без регистрации.'
	},
	{
		id: 'translit',
		// Загранпаспорт, ГОСТ и адрес страницы названы в заголовке по отдельности:
		// таблицы у них разные, и ищут их тоже отдельно. Перевод только с русского
		// на латиницу, обратного нет.
		popularity: 830,
		icon: Replace,
		category: 'text',
		translationKey: 'translit',
		path: 'translit',
		gradient: 'from-sky-500 to-indigo-600',
		title: 'Транслит: русский текст латиницей',
		description:
			'Переведите русский текст, имя или заголовок в латиницу: для загранпаспорта, по ГОСТ 7.79-2000 или для адреса страницы.',
		useCase:
			'Написать имя и фамилию латиницей как в загранпаспорте для билета или анкеты, или сделать из заголовка адрес страницы',
		recommendedTools: [
			'latin-cyrillic-checker',
			'text-case-converter',
			'name-declension',
			'utm-builder'
		],
		difficulty: 'beginner',
		tags: [
			'translit',
			'transliteration',
			'latin',
			'cyrillic',
			'passport',
			'slug',
			'url'
		],
		metaTitle: 'Транслит онлайн: для загранпаспорта, по ГОСТу и для URL',
		updatedAt: '2026-11-24',
		metaDescription:
			'Транслитерация с русского на латиницу по трём схемам: загранпаспорт по таблице МВД, ГОСТ 7.79-2000 и ЧПУ для адреса страницы. Таблица букв рядом.'
	},
	{
		id: 'name-declension',
		// В заголовке «ФИО»: под простым «склонением по падежам» ищут школьную
		// грамматику (существительные, числа), а тул склоняет фамилию, имя и
		// отчество.
		popularity: 990,
		icon: UserPen,
		category: 'text',
		translationKey: 'nameDeclension',
		path: 'name-declension',
		gradient: 'from-violet-500 to-fuchsia-600',
		title: 'Склонение ФИО по падежам',
		description:
			'Просклоняйте фамилию, имя и отчество по всем шести падежам и скопируйте нужную форму для заявления, доверенности или приказа.',
		useCase:
			'Написать «от Ивановой Марии Сергеевны» в заявлении или «выдана Петрову И. И.» в доверенности без ошибки в окончании',
		recommendedTools: ['translit', 'text-case-converter', 'text-counter'],
		difficulty: 'beginner',
		tags: [
			'declension',
			'russian',
			'name',
			'surname',
			'patronymic',
			'grammar',
			'documents'
		],
		metaTitle: 'Склонение ФИО по падежам онлайн: фамилия, имя, отчество',
		updatedAt: '2026-12-17',
		metaDescription:
			'Введите фамилию, имя и отчество и получите все шесть падежей: родительный для заявления, дательный для доверенности. Пол определяется сам, есть инициалы.'
	}
]
