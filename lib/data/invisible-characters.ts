export interface InvisibleCharacter {
	id: string
	name: string
	char: string
	codepoint: string
	worksWell: string
	note: string
	/** Короткая оговорка на кнопке запасного символа. */
	limit?: string
}

/**
 * Реальные юникод-символы, которые люди вставляют в пустые имена и сообщения.
 * У каждого есть пометка, где он обычно проходит проверку.
 */
export const invisibleCharacters: InvisibleCharacter[] = [
	{
		id: 'zwsp',
		name: 'Zero Width Space',
		char: '​',
		codepoint: 'U+200B',
		worksWell: 'Невидимая вставка внутри текста',
		note: 'Самый распространённый вариант — нулевая ширина, между буквами обычного текста незаметен. Имя из одних таких знаков Telegram считает пустым.'
	},
	{
		id: 'braille-blank',
		name: 'Braille Blank',
		char: '⠀',
		codepoint: 'U+2800',
		worksWell: 'Brawl Stars, сообщение в MAX, био в соцсетях',
		note: 'В отличие от zero-width символов это «настоящий» печатный символ, многие поля с проверкой на пустоту его пропускают. Telegram превращает его в пробел.'
	},
	{
		id: 'hangul-filler',
		name: 'Hangul Filler',
		char: 'ㅤ',
		codepoint: 'U+3164',
		worksWell: 'Standoff 2, Free Fire, Instagram, WhatsApp',
		note: 'Технически корейский символ-заполнитель, но рендерится пустым — привычный вариант для игровых ников на мобильных платформах.'
	},
	{
		id: 'choseong-filler',
		name: 'Hangul Choseong Filler',
		char: 'ᅟ',
		codepoint: 'U+115F',
		worksWell: 'Telegram (имя профиля)',
		note: 'Родственник Hangul Filler из того же корейского блока и такой же буквы по категории. Проверен вручную в Telegram.'
	},
	{
		id: 'jungseong-filler',
		name: 'Hangul Jungseong Filler',
		char: 'ᅠ',
		codepoint: 'U+1160',
		worksWell: 'Telegram (имя профиля), сообщение ВКонтакте',
		note: 'Третий заполнитель из корейского блока, проверен вручную в Telegram. Если фильтр знает про U+3164 и U+115F, этот может остаться незамеченным.'
	},
	{
		id: 'zwnj',
		name: 'Zero Width Non-Joiner',
		char: '‌',
		codepoint: 'U+200C',
		worksWell: 'Запасной вариант для текста',
		note: 'С Unicode 15.0 отнесён к ограниченным для идентификаторов, поэтому в никах проходит всё реже. В обычном тексте по-прежнему работает.'
	},
	{
		// В исходнике записан escape-последовательностью намеренно: это
		// комбинирующая метка, и литерал в кавычках визуально прилипал бы к
		// соседнему символу, что превращает правку файла в лотерею.
		id: 'cgj',
		name: 'Combining Grapheme Joiner',
		char: '\u034F',
		codepoint: 'U+034F',
		worksWell: 'Telegram, X (имя профиля)',
		note: 'Проверен вручную в имени профиля Telegram и X. Формально это комбинирующая метка, а не пробел, поэтому фильтры пропускают его там, где режут zero-width символы.'
	},
	{
		// Тоже записан escape-последовательностью: bidi-метка невидима и в
		// редакторе, литерал в кавычках было бы не отличить от пустой строки.
		id: 'alm',
		name: 'Arabic Letter Mark',
		char: '\u061C',
		codepoint: 'U+061C',
		worksWell: 'Telegram (имя профиля)',
		note: 'Проверен вручную в имени профиля Telegram. Служебная метка направления письма: формально та же категория, что у Zero Width Space, но конкретно её фильтры обычно не перечисляют.'
	},
	{
		id: 'zwj',
		name: 'Zero Width Joiner',
		char: '‍',
		codepoint: 'U+200D',
		worksWell: 'iOS (имена папок)',
		note: 'Проверен вручную: подходит для папки без названия на iOS. В никах соцсетей, как и соседний U+200C, чаще фильтруется.'
	},
	{
		// Формально это буква (Letter, а не Format/Mark), а не служебный
		// невидимый символ — но в шрифте Discord рендерится настолько узкой
		// меткой, что визуально сходит за пустоту. Проверено владельцем
		// проекта вручную 23.08.2026.
		id: 'high-hamza',
		name: 'Arabic Letter High Hamza',
		char: 'ٴ',
		codepoint: 'U+0674',
		worksWell: 'Discord (ник и статус)',
		note: 'Проверен вручную в нике и статусе Discord — единственный найденный рабочий вариант там, Braille Blank не подошёл.'
	},
	{
		// Один символ High Hamza в ВК не проходит проверку на минимальную
		// длину имени — а два подряд проходят. Кнопка копирует сразу оба, а
		// не один, чтобы не заставлять человека вставлять дважды вручную.
		id: 'high-hamza-x2',
		name: 'Arabic Letter High Hamza ×2',
		char: 'ٴٴ',
		codepoint: 'U+0674 ×2',
		worksWell: 'ВКонтакте (имя)',
		note: 'Проверено вручную: один символ VK ID не принимает как имя (слишком короткое), два подряд — принимает.'
	},
	{
		// Служебные «теги» U+E0000–U+E007F шрифты не рисуют. На них держатся
		// пустые имена у авторов и комментаторов руководств Steam Community.
		id: 'tag-exclamation-x2',
		name: 'Tag Exclamation Mark ×2',
		char: '\u{E0021}\u{E0021}',
		codepoint: 'U+E0021 ×2',
		worksWell: 'Steam (ник профиля)',
		note: 'Служебный тег Unicode. Telegram такие знаки превращает в обычный пробел.'
	},
	{
		id: 'tag-s',
		name: 'Tag Latin Small Letter S',
		char: '\u{E0073}',
		codepoint: 'U+E0073',
		worksWell: 'CS2 и Dota 2 (через имя Steam)',
		note: 'Такой же служебный тег. Подходит и просто для ника Steam.'
	},
	{
		id: 'thai-mai-chattawa',
		name: 'Thai Character Mai Chattawa',
		char: '\u0E4B',
		codepoint: 'U+0E4B',
		worksWell: 'CS2 и Dota 2 (через имя Steam)',
		note: 'Тайский знак тона. Без буквы рядом может быть виден как бледный пунктирный кружок.',
		limit: 'бывает виден кружок'
	},
	{
		id: 'thai-sara-u',
		name: 'Thai Character Sara U',
		char: '\u0E38',
		codepoint: 'U+0E38',
		worksWell: 'Steam (ник профиля)',
		note: 'Тайская гласная, которая пишется под буквой. Без буквы может быть видна как бледный пунктирный кружок.',
		limit: 'бывает виден кружок'
	},
	{
		id: 'thai-maitaikhu',
		name: 'Thai Character Maitaikhu',
		char: '\u0E47',
		codepoint: 'U+0E47',
		worksWell: 'Steam (ник профиля)',
		note: 'Тайский надстрочный знак. Без буквы может быть виден как бледный пунктирный кружок.',
		limit: 'бывает виден кружок'
	},
	{
		id: 'arabic-kasra',
		name: 'Arabic Kasra Isolated Form',
		char: '\uFE7A',
		codepoint: 'U+FE7A',
		worksWell: 'Discord (отображаемое имя)',
		note: 'Арабская огласовка. В приложении на телефоне может быть видна маленькая черта.',
		limit: 'бывает видна чёрточка'
	},
	{
		id: 'khmer-inherent-aa',
		name: 'Khmer Vowel Inherent Aa',
		char: '\u17B5',
		codepoint: 'U+17B5',
		worksWell: 'Discord (ник на сервере)',
		note: 'Подходит только для ника на отдельном сервере, не для отображаемого имени.',
		limit: 'только ник на сервере'
	},
	{
		id: 'braille-blank-x2',
		name: 'Braille Blank ×2',
		char: '\u2800\u2800',
		codepoint: 'U+2800 ×2',
		worksWell: 'Brawl Stars',
		note: 'Имя в Brawl Stars не короче двух знаков, поэтому копируются сразу два.'
	},
	{
		id: 'hangul-filler-x2',
		name: 'Hangul Filler ×2',
		char: '\u3164\u3164',
		codepoint: 'U+3164 ×2',
		worksWell: 'Brawl Stars (запасной)',
		note: 'Два заполнителя подряд для полей, где имя не короче двух знаков.'
	},
	{
		id: 'nbsp',
		name: 'No-Break Space',
		char: '\u00A0',
		codepoint: 'U+00A0',
		worksWell: 'Free Fire (пробел между словами)',
		note: 'Неразрывный пробел. Годится только между видимыми буквами, имя из одних таких пробелов обычно не принимают.'
	},
	{
		// Не невидимый символ, а обычная буква: её нет в шрифте PUBG Mobile,
		// поэтому в игре на её месте остаётся промежуток.
		id: 'i-macron',
		name: 'Ī (I with Macron)',
		char: '\u012A',
		codepoint: 'U+012A',
		worksWell: 'PUBG Mobile (пробел между словами)',
		note: 'На клавиатуре и на сайте буква видна, в игре на её месте пустота.'
	},
	{
		id: 'e-macron',
		name: 'Ē (E with Macron)',
		char: '\u0112',
		codepoint: 'U+0112',
		worksWell: 'PUBG Mobile (пробел между словами)',
		note: 'Запасная буква с той же особенностью.'
	},
	{
		id: 'madout-mix',
		name: 'набор пустых знаков',
		char: '\u061D\u061D\u0605\u061D \u061D\u061D\u061D \u061D\u0605\u061D\u061D',
		codepoint: 'U+061D и U+0605',
		worksWell: 'MadOut 2',
		note: 'Арабские служебные знаки. В браузере видны, в игре нет.'
	},
	{
		id: 'pubg-mix',
		name: 'набор пустых знаков',
		char: '\u3164\uFFA0\u3164\u3164\uFFA0\u3164\uFFA0',
		codepoint: 'U+3164 и U+FFA0',
		worksWell: 'PUBG Mobile (пустой ник)',
		note: 'Ник в игре не должен повторяться, а один заполнитель давно занят.'
	}
]

