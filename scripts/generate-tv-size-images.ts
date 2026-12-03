#!/usr/bin/env tsx
/**
 * Картинки «Телевизор N дюймов — размеры экрана» для /tools/tv-size.
 * Нужны под Яндекс Картинки по запросам вида «телевизор 55 дюймов размеры
 * в см»: на странице не было своих картинок, индексировалась только
 * og-обложка.
 *
 * Рисуем SVG строкой и растеризуем sharp, без браузера и новых зависимостей.
 * Шрифт — public/fonts/Roboto-Regular.ttf, тот же, что у og-обложек. Чтобы
 * librsvg взял именно его, а не что найдётся в системе, перед загрузкой
 * sharp подкладываем свой fontconfig с папкой public/fonts. Жирное
 * начертание fontconfig синтезирует из Regular.
 *
 * Три варианта оформления (выбираем один для сайта):
 *   a — светлая техническая схема с размерными линиями;
 *   b — тёмный фон в цветах сайта, крупные цифры справа;
 *   c — телевизор на тумбе в масштабе рядом с человеком ростом 175 см.
 *
 * Запуск:
 *   npx tsx scripts/generate-tv-size-images.ts [--variant=a,b,c]
 *     [--sizes=32,40,43,50,55,65,75,85] [--out=<dir>] [--png]
 *
 * По умолчанию пишет все диагонали варианта a в public/images/tools/tv-size/
 * как televizor-<N>-dyuymov-razmery.webp. Если указано несколько вариантов,
 * к имени добавляется префикс варианта: a-55.webp и т. д.
 */
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'

const W = 1200
const H = 800
const QUALITY = 82
const ALL_SIZES = [32, 40, 43, 50, 55, 65, 75, 85]

const FONT = 'Roboto, DejaVu Sans, sans-serif'

/** Цвета сайта: primary из globals.css и квадраты логотипа (public/icon.svg). */
const C = {
	primary: '#3b82f6',
	primaryDark: '#1d4ed8',
	ink: '#0f172a',
	slate: '#1e293b',
	muted: '#64748b',
	line: '#e2e8f0',
	red: '#E84330',
	orange: '#FD850F',
	yellow: '#FFCD00',
	green: '#70C727',
	blue: '#2D96D7'
}

type Variant = 'a' | 'b' | 'c'

interface Dims {
	d: number
	diag: number
	width: number
	height: number
}

/** Стороны экрана 16:9 по диагонали в дюймах, в см. √337 = √(16² + 9²). */
export function tvDims(d: number): Dims {
	const diag = d * 2.54
	const k = Math.sqrt(337)
	return { d, diag, width: (diag * 16) / k, height: (diag * 9) / k }
}

/** 121.76 → «121,8». */
export function cm(v: number): string {
	return (Math.round(v * 10) / 10).toFixed(1).replace('.', ',')
}

/** 32 → «дюйма», 55 → «дюймов», 21 → «дюйм». */
export function inchWord(n: number): string {
	const m10 = n % 10
	const m100 = n % 100
	if (m10 === 1 && m100 !== 11) return 'дюйм'
	if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дюйма'
	return 'дюймов'
}

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * Грубая оценка ширины строки Roboto: ~0,55 кегля на знак, жирный чуть
 * шире. Нужна только чтобы подогнать плашки под текст.
 */
const textW = (s: string, size: number, bold = true) =>
	s.length * size * (bold ? 0.57 : 0.53)

function text(
	x: number,
	y: number,
	s: string,
	o: {
		size: number
		fill: string
		bold?: boolean
		anchor?: 'start' | 'middle' | 'end'
	}
) {
	return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${o.size}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill}" text-anchor="${o.anchor ?? 'start'}">${esc(s)}</text>`
}

/** Наконечник стрелки в точке (x, y), смотрит по углу angle (радианы). */
function arrowHead(
	x: number,
	y: number,
	angle: number,
	size: number,
	fill: string
) {
	const a1 = angle + Math.PI - 0.42
	const a2 = angle + Math.PI + 0.42
	const p = [
		[x, y],
		[x + size * Math.cos(a1), y + size * Math.sin(a1)],
		[x + size * Math.cos(a2), y + size * Math.sin(a2)]
	]
	return `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}"/>`
}

