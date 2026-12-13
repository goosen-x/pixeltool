/**
 * Картинки «Телевизор N дюймов» для страницы tv-size: размеры экрана и
 * расстояние просмотра. Сами файлы делает scripts/tv-size-images/ (см. README
 * там же), здесь только пути и тексты: подписи, alt и JSON-LD берут их отсюда,
 * чтобы числа на странице и в разметке не разошлись с числами на картинке.
 *
 * Модуль без 'use client': его читает и клиентская страница, и серверный
 * layout с JSON-LD.
 */
import {
	getRatio,
	inchesWord,
	screenSize,
	viewingRangeM
} from '@/lib/utils/screen-size'

/** Диагонали, для которых нарисованы картинки. Добавили картинку — допишите. */
export const TV_IMAGE_DIAGONALS = [32, 40, 43, 50, 55, 65, 75, 85] as const

export const TV_IMAGE_WIDTH = 1200
export const TV_IMAGE_HEIGHT = 800

/** Дальше этого картинка «ближайшего» размера уже вводит в заблуждение. */
const NEAREST_TOLERANCE_INCHES = 5

const wide = getRatio('16-9')!

/** 121,8 и 127, без «127,0»: так числа пишутся во всём калькуляторе. */
export const decimal = (v: number) =>
	String(Math.round(v * 10) / 10).replace('.', ',')

/** «32 дюйма», «55 дюймов». */
const inches = (d: number) => `${d} ${inchesWord(d)}`

const range = (r: { min: number; max: number }) =>
	`${decimal(r.min)}–${decimal(r.max)}`

export interface TvImage {
	diagonal: number
	src: string
	alt: string
	caption: string
}

export function tvSizeImage(diagonal: number): TvImage {
	const s = screenSize(diagonal, wide)!
	return {
		diagonal,
		src: `/images/tools/tv-size/televizor-${diagonal}-dyuymov-razmery.webp`,
		alt: `Телевизор ${inches(diagonal)}: ширина экрана ${decimal(s.widthCm)} см, высота ${decimal(s.heightCm)} см, диагональ ${decimal(s.diagonalCm)} см`,
		caption: `${inches(diagonal)}: ${decimal(s.widthCm)} × ${decimal(s.heightCm)} см`
	}
}

export function tvDistanceImage(diagonal: number): TvImage {
	const k4 = range(viewingRangeM(diagonal, true))
	const fhd = range(viewingRangeM(diagonal, false))
	return {
		diagonal,
		src: `/images/tools/tv-size/televizor-${diagonal}-dyuymov-rasstoyanie.webp`,
		alt: `Телевизор ${inches(diagonal)}: смотреть с ${k4} м для 4K и ${fhd} м для Full HD`,
		caption: `${inches(diagonal)}: ${k4} м для 4K, ${fhd} м для Full HD`
	}
}

/**
 * Диагональ с картинкой, ближайшая к введённой, или null, если ближайшая
 * далеко (24 или 98 дюймов: показать 32 или 85 значило бы показать не то).
 */
export function nearestTvImageDiagonal(diagonal: number): number | null {
	if (!Number.isFinite(diagonal) || diagonal <= 0) return null
	const nearest = TV_IMAGE_DIAGONALS.reduce<number>(
		(best, d) =>
			Math.abs(d - diagonal) < Math.abs(best - diagonal) ? d : best,
		TV_IMAGE_DIAGONALS[0]
	)
	return Math.abs(nearest - diagonal) <= NEAREST_TOLERANCE_INCHES
		? nearest
		: null
}