export type InvisibleSectionId =
	| 'profile'
	| 'message'
	| 'game'
	| 'gap'
	| 'blocked'

export interface InvisibleSection {
	id: InvisibleSectionId
	title: string
	/** Одна фраза под заголовком, если без неё непонятно, что делать. */
	hint?: string
}

/** Разделы списка в том порядке, в котором они идут на странице. */
export const INVISIBLE_SECTIONS: InvisibleSection[] = [
	{ id: 'profile', title: 'Имя в соцсетях и мессенджерах' },
	{
		id: 'message',
		title: 'Пустое сообщение',
		hint: 'Вставьте символ в поле сообщения и отправьте.'
	},
	{ id: 'game', title: 'Ник в играх' },
	{
		id: 'gap',
		title: 'Пробел внутри ника',
		hint: 'Для игр, которые не принимают обычный пробел.'
	},
	{ id: 'blocked', title: 'Где пустое имя не пройдёт' }
]

/**
 * Набор вместо одного символа: в играх, где ник не должен повторяться,
 * готовая строка окажется занятой после первого же посетителя, поэтому её
 * собираем заново при каждом копировании.
 */
export interface InvisibleMix {
	/** Знак, который должен встречаться чаще, повторите в списке. */
	chars: string[]
	min: number
	max: number
	/** Сколько обычных пробелов поставить внутри, по одному в разных местах. */
	spaces?: number
}

