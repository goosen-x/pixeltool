import { describe, it, expect } from 'vitest'
import * as pdfLib from 'pdf-lib'
import { PDFDocument, StandardFonts } from 'pdf-lib'
import sharp from 'sharp'
import {
	assembleDocument,
	compressPdf,
	explainPdfError,
	measurePageBytes,
	PdfUserError,
	type PagePlan
} from '@/lib/tools/pdf-compress'

/** Текстовый документ: страницы разной ширины, чтобы видеть их порядок. */
async function makeTextPdf(widths: number[]): Promise<PDFDocument> {
	const document = await PDFDocument.create()
	const font = await document.embedFont(StandardFonts.Helvetica)
	for (const width of widths) {
		const page = document.addPage([width, 800])
		page.drawText(`Page ${width}`, {
			x: 20,
			y: 700,
			size: 12,
			font
		})
	}
	return document
}

async function makeJpeg(): Promise<Uint8Array> {
	const buffer = await sharp({
		create: { width: 40, height: 60, channels: 3, background: '#888' }
	})
		.jpeg()
		.toBuffer()
	return new Uint8Array(buffer)
}

async function pageWidths(bytes: Uint8Array): Promise<number[]> {
	const document = await PDFDocument.load(bytes)
	return document.getPages().map(page => Math.round(page.getWidth()))
}

describe('assembleDocument', () => {
	it('ставит картинки на место своих страниц, остальные переносит', async () => {
		const original = await makeTextPdf([300, 400, 500])
		const jpeg = await makeJpeg()
		const plans: PagePlan[] = [
			{ kind: 'keep' },
			{ kind: 'image', jpeg, width: 777, height: 800 },
			{ kind: 'keep' }
		]

		const bytes = await assembleDocument(pdfLib, original, plans)
		expect(await pageWidths(bytes)).toEqual([300, 777, 500])
	})

	it('без исходника собирает документ из одних картинок', async () => {
		const jpeg = await makeJpeg()
		const bytes = await assembleDocument(pdfLib, null, [
			{ kind: 'image', jpeg, width: 100, height: 200 },
			{ kind: 'image', jpeg, width: 150, height: 200 }
		])
		expect(await pageWidths(bytes)).toEqual([100, 150])
	})

	it('без исходника не может перенести страницу как есть', async () => {
		await expect(
			assembleDocument(pdfLib, null, [{ kind: 'keep' }])
		).rejects.toThrow()
	})

	it('общий шрифт переносимых страниц кладёт в файл один раз', async () => {
		const original = await makeTextPdf([300, 300, 300, 300, 300, 300])
		const keepAll: PagePlan[] = original
			.getPageIndices()
			.map(() => ({ kind: 'keep' }))
		const bytes = await assembleDocument(pdfLib, original, keepAll)
		const text = new TextDecoder('latin1').decode(
			await (await PDFDocument.load(bytes)).save({ useObjectStreams: false })
		)
		expect(text.match(/\/BaseFont \/Helvetica/g)).toHaveLength(1)
	})
})

describe('measurePageBytes', () => {
	it('текстовая страница весит единицы килобайт', async () => {
		const original = await makeTextPdf([595])
		const size = await measurePageBytes(pdfLib, original, 0)
		expect(size).toBeGreaterThan(0)
		expect(size).toBeLessThan(5000)
	})
})

describe('compressPdf, бережный режим', () => {
	it('сохраняет страницы и не делает их картинками', async () => {
		const original = await makeTextPdf([300, 400])
		const source = (await original.save()).slice().buffer
		const result = await compressPdf(source, {
			mode: 'lossless',
			dpi: 150,
			quality: 0.7
		})
		expect(result.pageCount).toBe(2)
		expect(result.rasterizedPages).toBe(0)
		expect(await pageWidths(result.bytes)).toEqual([300, 400])
	})

	it('на мусоре вместо PDF отвечает по-русски', async () => {
		const source = new TextEncoder().encode('%PDF-1.4\nне pdf').buffer
		await expect(
			compressPdf(source, { mode: 'lossless', dpi: 150, quality: 0.7 })
		).rejects.toThrow(/повреждён/)
	})
})

describe('explainPdfError', () => {
	it('пароль на открытие', () => {
		const cause = new Error('No password given')
		cause.name = 'PasswordException'
		expect(explainPdfError(cause).message).toMatch(/паролем/)
	})

	it('битая структура', () => {
		expect(
			explainPdfError(new Error('Invalid PDF structure.')).message
		).toMatch(/повреждён/)
	})

	it('нехватка памяти', () => {
		expect(
			explainPdfError(new RangeError('Array buffer allocation failed')).message
		).toMatch(/памяти/)
	})

	it('готовое русское сообщение не трогает', () => {
		const ready = new PdfUserError('Своё сообщение')
		expect(explainPdfError(ready)).toBe(ready)
	})

	it('отмену пропускает как есть', () => {
		const abort = new DOMException('Aborted', 'AbortError')
		expect(explainPdfError(abort)).toBe(abort)
	})
})