/** Размерная линия со стрелками на обоих концах. */
function dimLine(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	o: { color: string; width: number; head: number; dash?: string }
) {
	const ang = Math.atan2(y2 - y1, x2 - x1)
	// линию укорачиваем на длину наконечника, чтобы острие было чистым
	const sx = x1 + Math.cos(ang) * o.head * 0.8
	const sy = y1 + Math.sin(ang) * o.head * 0.8
	const ex = x2 - Math.cos(ang) * o.head * 0.8
	const ey = y2 - Math.sin(ang) * o.head * 0.8
	return [
		`<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${o.color}" stroke-width="${o.width}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`,
		arrowHead(x2, y2, ang, o.head, o.color),
		arrowHead(x1, y1, ang + Math.PI, o.head, o.color)
	].join('')
}

/** Плашка с текстом по центру (cx, cy). */
function pill(
	cx: number,
	cy: number,
	s: string,
	o: {
		size: number
		fill: string
		color: string
		stroke?: string
		padX?: number
	}
) {
	const padX = o.padX ?? o.size * 0.5
	const w = textW(s, o.size) + padX * 2
	const h = o.size * 1.45
	return [
		`<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}" fill="${o.fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="3"` : ''}/>`,
		text(cx, cy + o.size * 0.36, s, {
			size: o.size,
			fill: o.color,
			bold: true,
			anchor: 'middle'
		})
	].join('')
}

/** Логотип сайта: сетка 3×3 из public/icon.svg. */
function logo(x: number, y: number, size: number) {
	const c = [
		[C.red, C.orange, C.yellow],
		[C.orange, C.yellow, C.green],
		[C.yellow, C.green, C.blue]
	]
	const s = size / 3
	let out = ''
	for (let r = 0; r < 3; r++)
		for (let k = 0; k < 3; k++)
			out += `<rect x="${x + k * s}" y="${y + r * s}" width="${s}" height="${s}" fill="${c[r][k]}"/>`
	return out
}

function footer(color: string, y = 762) {
	return (
		logo(60, y - 22, 27) +
		text(100, y, 'pixeltool.pro · калькулятор любой диагонали', {
			size: 25,
			fill: color
		})
	)
}

const title = (d: number) => `Телевизор ${d} ${inchWord(d)} — размеры экрана`
const diagLabel = (t: Dims) => `${t.d}″ = ${cm(t.diag)} см`

function svgWrap(body: string, defs = '') {
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`
}

/* ---------------------------------------------------------------- A ---- */

/** Светлая техническая схема: сетка-миллиметровка, контур, размерные линии. */
function variantA(d: number): string {
	const t = tvDims(d)
	const sw = 680
	const sh = (sw * 9) / 16
	const bz = 16 // рамка
	const sx = 150
	const sy = 178
	const ex = sx + sw
	const ey = sy + sh

	const defs = `<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${C.line}" stroke-width="1.5"/></pattern>`

	const dimColor = C.primaryDark
	const ext = `stroke="${C.muted}" stroke-width="2" stroke-dasharray="6 6"`

	// ширина: под ножкой
	const wy = ey + bz + 92
	// высота: справа от рамки
	const hx = ex + bz + 46

	const body = [
		`<rect width="${W}" height="${H}" fill="#f8fafc"/>`,
		`<rect width="${W}" height="${H}" fill="url(#grid)"/>`,
		text(60, 92, title(d), { size: 50, fill: C.ink, bold: true }),
		// корпус
		`<rect x="${sx - bz}" y="${sy - bz}" width="${sw + bz * 2}" height="${sh + bz * 2}" rx="12" fill="${C.ink}"/>`,
		`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#dbeafe"/>`,
		// ножка
		`<path d="M${sx + sw / 2 - 40} ${ey + bz} L${sx + sw / 2 + 40} ${ey + bz} L${sx + sw / 2 + 70} ${ey + bz + 30} L${sx + sw / 2 - 70} ${ey + bz + 30} Z" fill="${C.ink}"/>`,
		// выносные линии
		`<line x1="${sx}" y1="${ey + 6}" x2="${sx}" y2="${wy + 22}" ${ext}/>`,
		`<line x1="${ex}" y1="${ey + 6}" x2="${ex}" y2="${wy + 22}" ${ext}/>`,
		`<line x1="${ex + 6}" y1="${sy}" x2="${hx + 22}" y2="${sy}" ${ext}/>`,
		`<line x1="${ex + 6}" y1="${ey}" x2="${hx + 22}" y2="${ey}" ${ext}/>`,
		dimLine(sx, wy, ex, wy, { color: dimColor, width: 4, head: 22 }),
		dimLine(hx, sy, hx, ey, { color: dimColor, width: 4, head: 22 }),
		// диагональ
		dimLine(sx + 6, ey - 6, ex - 6, sy + 6, {
			color: '#ea580c',
			width: 4,
			head: 24,
			dash: '14 9'
		}),
		pill(sx + sw / 2, sy + sh / 2, diagLabel(t), {
			size: 46,
			fill: '#ea580c',
			color: '#fff'
		}),
		// подписи сторон
		pill(sx + sw / 2, wy, `ширина ${cm(t.width)} см`, {
			size: 44,
			fill: '#f8fafc',
			color: dimColor,
			stroke: dimColor
		}),
		text(hx + 26, sy + sh / 2 - 8, 'высота', { size: 30, fill: C.muted }),
		text(hx + 26, sy + sh / 2 + 42, `${cm(t.height)} см`, {
			size: 46,
			fill: dimColor,
			bold: true
		}),
		footer(C.muted)
	].join('')

	return svgWrap(body, defs)
}