export interface InvisiblePlatform {
	id: string
	section: InvisibleSectionId
	name: string
	/** Где именно на платформе символ проходит: ник, статус, био. */
	field: string
	/**
	 * id символа из invisibleCharacters выше. Пусто, если площадка вырезает
	 * невидимые символы и копировать нечего.
	 */
	charId?: string
	/** Насколько надёжны данные, расшифровка в комментарии ниже. */
	confidence: 'verified' | 'sources' | 'thin'
	/** Известное ограничение, если есть. */
	caveat?: string
	/** Свой список запасных, если общий порядок здесь не годится. */
	fallbackIds?: string[]
	mix?: InvisibleMix
	/** Почему символ не пройдёт. Только у площадок без charId. */
	blockedReason?: string
	/**
	 * Под каким именем копятся голоса. Нужен, когда основной символ сменили:
	 * оценки прежнего символа к новому не относятся.
	 */
	feedbackId?: string
}

/**
 * Какой символ пробовать первым на конкретной площадке.
 *
 * Почти везде первым идёт Hangul Filler: для валидатора это буква, а не пробел
 * и не служебный символ, поэтому фильтры пропускают его чаще остальных.
 * Zero-width группа наоборот попадает под типовые регулярки, а Discord прямо
 * пишет об их фильтрации в документации API.
 *
 * confidence честно отражает происхождение данных: 'verified' — проверено
 * вручную, 'sources' — сходятся несколько источников, 'thin' — данных мало.
 */
