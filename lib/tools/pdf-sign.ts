/**
 * Сборка подписанного документа: врисовывает подготовленные картинки в
 * страницы исходного PDF.
 *
 * Страницы не перерисовываются — картинка добавляется поверх существующего
 * содержимого. Текст остаётся текстом, поиск работает, вес документа растёт
 * ровно на вес самих картинок.
 */

import { loadPdfLib } from './pdf-lib-loader'
import {
	toPdfPlacement,
	toVisualRect,
	visualPageSize,
	type PageRotation,
	type Placement
} from './pdf-stamp'

export interface StampImage {
	/** PNG с прозрачностью. */
	bytes: ArrayBuffer
	/** Отношение ширины к высоте — из него считается высота на странице. */
	aspect: number
}

/**
 * Флаг поворота может прийти любым кратным 90 — в том числе отрицательным
 * или больше полного оборота, спецификация этого не запрещает. Приводим к
 * четырём случаям, которые умеет разбирать `toPdfPlacement`.
 */
export function normalizeRotation(angle: number): PageRotation {
	const normalized = (((Math.round(angle / 90) * 90) % 360) + 360) % 360
	return normalized as PageRotation
}

export async function signPdf(
	source: ArrayBuffer,
	images: Map<number, StampImage>,
	placements: Placement[]
): Promise<Uint8Array> {
	if (placements.length === 0) {
		throw new Error('Добавьте подпись или печать на страницу')
	}

	const { PDFDocument, degrees } = await loadPdfLib()
	const document = await PDFDocument.load(source.slice(0), {
		ignoreEncryption: true,
		throwOnInvalidObject: false
	})

	// Каждая картинка встраивается один раз, даже если её поставили на десять
	// страниц: иначе документ распух бы кратно числу подписей.
	const embedded = new Map<
		number,
		Awaited<ReturnType<typeof document.embedPng>>
	>()

	for (const placement of placements) {
		const image = images.get(placement.imageId)
		if (!image) continue

		if (!embedded.has(placement.imageId)) {
			embedded.set(placement.imageId, await document.embedPng(image.bytes))
		}

		const page = document.getPage(placement.pageNumber - 1)
		// PDF.js показывает пересечение CropBox и MediaBox. Сохраняем в той же
		// области, включая её смещение относительно начала координат PDF.
		const media = page.getMediaBox()
		const crop = page.getCropBox()
		const left = Math.max(media.x, crop.x)
		const bottom = Math.max(media.y, crop.y)
		const right = Math.min(media.x + media.width, crop.x + crop.width)
		const top = Math.min(media.y + media.height, crop.y + crop.height)
		const box =
			right > left && top > bottom
				? { x: left, y: bottom, width: right - left, height: top - bottom }
				: media
		const size = { width: box.width, height: box.height }
		const rotation = normalizeRotation(page.getRotation().angle)

		const rect = toVisualRect(
			placement,
			image.aspect,
			visualPageSize(size, rotation)
		)
		const placed = toPdfPlacement(rect, size, rotation)

		page.drawImage(embedded.get(placement.imageId)!, {
			x: box.x + placed.x,
			y: box.y + placed.y,
			width: placed.width,
			height: placed.height,
			rotate: degrees(placed.rotate)
		})
	}

	return document.save({ useObjectStreams: true })
}