/* ---------------------------------------------------------------- B ---- */

/** Тёмный фон как у og-обложек, телевизор слева, крупные цифры справа. */
function variantB(d: number): string {
	const t = tvDims(d)
	const sw = 560
	const sh = (sw * 9) / 16
	const bz = 12
	const sx = 112
	const sy = 232
	const ex = sx + sw
	const ey = sy + sh

	const defs = [
		`<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ink}"/><stop offset="1" stop-color="${C.slate}"/></linearGradient>`,
		`<linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="${C.primary}"/></linearGradient>`
	].join('')

	const accent = '#93c5fd'
	const wy = ey + bz + 64
	const hx = sx - bz - 40

	const stat = (y: number, label: string, value: string, color: string) =>
		text(760, y, label, { size: 30, fill: '#94a3b8' }) +
		text(760, y + 74, value, { size: 72, fill: color, bold: true })

	const body = [
		`<rect width="${W}" height="${H}" fill="url(#bg)"/>`,
		// полоса цветов логотипа сверху
		[C.red, C.orange, C.yellow, C.green, C.blue]
			.map(
				(c, i) =>
					`<rect x="${i * (W / 5)}" y="0" width="${W / 5}" height="10" fill="${c}"/>`
			)
			.join(''),
		text(60, 104, title(d), { size: 50, fill: '#fff', bold: true }),
		// корпус и экран
		`<rect x="${sx - bz}" y="${sy - bz}" width="${sw + bz * 2}" height="${sh + bz * 2}" rx="12" fill="#020617" stroke="#334155" stroke-width="3"/>`,
		`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="url(#scr)"/>`,
		`<rect x="${sx + sw / 2 - 90}" y="${ey + bz}" width="180" height="10" rx="5" fill="#334155"/>`,
		// размерные линии
		dimLine(sx, wy, ex, wy, { color: accent, width: 4, head: 20 }),
		dimLine(hx, sy, hx, ey, { color: accent, width: 4, head: 20 }),
		dimLine(sx + 8, ey - 8, ex - 8, sy + 8, {
			color: C.yellow,
			width: 4,
			head: 22,
			dash: '12 8'
		}),
		pill(sx + sw / 2, sy + sh / 2, diagLabel(t), {
			size: 40,
			fill: C.yellow,
			color: C.ink
		}),
		pill(sx + sw / 2, wy, `${cm(t.width)} см`, {
			size: 34,
			fill: C.ink,
			color: accent
		}),
		// подпись высоты повёрнута вдоль линии
		`<g transform="translate(${hx} ${sy + sh / 2}) rotate(-90)">${pill(0, 0, `${cm(t.height)} см`, { size: 34, fill: C.ink, color: accent })}</g>`,
		// крупные цифры
		stat(222, 'Ширина экрана', `${cm(t.width)} см`, '#fff'),
		stat(372, 'Высота экрана', `${cm(t.height)} см`, '#fff'),
		stat(522, 'Диагональ', `${cm(t.diag)} см`, C.yellow),
		footer('#94a3b8', 752)
	].join('')

	return svgWrap(body, defs)
}