export const invisiblePlatforms: InvisiblePlatform[] = [
	{
		// Проверено владельцем проекта 23.08.2026 в имени профиля. Запасные
		// подобраны по открытому коду Telegram (TDLib, td/telegram/misc.cpp):
		// U+2800 он превращает в пробел, U+200B считает пустым местом, поэтому
		// их здесь нет.
		id: 'telegram',
		section: 'profile',
		name: 'Telegram',
		field: 'имя профиля',
		charId: 'cgj',
		confidence: 'verified',
		caveat: 'В @username не проходит: фильтр на стороне сервера',
		fallbackIds: ['hangul-filler', 'choseong-filler', 'jungseong-filler', 'alm']
	},
	{
		// Проверено владельцем проекта 23.08.2026: один High Hamza VK ID не
		// принимает как имя (слишком короткое), а два подряд — принимает.
		id: 'vk',
		section: 'profile',
		name: 'ВКонтакте',
		field: 'имя',
		charId: 'high-hamza-x2',
		confidence: 'verified',
		caveat: 'Это две буквы хамза. В некоторых шрифтах видны маленькие знаки'
	},
	{
		id: 'instagram',
		section: 'profile',
		name: 'Instagram',
		field: 'био и подписи',
		charId: 'hangul-filler',
		confidence: 'sources',
		caveat: 'В @username невидимые символы не проходят'
	},
	{
		id: 'whatsapp',
		section: 'profile',
		name: 'WhatsApp',
		field: 'статус',
		charId: 'hangul-filler',
		confidence: 'sources'
	},
	{
		id: 'ios',
		section: 'profile',
		name: 'iOS (название папки)',
		field: 'имя папки',
		charId: 'zwj',
		confidence: 'verified'
	},
	{
		id: 'tiktok',
		section: 'profile',
		name: 'TikTok',
		field: 'ник и био',
		charId: 'hangul-filler',
		confidence: 'thin',
		caveat: 'Проходит не у всех, держите запасные символы под рукой'
	},
	{
		// Проверено владельцем проекта 23.08.2026 в имени профиля. Про текст
		// постов данных нет, поэтому поле сузили до проверенного.
		id: 'x',
		section: 'profile',
		name: 'X (Twitter)',
		field: 'имя профиля',
		charId: 'cgj',
		confidence: 'verified'
	},
	{
		// Владелец проекта проверил вручную 23.08.2026: Braille Blank не
		// проходит, а Arabic Letter High Hamza — проходит. По проверке
		// glyphs.cc от 13.11.2026 Discord стирает из отображаемого имени и
		// U+3164, и U+2800, поэтому запасные здесь свои.
		id: 'discord',
		section: 'profile',
		name: 'Discord',
		field: 'ник и статус',
		charId: 'high-hamza',
		confidence: 'verified',
		caveat:
			'Хамза может отображаться как маленький знак: это зависит от шрифта',
		fallbackIds: ['arabic-kasra', 'khmer-inherent-aa']
	},
	{
		// По коду TDLib сообщение из одних U+2800, U+3000 или U+200B считается
		// пустым и не отправляется, а буквы-заполнители проходят.
		id: 'telegram-message',
		section: 'message',
		name: 'Telegram',
		field: 'пустое сообщение',
		charId: 'hangul-filler',
		confidence: 'sources',
		fallbackIds: ['choseong-filler', 'jungseong-filler', 'cgj']
	},
	{
		// Веб-версия MAX обрезает пробелы вплоть до U+3000, эти три знака не
		// трогает. U+2800 сервер принял как подпись кнопки бота (январь 2026),
		// про обычное сообщение отзывов нет.
		id: 'max-message',
		section: 'message',
		name: 'MAX',
		field: 'пустое сообщение',
		charId: 'braille-blank',
		confidence: 'thin',
		caveat: 'Отзывов ещё нет, сначала отправьте себе в «Избранное»',
		fallbackIds: ['hangul-filler', 'jungseong-filler']
	},
	{
		// Единственный снимок пустого сообщения ВК сделан с U+1160, в 2021 году.
		id: 'vk-message',
		section: 'message',
		name: 'ВКонтакте',
		field: 'пустое сообщение',
		charId: 'jungseong-filler',
		confidence: 'thin',
		caveat: 'Последний отзыв за 2021 год, сначала отправьте себе',
		fallbackIds: ['braille-blank', 'hangul-filler']
	},
	{
		// С U+3164 пустых имён среди комментаторов руководств Steam Community
		// в декабре 2026 не нашлось, все держатся на служебных тегах.
		id: 'steam',
		section: 'game',
		name: 'Steam',
		field: 'ник профиля',
		charId: 'tag-exclamation-x2',
		confidence: 'sources',
		caveat: 'Valve периодически закрывает конкретные символы обновлениями',
		fallbackIds: ['tag-s', 'thai-sara-u', 'thai-maitaikhu'],
		feedbackId: 'steam-tag'
	},
	{
		// Несколько согласованных гайдов Steam Community называют тот же
		// Hangul Filler для названия витрины/скриншота — отдельное поле от
		// ника профиля, поэтому отдельная строка сразу после обычного Steam.
		id: 'steam-artwork',
		section: 'game',
		name: 'Steam (витрина, иллюстрации)',
		field: 'название скриншота или иллюстрации',
		charId: 'hangul-filler',
		confidence: 'sources'
	},
	{
		// Своего поля имени у обеих игр нет, они показывают имя из Steam.
		// Свежих снимков из матча нет, поэтому просим проверить таблицу счёта.
		id: 'cs2-dota2',
		section: 'game',
		name: 'CS2 и Dota 2',
		field: 'имя профиля Steam',
		charId: 'tag-s',
		confidence: 'thin',
		caveat: 'Ник меняется в Steam. В матче проверьте таблицу счёта',
		fallbackIds: ['tag-exclamation-x2', 'thai-mai-chattawa', 'thai-maitaikhu']
	},
	{
		id: 'pubg',
		section: 'game',
		name: 'PUBG Mobile',
		field: 'игровой ник',
		charId: 'pubg-mix',
		confidence: 'thin',
		caveat: 'Ник занят? Нажмите ещё раз, набор будет другим',
		// Запасных нет нарочно: один заполнитель как ник давно занят.
		fallbackIds: [],
		// Поле вмещает 14 знаков. Длинный набор реже совпадает с чужим ником.
		mix: { chars: ['\u3164', '\uFFA0'], min: 11, max: 14 },
		feedbackId: 'pubg-mix'
	},
	{
		id: 'standoff2',
		section: 'game',
		name: 'Standoff 2',
		field: 'игровой ник',
		charId: 'hangul-filler',
		confidence: 'sources'
	},
	{
		// Знаки взяты из описаний видео игроков за 2022–2026 годы. После
		// обновления 22 (16.12.2026) никто не показал, что пустой ник
		// сохраняется. Поле вмещает 20 знаков.
		id: 'madout2',
		section: 'game',
		name: 'MadOut 2',
		field: 'игровой ник',
		charId: 'madout-mix',
		confidence: 'thin',
		caveat:
			'После декабрьского обновления не проверено. На сайте знаки видны, в игре на их месте пусто. Ник занят? Нажмите ещё раз',
		fallbackIds: [],
		mix: {
			chars: ['\u061D', '\u061D', '\u0605'],
			min: 9,
			max: 14,
			spaces: 3
		}
	},
	{
		id: 'brawl-stars',
		section: 'game',
		name: 'Brawl Stars',
		field: 'имя игрока',
		charId: 'braille-blank-x2',
		confidence: 'thin',
		caveat: 'Есть отзывы с iPhone, для Android подтверждений нет',
		fallbackIds: ['hangul-filler-x2']
	},
	{
		// Игроки набирают Ī и Ē с клавиатуры: в шрифте игры этих букв нет.
		id: 'pubg-gap',
		section: 'gap',
		name: 'PUBG Mobile',
		field: 'пробел внутри ника',
		charId: 'i-macron',
		confidence: 'sources',
		caveat: 'Букву Ī видно на клавиатуре, а в игре вместо неё промежуток',
		fallbackIds: ['e-macron', 'hangul-filler']
	},
	{
		// Источники спорят: видео игрока за август 2026 показывает U+3164,
		// сайты с никами с октября советуют U+00A0. Даём оба.
		id: 'free-fire-gap',
		section: 'gap',
		name: 'Free Fire',
		field: 'пробел внутри ника',
		charId: 'hangul-filler',
		confidence: 'thin',
		caveat: 'Ник не длиннее 12 знаков, символ тоже считается',
		fallbackIds: ['nbsp']
	},
	{
		// help.max.ru, «Как изменить имя в профиле MAX».
		id: 'max-name',
		section: 'blocked',
		name: 'MAX',
		field: 'имя профиля',
		confidence: 'sources',
		blockedReason:
			'В имени разрешены только русские и латинские буквы, дефис и пробел'
	},
	{
		// minecraft.wiki/w/Player: Java Edition, набор знаков ограничен.
		id: 'minecraft',
		section: 'blocked',
		name: 'Minecraft',
		field: 'ник игрока',
		confidence: 'sources',
		blockedReason:
			'Ник от 3 до 16 знаков: латинские буквы, цифры и подчёркивание'
	},
	{
		// 28.12.2026 открытая проверка имён самого Roblox отклонила U+3164,
		// U+2800, U+200B, U+115F, U+0674 и U+E0021, а обычный пробел приняла.
		id: 'roblox',
		section: 'blocked',
		name: 'Roblox',
		field: 'отображаемое имя',
		confidence: 'verified',
		blockedReason:
			'Пустые символы отклоняются. Между словами можно один обычный пробел'
	}
]

