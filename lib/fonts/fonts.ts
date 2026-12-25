import localFont from 'next/font/local'

// Шрифты лежат в репозитории (lib/fonts/files), а не скачиваются с Google Fonts.
// next/font/google тянул их на каждом `next build`: при сбое сети сборка падала
// с module-not-found на [next]/internal/font/google/... (так было 13–15.12.2026),
// и статьи блога не выходили. Теперь сборке сеть для шрифтов не нужна.
//
// Файлы — те же шрифты из github.com/google/fonts (лицензия OFL, тексты в
// files/licenses). Каждый урезан до одного woff2: латиница и кириллица (то, что
// раньше подключалось через subsets), плюс греческий (π, α, Δ в формулах и
// статьях) и знак ₽. Как сделаны (fonttools):
//   fonttools varLib.instancer Inter[opsz,wght].ttf opsz=14 wght=400:900
//     (opsz=14 — как отдаёт Google)
//   fonttools varLib.instancer RobotoCondensed[wght].ttf wght=700
//   pyftsubset <font>.ttf --unicodes=<latin>,<cyrillic>,<greek>,U+20BD \
//     --layout-features='*' --no-hinting --flavor=woff2
// Диапазоны latin/cyrillic/greek — те же unicode-range, что в CSS Google Fonts.
// У Anton только латиница, как и раньше.
//
// Inter, Onest и Geist Mono предзагружаются на каждой странице, поэтому урезаны
// сильнее: насыщенность 400–900 (тоньше обычного на сайте ничего нет) и вместо
// '*' только то, что реально включено, —
//   --layout-features=kern,liga,clig,calt,ccmp,locl,mark,mkmk,rlig,rclt,rvrn,tnum
// Стилистические наборы ss01–08, cv01–13, дроби и индексы — это 28% файла Inter.
// Понадобится font-light или font-feature-settings — файл надо пересобрать.

export const interFont = localFont({
	src: [
		{
			path: './files/Inter-Variable.woff2',
			weight: '400 900',
			style: 'normal'
		}
	],
	variable: '--font-inter',
	display: 'swap'
})

// Anton нужен только декоративным цифрам флип-часов (.digit-* в globals.css,
// components/ui/flip-clock*.tsx). preload: false — иначе файл тянулся бы на
// всех страницах сайта, хотя часы есть на единицах из них: без preload
// браузер скачает шрифт только там, где правило реально применилось.
export const antonFont = localFont({
	src: [
		{
			path: './files/Anton-Regular.woff2',
			weight: '400',
			style: 'normal'
		}
	],
	variable: '--font-anton',
	display: 'swap',
	preload: false
})

// Шрифт заголовков. Кириллица родная (рисовалась вместе с латиницей, а не
// адаптировалась) — важно, потому что заголовки у нас русские. Подключается
// через --font-heading в globals.css.
export const onestFont = localFont({
	src: [
		{
			path: './files/Onest-Variable.woff2',
			weight: '400 900',
			style: 'normal'
		}
	],
	variable: '--font-onest',
	display: 'swap'
})

// Моноширинный. Раньше его не было вовсе: font-mono отдавался системному
// шрифту, то есть на macOS SF Mono, на Windows Consolas, на Android Droid Sans
// Mono — три разных начертания и ни одно не связано с типографикой сайта.
// Geist Mono взят под Inter: та же высота строчных, поэтому моно-текст в
// бейджах и ячейках садится вровень с обычным, а не выпрыгивает крупнее.
// Кириллица нужна — в моноширинном у нас идут русские плейсхолдеры и inline-код.
export const geistMonoFont = localFont({
	src: [
		{
			path: './files/GeistMono-Variable.woff2',
			weight: '400 900',
			style: 'normal'
		}
	],
	variable: '--font-geist-mono',
	display: 'swap'
})

// Жирный гротеск-конденс под автомобильные номера (.plate-font в
// globals.css, car-region-codes/page.tsx). Официальный ГОСТовский ЖР5 не
// распространяется со свободной лицензией — этот шрифт лишь визуально
// близкий аналог. preload: false — используется только на одном тул-виджете.
export const robotoCondensedFont = localFont({
	src: [
		{
			path: './files/RobotoCondensed-Bold.woff2',
			weight: '700',
			style: 'normal'
		}
	],
	variable: '--font-plate',
	display: 'swap',
	preload: false
})
