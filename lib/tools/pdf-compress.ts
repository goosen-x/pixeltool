/**
 * Сжатие PDF в браузере.
 *
 * Способов ровно два, и они не заменяют друг друга — поэтому оба вынесены в
 * интерфейс, а не спрятаны за одной кнопкой «сжать».
 *
 * «Бережно» пересобирает документ: служебные объекты пакуются в потоки,
 * мусор от предыдущих правок не переносится. Текст, ссылки, поиск и выделение
 * остаются как были, но и выигрыш скромный — единицы процентов, а на уже
 * оптимизированном файле и ноль.
 *
 * «Сильно» превращает страницы в JPEG. Так работает большинство
 * онлайн-сжималок, и так получается кратное уменьшение веса — ценой
 * текстового слоя: на такой странице нельзя ни выделить строку, ни найти
 * слово поиском. Но картинка выигрывает только у скана или фотографии:
 * текстовая страница весит единицы килобайт, а её JPEG — сотни. Поэтому
 * решение принимается постранично: страница становится картинкой, только
 * если так она легче, иначе переносится как была, вместе с текстом.
 */

import { loadPdfLib } from './pdf-lib-loader'
import {
	canvasToBlob,
	closePdf,
	openPdf,
	releaseCanvas,
	renderPageToCanvas,
	scaleForDpi
} from './pdf-render'

export type CompressMode = 'lossless' | 'raster'

export interface CompressProgress {
	current: number
	total: number
}

export interface CompressOptions {
	mode: CompressMode
	/** Плотность растеризации, точек на дюйм. Не используется в режиме lossless. */
	dpi: number
	/** Качество JPEG, 0..1. Не используется в режиме lossless. */
	quality: number
	onProgress?: (progress: CompressProgress) => void
	/** Прерывание длинной растеризации, когда человек поменял настройки. */
	signal?: AbortSignal
}

export interface CompressResult {
	bytes: Uint8Array
	pageCount: number
	/** Сколько страниц стало картинками. В бережном режиме всегда 0. */
	rasterizedPages: number
}

type PdfLibModule = typeof import('pdf-lib')
type PdfLibDocument = import('pdf-lib').PDFDocument

/** Что делать со страницей при сборке результата. */
export type PagePlan =
	| { kind: 'keep' }
	| { kind: 'image'; jpeg: Uint8Array; width: number; height: number }

export async function compressPdf(
	source: ArrayBuffer,
	options: CompressOptions
): Promise<CompressResult> {
	try {
		return options.mode === 'lossless'
			? await compressLossless(source, options)
			: await compressByRaster(source, options)
	} catch (cause) {
		throw explainPdfError(cause)
	}
}

/**
 * Перевод ошибок библиотек на человеческий язык.
 *
 * pdfjs и pdf-lib бросают английские технические сообщения вроде
 * «Invalid PDF structure» или «Cannot read properties of undefined». Человеку
 * из них понятно только то, что что-то сломалось. Причин на деле три:
 * пароль, повреждённый файл и нехватка памяти.
 */
export function explainPdfError(cause: unknown): Error {
	if (cause instanceof DOMException && cause.name === 'AbortError') return cause
	const error = cause instanceof Error ? cause : new Error(String(cause))
	if (error instanceof PdfUserError) return error

	const text = `${error.name} ${error.message}`
	if (/password/i.test(text)) {
		return new PdfUserError(
			'Файл защищён паролем на открытие. Откройте его в программе для PDF, сохраните копию без пароля и сожмите её.'
		)
	}
	if (/memory|allocation|array buffer/i.test(text)) {
		return new PdfUserError(
			'Браузеру не хватило памяти. Выберите плотность пониже или закройте лишние вкладки и попробуйте снова.'
		)
	}
	return new PdfUserError(
		'Не получилось прочитать файл: похоже, он повреждён или это не PDF. Проверьте, открывается ли он в программе для просмотра.'
	)
}

/** Ошибка, текст которой уже можно показывать человеку как есть. */
export class PdfUserError extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'PdfUserError'
	}
}

async function compressLossless(
	source: ArrayBuffer,
	options: CompressOptions
): Promise<CompressResult> {
	const { PDFDocument } = await loadPdfLib()
	const document = await PDFDocument.load(source.slice(0), {
		ignoreEncryption: true,
		// Битые ссылки внутри документа — обычное дело у файлов из старых
		// принтеров и сканеров. Строгий разбор отказал бы работать с ними
		// целиком, хотя открываются они нормально.
		throwOnInvalidObject: false
	})

	// Владельческий пароль (запрет печати или копирования) читалки обходят
	// молча, но pdf-lib при пересборке не шифрует данные заново: строки и
	// потоки останутся зашифрованными в документе без ключа, и на выходе
	// получится белиберда. Растровый режим такой файл переживает.
	if (document.isEncrypted) {
		throw new PdfUserError(
			'Файл защищён от изменений, и бережный режим его не пересоберёт. Включите «Сильно»: он работает с такими файлами.'
		)
	}

	options.onProgress?.({ current: 1, total: 1 })

	const bytes = await document.save({ useObjectStreams: true })
	return { bytes, pageCount: document.getPageCount(), rasterizedPages: 0 }
}

