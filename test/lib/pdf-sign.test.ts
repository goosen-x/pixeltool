import { afterEach, describe, expect, it, vi } from 'vitest'
import { degrees, PDFDocument, PDFPage } from 'pdf-lib'
import { signPdf } from '@/lib/tools/pdf-sign'
import type { Placement } from '@/lib/tools/pdf-stamp'

const png = Uint8Array.from(
	atob(
		'iVBORw0KGgoAAAANSUhEUgAAABQAAAAKCAYAAAC0VX7mAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAGklEQVQokWNgCPj/n6qYYdRAhtEwZBh2yQYA9kPNAAmXLzYAAAAASUVORK5CYII='
	),
	c => c.charCodeAt(0)
).buffer
const images = new Map([[1, { bytes: png, aspect: 2 }]])
const placement: Placement = {
	id: 1,
	imageId: 1,
	kind: 'signature',
	pageNumber: 1,
	x: 0.1,
	y: 0.2,
	width: 0.3
}

afterEach(() => vi.restoreAllMocks())

describe('signPdf', () => {
	// Видимый лист 300×400 с началом в (100, 200). Ожидаемые координаты
	// рассчитаны по углам этой области, независимо от функций размещения.
	it.each([
		[0, 130, 475, 90, 45],
		[90, 220, 240, 120, 60],
		[180, 370, 325, 90, 45],
		[270, 280, 560, 120, 60]
	])(
		'сохраняет положение на обрезанной странице с поворотом %i',
		async (angle, x, y, width, height) => {
			const doc = await PDFDocument.create()
			const page = doc.addPage([600, 800])
			page.setCropBox(100, 200, 300, 400)
			page.setRotation(degrees(angle))
			const draw = vi.spyOn(PDFPage.prototype, 'drawImage')

			const output = await signPdf((await doc.save()).slice().buffer, images, [
				placement
			])

			expect(draw).toHaveBeenCalledWith(expect.anything(), {
				x,
				y,
				width,
				height,
				rotate: degrees(angle)
			})
			const saved = await PDFDocument.load(output)
			expect(saved.getPageCount()).toBe(1)
			expect(saved.getPage(0).getCropBox()).toEqual(page.getCropBox())
			expect(saved.getPage(0).getRotation().angle).toBe(angle)
		}
	)

	it('учитывает ненулевое начало MediaBox без CropBox', async () => {
		const doc = await PDFDocument.create()
		const page = doc.addPage([600, 800])
		page.setMediaBox(-50, 100, 600, 800)
		const draw = vi.spyOn(PDFPage.prototype, 'drawImage')
		await signPdf((await doc.save()).slice().buffer, images, [placement])
		expect(draw).toHaveBeenCalledWith(expect.anything(), {
			x: 10,
			y: 650,
			width: 180,
			height: 90,
			rotate: degrees(0)
		})
	})

	it('обрезает CropBox по границам MediaBox', async () => {
		const doc = await PDFDocument.create()
		const page = doc.addPage([600, 800])
		page.setCropBox(-100, 200, 400, 800)
		const draw = vi.spyOn(PDFPage.prototype, 'drawImage')
		await signPdf((await doc.save()).slice().buffer, images, [placement])
		expect(draw).toHaveBeenCalledWith(expect.anything(), {
			x: 30,
			y: 635,
			width: 90,
			height: 45,
			rotate: degrees(0)
		})
	})

	it('при CropBox вне MediaBox использует весь лист, как PDF.js', async () => {
		const doc = await PDFDocument.create()
		const page = doc.addPage([600, 800])
		page.setCropBox(900, 900, 100, 100)
		const draw = vi.spyOn(PDFPage.prototype, 'drawImage')
		await signPdf((await doc.save()).slice().buffer, images, [placement])
		expect(draw).toHaveBeenCalledWith(expect.anything(), {
			x: 60,
			y: 550,
			width: 180,
			height: 90,
			rotate: degrees(0)
		})
	})
})