/**
 * Символ, который копирует кнопка площадки. Для набора каждый вызов даёт новую
 * строку, для остальных всегда одну и ту же.
 */
export function getPlatformChar(
	platform: InvisiblePlatform,
	random: () => number = Math.random
): string {
	if (platform.mix) return buildInvisibleMix(platform.mix, random)
	return platform.charId ? getInvisibleChar(platform.charId) : ''
}

export function buildInvisibleMix(
	{ chars, min, max, spaces = 0 }: InvisibleMix,
	random: () => number = Math.random
): string {
	const below = (limit: number) => Math.floor(random() * limit)
	const parts = Array.from(
		{ length: min + below(max - min + 1) },
		() => chars[below(chars.length)]
	)
	// Пробел только между знаками и не два подряд: по краям игра его обрежет.
	const places = parts.slice(1).map((_, index) => index + 1)
	for (let i = 0; i < spaces && places.length > 0; i++) {
		const [place] = places.splice(below(places.length), 1)
		parts[place] = ` ${parts[place]}`
	}
	return parts.join('')
}

/**
 * Ник, в котором обычные пробелы заменены символом площадки. Если пробелов
 * внутри нет, отдаём сам символ: его вставят между словами вручную.
 */
export function fillNickGap(nick: string, char: string): string {
	const words = nick.trim().split(/\s+/).filter(Boolean)
	return words.length > 1 ? words.join(char) : char
}

