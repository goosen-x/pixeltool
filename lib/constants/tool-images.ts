/**
 * Иллюстрации инструментов 1200×800: зодиак, азбука Морзе, цилиндр и круг.
 * Файлы делает scripts/tool-images/ (см. README там же), здесь пути и тексты.
 * Подпись, alt и ImageObject в JSON-LD берутся отсюда, чтобы не разойтись.
 *
 * Модуль без 'use client': его читают и клиентские страницы, и серверные
 * layout и page с JSON-LD.
 */
import type { GeometryPage } from '@/lib/constants/geometry-pages'
import { ELEMENT_NAMES, formatRange, type ZodiacSign } from '@/lib/utils/zodiac'

export const TOOL_IMAGE_WIDTH = 1200
export const TOOL_IMAGE_HEIGHT = 800

export interface ToolImage {
	/** Якорь картинки: и @id в JSON-LD (`<url страницы>#<id>`), и id у figure. */
	id: string
	src: string
	alt: string
	caption: string
}

export const ZODIAC_ALL_IMAGE: ToolImage = {
	id: 'znaki-zodiaka-po-datam',
	src: '/images/tools/zodiac-sign/znaki-zodiaka-po-datam.webp',
	alt: 'Таблица двенадцати знаков зодиака с датами: от Овна (21 марта — 19 апреля) до Рыб (19 февраля — 20 марта)',
	caption:
		'Знаки зодиака по датам рождения. Граница между соседними знаками может сдвигаться на день в зависимости от года'
}

export function zodiacSignImage(sign: ZodiacSign): ToolImage {
	const range = formatRange(sign)
	const element = ELEMENT_NAMES[sign.element].toLowerCase()
	return {
		id: `zodiac-${sign.id}`,
		src: `/images/tools/zodiac-sign/zodiac-${sign.id}.webp`,
		alt: `Знак зодиака ${sign.name}: символ ${sign.symbol}, даты ${range}, стихия ${element}`,
		caption: `${sign.name}: ${range}, стихия ${element}`
	}
}

export const MORSE_RU_IMAGE: ToolImage = {
	id: 'azbuka-morze-russkiy',
	src: '/images/tools/morse-code-translator/azbuka-morze-russkiy.webp',
	alt: 'Азбука Морзе для русского алфавита от А до Я и цифр от 0 до 9: каждая буква с кодом из точек и тире',
	caption:
		'Русская азбука Морзе и цифры. Ё передаётся так же, как Е, одной точкой'
}

export const MORSE_LATIN_IMAGE: ToolImage = {
	id: 'azbuka-morze-latinica',
	src: '/images/tools/morse-code-translator/azbuka-morze-latinica.webp',
	alt: 'Международная азбука Морзе для латинского алфавита от A до Z и цифр от 0 до 9: каждая буква с кодом из точек и тире',
	caption: 'Латинская (международная) азбука Морзе и цифры'
}

/** Картинки подстраниц фигур, ключ `${kind}/${slug}` как в geometry-pages. */
const GEOMETRY_IMAGES: Record<string, ToolImage> = {
	'volume/cilindra': {
		id: 'obem-cilindra',
		src: '/images/tools/volume-calculator/obem-cilindra.webp',
		alt: 'Объём цилиндра по формуле V = π · r² · h: цилиндр диаметром 1 м и высотой 1,2 м вмещает 0,94 м³, это 942 литра',
		caption:
			'V = π · r² · h. Цилиндр диаметром 1 м (r = 0,5 м) и высотой 1,2 м: 0,94 м³, или 942 литра'
	},
	'area/kruga': {
		id: 'ploshchad-kruga',
		src: '/images/tools/area-calculator/ploshchad-kruga.webp',
		alt: 'Площадь круга по формуле S = π · r²: круг радиусом 1,5 м (диаметр 3 м) имеет площадь 7,07 м²',
		caption:
			'S = π · r², или π · d² / 4 через диаметр. Круг радиусом 1,5 м: 7,07 м²'
	}
}

export function geometryPageImage(
	page: Pick<GeometryPage, 'kind' | 'slug'>
): ToolImage | null {
	return GEOMETRY_IMAGES[`${page.kind}/${page.slug}`] ?? null
}

/** Все картинки этого модуля с адресом страницы, на которой они стоят. */
export function allToolImages(
	zodiacSigns: ZodiacSign[]
): { pagePath: string; image: ToolImage }[] {
	return [
		{ pagePath: '/tools/zodiac-sign', image: ZODIAC_ALL_IMAGE },
		...zodiacSigns.map(sign => ({
			pagePath: `/tools/zodiac-sign/${sign.id}`,
			image: zodiacSignImage(sign)
		})),
		{ pagePath: '/tools/morse-code-translator', image: MORSE_RU_IMAGE },
		{ pagePath: '/tools/morse-code-translator', image: MORSE_LATIN_IMAGE },
		...Object.entries(GEOMETRY_IMAGES).map(([key, image]) => {
			const [kind, slug] = key.split('/')
			return {
				pagePath: `/tools/${kind}-calculator/${slug}`,
				image
			}
		})
	]
}

/**
 * ImageObject для JSON-LD, по образцу tv-size/layout.tsx. Ссылку на страницу
 * (isPartOf или вложение в image) добавляет тот, кто вызывает.
 */
export function toolImageObject(
	image: ToolImage,
	baseUrl: string,
	pageUrl: string
) {
	return {
		'@type': 'ImageObject',
		'@id': `${pageUrl}#${image.id}`,
		contentUrl: `${baseUrl}${image.src}`,
		url: `${baseUrl}${image.src}`,
		width: TOOL_IMAGE_WIDTH,
		height: TOOL_IMAGE_HEIGHT,
		encodingFormat: 'image/webp',
		name: image.alt,
		caption: image.caption,
		description: image.alt,
		inLanguage: 'ru',
		creditText: 'PixelTool',
		creator: { '@type': 'Organization', name: 'PixelTool', url: baseUrl },
		copyrightNotice: 'PixelTool'
	}
}