async function compressByRaster(
	source: ArrayBuffer,
	options: CompressOptions
): Promise<CompressResult> {
	const pdfLib = await loadPdfLib()
	const original = await loadForCopy(pdfLib, source)
	const pdf = await openPdf(source)
	const scale = scaleForDpi(options.dpi)
	const plans: PagePlan[] = []

	try {
		for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
			if (options.signal?.aborted)
				throw new DOMException('Aborted', 'AbortError')
			options.onProgress?.({ current: pageNumber, total: pdf.numPages })

			const page = await pdf.getPage(pageNumber)
			// Размер страницы в пунктах — при масштабе 1 вьюпорт и есть размер
			// листа, уже с учётом поворота. Новый документ должен повторить его
			// один в один, иначе при печати страницы разъедутся по формату.
			const pageSize = page.getViewport({ scale: 1 })
			const canvas = await renderPageToCanvas(page, scale)

			try {
				const blob = await canvasToBlob(canvas, 'image/jpeg', options.quality)
				const jpeg = new Uint8Array(await blob.arrayBuffer())
				const keptSize = original
					? await measurePageBytes(pdfLib, original, pageNumber - 1)
					: Infinity

				plans.push(
					jpeg.byteLength < keptSize
						? {
								kind: 'image',
								jpeg,
								width: pageSize.width,
								height: pageSize.height
							}
						: { kind: 'keep' }
				)
			} finally {
				releaseCanvas(canvas)
				page.cleanup()
			}
		}
	} finally {
		await closePdf(pdf)
	}

	const bytes = await assembleDocument(pdfLib, original, plans)
	return {
		bytes,
		pageCount: plans.length,
		rasterizedPages: plans.filter(plan => plan.kind === 'image').length
	}
}

/**
 * Исходник для переноса страниц как есть. null — переносить нельзя, и все
 * страницы пойдут картинками: pdf-lib не разобрал файл (pdfjs терпимее и
 * часто открывает то, на чём pdf-lib спотыкается) или файл зашифрован, и
 * перенесённая страница осталась бы зашифрованной без ключа.
 */
async function loadForCopy(
	pdfLib: PdfLibModule,
	source: ArrayBuffer
): Promise<PdfLibDocument | null> {
	try {
		const document = await pdfLib.PDFDocument.load(source.slice(0), {
			ignoreEncryption: true,
			throwOnInvalidObject: false
		})
		return document.isEncrypted ? null : document
	} catch {
		return null
	}
}

/**
 * Сколько весит страница, если перенести её как есть: размер документа из
 * одной этой страницы. Шрифты, общие для нескольких страниц, здесь считаются
 * за каждую, то есть оценка завышена, и ошибка уходит в сторону картинки.
 * На текстовой странице это ничего не меняет: даже со шрифтом она в разы
 * легче своего JPEG.
 */
export async function measurePageBytes(
	pdfLib: PdfLibModule,
	original: PdfLibDocument,
	pageIndex: number
): Promise<number> {
	const single = await pdfLib.PDFDocument.create()
	const [page] = await single.copyPages(original, [pageIndex])
	single.addPage(page)
	const bytes = await single.save({ useObjectStreams: true })
	return bytes.byteLength
}

/**
 * Собирает результат по плану: картинки встают на место своих страниц,
 * остальные страницы переносятся из исходника.
 *
 * Переносимые страницы копируются одним вызовом copyPages, а не по одной:
 * pdf-lib не помнит, что уже копировал между вызовами, и шрифт, общий для
 * двадцати страниц, лёг бы в файл двадцать раз.
 */
export async function assembleDocument(
	pdfLib: PdfLibModule,
	original: PdfLibDocument | null,
	plans: PagePlan[]
): Promise<Uint8Array> {
	const output = await pdfLib.PDFDocument.create()

	const keptIndices = plans.flatMap((plan, index) =>
		plan.kind === 'keep' ? [index] : []
	)
	if (keptIndices.length > 0 && !original) {
		throw new Error('Нет исходника, чтобы перенести страницы как есть')
	}
	const keptPages =
		original && keptIndices.length > 0
			? await output.copyPages(original, keptIndices)
			: []

	let keptCursor = 0
	for (const plan of plans) {
		if (plan.kind === 'keep') {
			output.addPage(keptPages[keptCursor])
			keptCursor += 1
			continue
		}

		const image = await output.embedJpg(plan.jpeg)
		const sheet = output.addPage([plan.width, plan.height])
		sheet.drawImage(image, {
			x: 0,
			y: 0,
			width: plan.width,
			height: plan.height
		})
	}

	return output.save({ useObjectStreams: true })
}