/* ---------------------------------------------------------------- C ---- */

/**
 * Комната в масштабе: телевизор на тумбе и человек ростом 175 см. Масштаб
 * одинаковый для всех диагоналей, поэтому 32 и 85 дюймов на картинках
 * честно отличаются по размеру.
 */
function variantC(d: number): string {
	const t = tvDims(d)
	const s = 2.6 // px на см
	const floor = 692
	const standH = 48 * s
	const standW = Math.max(t.width + 24, 120) * s
	const gap = 10 * s // от тумбы до низа экрана (ножки)
	const bz = Math.max(7, 1.6 * s)
	const sw = t.width * s
	const sh = t.height * s

	const labelSize = sw < 260 ? 28 : 34
	const ey = floor - standH - gap
	const sy = ey - sh

	// Сцена: подпись высоты, тумба с телевизором, человек с размером роста.
	// Считаем от левого края тумбы и центрируем по ширине картинки.
	const tvLeft = (standW - sw) / 2
	const hxRel = tvLeft - bz - 26
	const left = hxRel - 16 - labelSize
	const personRel = standW + 110 + 21 * s
	const right = personRel + 34 * s + 24 + 30
	const shift = (W - (right - left)) / 2 - left

	const standCx = shift + standW / 2
	const personX = shift + personRel
	const sx = shift + tvLeft
	const ex = sx + sw
	const hx = shift + hxRel
	const wy = sy - bz - 22

	const wall = '#f5efe6'
	const wood = '#a16207'
	const dim = C.primaryDark

	// человек 175 см: голова, туловище, ноги — простые фигуры
	const ph = 175 * s
	const top = floor - ph
	const head = 12 * s
	const person = [
		`<circle cx="${personX}" cy="${top + head}" r="${head}" fill="#94a3b8"/>`,
		`<rect x="${personX - 21 * s}" y="${top + head * 2 + 4}" width="${42 * s}" height="${66 * s}" rx="${14 * s}" fill="#94a3b8"/>`,
		`<rect x="${personX - 17 * s}" y="${top + head * 2 + 56 * s}" width="${15 * s}" height="${floor - (top + head * 2 + 56 * s)}" rx="${6 * s}" fill="#94a3b8"/>`,
		`<rect x="${personX + 2 * s}" y="${top + head * 2 + 56 * s}" width="${15 * s}" height="${floor - (top + head * 2 + 56 * s)}" rx="${6 * s}" fill="#94a3b8"/>`,
		dimLine(personX + 34 * s, top, personX + 34 * s, floor, {
			color: C.muted,
			width: 3,
			head: 16
		}),
		`<g transform="translate(${personX + 34 * s + 24} ${top + ph / 2}) rotate(90)">${text(0, 0, 'рост 175 см', { size: 26, fill: C.muted, anchor: 'middle' })}</g>`
	].join('')

	const diag = diagLabel(t)
	// плашка диагонали не должна вылезать из маленького экрана
	const diagSize = Math.min(38, (sw - 16) / (diag.length * 0.57 + 1))

	const body = [
		`<rect width="${W}" height="${H}" fill="${wall}"/>`,
		`<rect y="${floor}" width="${W}" height="${H - floor}" fill="#e7dccb"/>`,
		`<line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="#cdbfa8" stroke-width="3"/>`,
		text(60, 84, title(d), { size: 46, fill: C.ink, bold: true }),
		text(60, 158, `${cm(t.width)} × ${cm(t.height)} см`, {
			size: 64,
			fill: C.primaryDark,
			bold: true
		}),
		// тумба
		`<rect x="${standCx - standW / 2}" y="${floor - standH}" width="${standW}" height="${standH - 6}" rx="6" fill="${wood}"/>`,
		`<rect x="${standCx - standW / 2 + 10}" y="${floor - standH + 14}" width="${standW / 2 - 15}" height="${standH - 34}" rx="4" fill="#854d0e"/>`,
		`<rect x="${standCx + 5}" y="${floor - standH + 14}" width="${standW / 2 - 15}" height="${standH - 34}" rx="4" fill="#854d0e"/>`,
		`<rect x="${standCx - standW / 2 + 14}" y="${floor - 6}" width="12" height="6" fill="#713f12"/>`,
		`<rect x="${standCx + standW / 2 - 26}" y="${floor - 6}" width="12" height="6" fill="#713f12"/>`,
		// ножки телевизора
		`<rect x="${sx + sw * 0.18}" y="${ey + bz}" width="8" height="${gap - bz}" fill="${C.ink}"/>`,
		`<rect x="${ex - sw * 0.18 - 8}" y="${ey + bz}" width="8" height="${gap - bz}" fill="${C.ink}"/>`,
		// телевизор
		`<rect x="${sx - bz}" y="${sy - bz}" width="${sw + bz * 2}" height="${sh + bz * 2}" rx="6" fill="${C.ink}"/>`,
		`<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#334155"/>`,
		`<path d="M${sx} ${sy} L${sx + sw * 0.45} ${sy} L${sx} ${sy + sh * 0.7} Z" fill="#475569"/>`,
		// размеры
		dimLine(sx, wy, ex, wy, { color: dim, width: 3.5, head: 18 }),
		text(sx + sw / 2, wy - 14, `${cm(t.width)} см`, {
			size: labelSize,
			fill: dim,
			bold: true,
			anchor: 'middle'
		}),
		dimLine(hx, sy, hx, ey, { color: dim, width: 3.5, head: 18 }),
		`<g transform="translate(${hx - 14} ${sy + sh / 2}) rotate(-90)">${text(0, 0, `${cm(t.height)} см`, { size: labelSize, fill: dim, bold: true, anchor: 'middle' })}</g>`,
		dimLine(sx + 6, ey - 6, ex - 6, sy + 6, {
			color: C.yellow,
			width: 3.5,
			head: 18,
			dash: '10 7'
		}),
		pill(sx + sw / 2, sy + sh / 2, diag, {
			size: diagSize,
			fill: C.yellow,
			color: C.ink,
			padX: diagSize * 0.4
		}),
		person,
		footer('#78716c', 764)
	].join('')

	return svgWrap(body)
}