export function getInvisibleChar(charId: string): string {
	return invisibleCharacters.find(c => c.id === charId)?.char ?? ''
}

/**
 * В каком порядке предлагать замену, если основной символ площадки не прошёл.
 * Сначала буквы-заполнители (их валидаторы режут реже всего), потом пустой
 * знак Брайля и узкая хамза, в конце служебные символы нулевой ширины, которые
 * фильтруют чаще остальных. Одного символа на площадку мало: если он не прошёл,
 * человеку остаётся только каталог из 68 английских названий.
 */
const FALLBACK_ORDER = [
	'hangul-filler',
	'braille-blank',
	'choseong-filler',
	'jungseong-filler',
	'high-hamza',
	'cgj',
	'alm',
	'zwsp'
]

/** Сколько запасных символов показывать под площадкой. */
export const FALLBACK_LIMIT = 4

/**
 * Запасные символы для площадки: без того, что уже стоит основным. Свой список
 * площадки (fallbackIds) важнее общего порядка. Для ВК
 * основной символ сдвоенный (одиночный не проходит проверку длины имени),
 * поэтому и запасные там отдаются парами.
 */
export function getFallbackChars(platformId: string): InvisibleCharacter[] {
	const platform = invisiblePlatforms.find(p => p.id === platformId)
	if (!platform?.charId) return []

	if (platform.fallbackIds) {
		return platform.fallbackIds
			.map(id => invisibleCharacters.find(c => c.id === id))
			.filter((c): c is InvisibleCharacter => Boolean(c))
	}

	const doubled = platform.charId === 'high-hamza-x2'
	const primaryBase = doubled ? 'high-hamza' : platform.charId

	return FALLBACK_ORDER.filter(id => id !== primaryBase)
		.map(id => invisibleCharacters.find(c => c.id === id))
		.filter((c): c is InvisibleCharacter => Boolean(c))
		.slice(0, FALLBACK_LIMIT)
		.map(c =>
			doubled
				? {
						...c,
						id: `${c.id}-x2`,
						name: `${c.name} ×2`,
						char: c.char.repeat(2),
						codepoint: `${c.codepoint} ×2`
					}
				: c
		)
}