const RENDER: Record<Variant, (d: number) => string> = {
	a: variantA,
	b: variantB,
	c: variantC
}

/* ------------------------------------------------------------- запуск ---- */

/** fontconfig с public/fonts, чтобы librsvg рисовал Roboto из репозитория. */
function setupFonts() {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-size-fc-'))
	const conf = path.join(dir, 'fonts.conf')
	fs.writeFileSync(
		conf,
		`<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig>` +
			`<include ignore_missing="yes">/etc/fonts/fonts.conf</include>` +
			`<dir>${path.join(process.cwd(), 'public/fonts')}</dir>` +
			`<cachedir>${dir}</cachedir></fontconfig>`
	)
	process.env.FONTCONFIG_FILE = conf
}

function arg(name: string): string | undefined {
	const hit = process.argv.find(a => a.startsWith(`--${name}=`))
	return hit?.slice(name.length + 3)
}

async function main() {
	setupFonts()
	// sharp грузим после setupFonts: fontconfig читает окружение при старте
	const { default: sharp } = await import('sharp')

	const variants = (arg('variant') ?? 'a').split(',') as Variant[]
	const sizes = (arg('sizes') ?? ALL_SIZES.join(',')).split(',').map(Number)
	const outDir =
		arg('out') ?? path.join(process.cwd(), 'public/images/tools/tv-size')
	const png = process.argv.includes('--png')

	for (const v of variants) {
		if (!RENDER[v]) throw new Error(`Нет варианта «${v}», есть a, b, c`)
	}
	fs.mkdirSync(outDir, { recursive: true })

	for (const v of variants) {
		for (const d of sizes) {
			const svg = Buffer.from(RENDER[v](d))
			const base =
				variants.length > 1 ? `${v}-${d}` : `televizor-${d}-dyuymov-razmery`
			const out = path.join(outDir, `${base}.webp`)
			await sharp(svg).webp({ quality: QUALITY, effort: 6 }).toFile(out)
			if (png)
				await sharp(svg)
					.png()
					.toFile(path.join(outDir, `${base}.png`))
			const kb = (fs.statSync(out).size / 1024).toFixed(1)
			const t = tvDims(d)
			process.stdout.write(
				`${base}.webp  ${kb} КБ  ${cm(t.width)} × ${cm(t.height)} см, диагональ ${cm(t.diag)} см\n`
			)
		}
	}
}

main().catch(e => {
	console.error(e)
	process.exit(1)
})