export type InvisibleGroup = 'space' | 'zerowidth' | 'bidi' | 'filler' | 'other'

export interface CatalogEntry {
	codepoint: string
	name: string
	char: string
	/** Категория Unicode: по ней обычно и написан фильтр площадки. */
	category: string
	group: InvisibleGroup
}

export const INVISIBLE_GROUPS: Record<InvisibleGroup, string> = {
	space: 'Пробелы разной ширины',
	zerowidth: 'Нулевой ширины и служебные',
	bidi: 'Метки направления письма',
	filler: 'Заполнители и пустые знаки',
	other: 'Прочие невидимые'
}

/**
 * Полный каталог невидимых символов: 68 штук.
 *
 * Сюда не вошли незанятый кодпоинт U+2065, управляющие символы (табуляция,
 * перевод строки и соседи: в однострочном поле имени они не невидимые, а
 * ломающие) и печатные глифы вроде нот и египетского иероглифа, которые
 * прекрасно видны. Имена взяты из базы Unicode.
 *
 * Символы записаны escape-последовательностями намеренно: литералы невидимы в
 * редакторе, и любая правка файла превращалась бы в угадайку.
 */
export const invisibleCharacterCatalog: CatalogEntry[] = [
	{
		codepoint: 'U+00A0',
		name: 'No-Break Space',
		char: '\u00A0',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+1680',
		name: 'Ogham Space Mark',
		char: '\u1680',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2000',
		name: 'En Quad',
		char: '\u2000',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2001',
		name: 'Em Quad',
		char: '\u2001',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2002',
		name: 'En Space',
		char: '\u2002',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2003',
		name: 'Em Space',
		char: '\u2003',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2004',
		name: 'Three-Per-Em Space',
		char: '\u2004',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2005',
		name: 'Four-Per-Em Space',
		char: '\u2005',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2006',
		name: 'Six-Per-Em Space',
		char: '\u2006',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2007',
		name: 'Figure Space',
		char: '\u2007',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2008',
		name: 'Punctuation Space',
		char: '\u2008',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+2009',
		name: 'Thin Space',
		char: '\u2009',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+200A',
		name: 'Hair Space',
		char: '\u200A',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+202F',
		name: 'Narrow No-Break Space',
		char: '\u202F',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+205F',
		name: 'Medium Mathematical Space',
		char: '\u205F',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+3000',
		name: 'Ideographic Space',
		char: '\u3000',
		category: 'Zs',
		group: 'space'
	},
	{
		codepoint: 'U+00AD',
		name: 'Soft Hyphen',
		char: '\u00AD',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+180E',
		name: 'Mongolian Vowel Separator',
		char: '\u180E',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+200B',
		name: 'Zero Width Space',
		char: '\u200B',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+200C',
		name: 'Zero Width Non-Joiner',
		char: '\u200C',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+200D',
		name: 'Zero Width Joiner',
		char: '\u200D',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+2060',
		name: 'Word Joiner',
		char: '\u2060',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+2061',
		name: 'Function Application',
		char: '\u2061',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+2062',
		name: 'Invisible Times',
		char: '\u2062',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+2063',
		name: 'Invisible Separator',
		char: '\u2063',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+2064',
		name: 'Invisible Plus',
		char: '\u2064',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+FEFF',
		name: 'Zero Width No-Break Space',
		char: '\uFEFF',
		category: 'Cf',
		group: 'zerowidth'
	},
	{
		codepoint: 'U+061C',
		name: 'Arabic Letter Mark',
		char: '\u061C',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+200E',
		name: 'Left-To-Right Mark',
		char: '\u200E',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+200F',
		name: 'Right-To-Left Mark',
		char: '\u200F',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+202A',
		name: 'Left-To-Right Embedding',
		char: '\u202A',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+202B',
		name: 'Right-To-Left Embedding',
		char: '\u202B',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+202C',
		name: 'Pop Directional Formatting',
		char: '\u202C',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+202D',
		name: 'Left-To-Right Override',
		char: '\u202D',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+202E',
		name: 'Right-To-Left Override',
		char: '\u202E',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+2066',
		name: 'Left-To-Right Isolate',
		char: '\u2066',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+2067',
		name: 'Right-To-Left Isolate',
		char: '\u2067',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+2068',
		name: 'First Strong Isolate',
		char: '\u2068',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+2069',
		name: 'Pop Directional Isolate',
		char: '\u2069',
		category: 'Cf',
		group: 'bidi'
	},
	{
		codepoint: 'U+115F',
		name: 'Hangul Choseong Filler',
		char: '\u115F',
		category: 'Lo',
		group: 'filler'
	},
	{
		codepoint: 'U+1160',
		name: 'Hangul Jungseong Filler',
		char: '\u1160',
		category: 'Lo',
		group: 'filler'
	},
	{
		codepoint: 'U+17B4',
		name: 'Khmer Vowel Inherent Aq',
		char: '\u17B4',
		category: 'Mn',
		group: 'filler'
	},
	{
		codepoint: 'U+17B5',
		name: 'Khmer Vowel Inherent Aa',
		char: '\u17B5',
		category: 'Mn',
		group: 'filler'
	},
	{
		codepoint: 'U+2800',
		name: 'Braille Pattern Blank',
		char: '\u2800',
		category: 'So',
		group: 'filler'
	},
	{
		codepoint: 'U+3164',
		name: 'Hangul Filler',
		char: '\u3164',
		category: 'Lo',
		group: 'filler'
	},
	{
		codepoint: 'U+FFA0',
		name: 'Halfwidth Hangul Filler',
		char: '\uFFA0',
		category: 'Lo',
		group: 'filler'
	},
	{
		codepoint: 'U+0020',
		name: 'Space',
		char: '\u0020',
		category: 'Zs',
		group: 'other'
	},
	{
		codepoint: 'U+034F',
		name: 'Combining Grapheme Joiner',
		char: '\u034F',
		category: 'Mn',
		group: 'other'
	},
	{
		codepoint: 'U+180B',
		name: 'Mongolian Free Variation Selector One',
		char: '\u180B',
		category: 'Mn',
		group: 'other'
	},
	{
		codepoint: 'U+180C',
		name: 'Mongolian Free Variation Selector Two',
		char: '\u180C',
		category: 'Mn',
		group: 'other'
	},
	{
		codepoint: 'U+180D',
		name: 'Mongolian Free Variation Selector Three',
		char: '\u180D',
		category: 'Mn',
		group: 'other'
	},
	{
		codepoint: 'U+206A',
		name: 'Inhibit Symmetric Swapping',
		char: '\u206A',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+206B',
		name: 'Activate Symmetric Swapping',
		char: '\u206B',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+206C',
		name: 'Inhibit Arabic Form Shaping',
		char: '\u206C',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+206D',
		name: 'Activate Arabic Form Shaping',
		char: '\u206D',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+206E',
		name: 'National Digit Shapes',
		char: '\u206E',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+206F',
		name: 'Nominal Digit Shapes',
		char: '\u206F',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+FFF9',
		name: 'Interlinear Annotation Anchor',
		char: '\uFFF9',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+FFFA',
		name: 'Interlinear Annotation Separator',
		char: '\uFFFA',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+FFFB',
		name: 'Interlinear Annotation Terminator',
		char: '\uFFFB',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D173',
		name: 'Musical Symbol Begin Beam',
		char: '\u{1D173}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D174',
		name: 'Musical Symbol End Beam',
		char: '\u{1D174}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D175',
		name: 'Musical Symbol Begin Tie',
		char: '\u{1D175}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D176',
		name: 'Musical Symbol End Tie',
		char: '\u{1D176}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D177',
		name: 'Musical Symbol Begin Slur',
		char: '\u{1D177}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D178',
		name: 'Musical Symbol End Slur',
		char: '\u{1D178}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D179',
		name: 'Musical Symbol Begin Phrase',
		char: '\u{1D179}',
		category: 'Cf',
		group: 'other'
	},
	{
		codepoint: 'U+1D17A',
		name: 'Musical Symbol End Phrase',
		char: '\u{1D17A}',
		category: 'Cf',
		group: 'other'
	}
]
