import { hexToRgb, rgbToLab, type LAB, type RGB } from './color-converter'

/**
 * Русские названия цветов. У одного имени может быть несколько опорных
 * оттенков: жёлтым называют и #FFFF00, и #FFD700, а ближайшее ищется по
 * всем. Взяты только слова, которые понятны без справочника, поэтому
 * «цвета бедра испуганной нимфы» здесь нет.
 */
const COLOR_NAMES: [name: string, ...hexes: string[]][] = [
	// Без цвета
	['чёрный', '000000', '0F0F10'],
	['антрацитовый', '2B2E31', '383E42'],
	['тёмно-серый', '4D4D4D', '5F5F5F'],
	['серый', '808080', '949494'],
	['светло-серый', 'B8B8B8', 'D3D3D3', 'E2E2E2'],
	['белый', 'FFFFFF', 'F6F6F6'],
	['серо-голубой', '7C93A8', 'A3B5C4'],
	['серо-синий', '4F6274', '3C4A5A', '465A7C', '4A4A78'],
	['серо-зелёный', '7D8A7C', '9DAA9B', '4E7A62'],
	['серо-коричневый', '8B7D72', '6B5F56'],
	['серо-бежевый', 'B8AB9B', 'CFC5B8'],
	['серо-лиловый', '8F8596', 'AFA5B5'],

	// Светлые тёплые
	['молочный', 'FBF7EC', 'FFFFF0'],
	['кремовый', 'FFF5D1', 'FFFDD0'],
	['бежевый', 'E8D5B5', 'F5F5DC', 'D9C3A0'],
	['тёмно-бежевый', 'BFA47E', 'A98F6C'],
	['песочный', 'E4C789', 'D6B36A'],
	['телесный', 'F3CDB4', 'E5B798'],
	['персиковый', 'FFCBA4', 'FFDAB9'],
	['абрикосовый', 'FBB27A'],

	// Красные и розовые
	['красный', 'FF0000', 'E30613', 'D32F2F'],
	['алый', 'FF2A1A', 'FF3B30'],
	['тёмно-красный', '8B0000', 'A51515'],
	['малиновый', 'DC143C', 'C2185B', 'D81B60'],
	['бордовый', '800020', '6D0F1F', '5C1A24'],
	['вишнёвый', '911E42', 'A0153E'],
	['кирпичный', 'A63D2B', '8E4A3A'],
	['терракотовый', 'C96A4A', 'CC5A3C'],
	['коралловый', 'FF7F50', 'FF6F61'],
	['лососевый', 'FA8072', 'FFA07A'],
	['розовый', 'FFC0CB', 'FF9EB5', 'F48FB1'],
	['светло-розовый', 'FFE1E6', 'F9D5DC'],
	['ярко-розовый', 'FF69B4', 'FF4F8B', 'FF6B9D'],
	['пыльно-розовый', 'D3A0A5', 'C48B90'],
	['тёмно-розовый', 'A85F7A', 'B0566F'],
	['фуксия', 'FF1493', 'E6007E', 'F400A1'],

	// Оранжевые и жёлтые
	['оранжевый', 'FFA500', 'FF8000', 'FF6A00'],
	['тёмно-оранжевый', 'D2600A', 'E65100'],
	['рыжий', 'C65A16', 'B5541C'],
	['охра', 'CC7722', 'C98A2B'],
	['медовый', 'E5A11B', 'D9942A'],
	['янтарный', 'FFBF00', 'FFB000'],
	['жёлтый', 'FFFF00', 'FFE600', 'FFD700'],
	['лимонный', 'FFF44F', 'F7F23A'],
	['светло-жёлтый', 'FFFFA8', 'FFF59D'],
	['золотистый', 'D4AF37', 'DAB24A'],
	['горчичный', 'B9921E', 'A58320'],

	// Коричневые
	['коричневый', '8B4513', '795548', '7B4A22'],
	['тёмно-коричневый', '4E2E1E', '3E2723', '5C3A21'],
	['шоколадный', '5A2F1A', '6B3A1E'],
	['светло-коричневый', 'B07B4F', 'A0714A'],
	['кофейный', '6F4E37', '7A5C48'],

	// Зелёные
	['зелёный', '008000', '2E9E3F', '00A651', '4CAF50'],
	['ярко-зелёный', '00FF00', '22E03A'],
	['светло-зелёный', '90EE90', 'A5D6A7'],
	['бледно-зелёный', 'DDEEDD', 'E6F5D6'],
	['тёмно-зелёный', '006400', '1B4D2B', '0B3D1E'],
	['салатовый', '99FF33', 'A4E93E', 'B2FF59'],
	['лаймовый', 'BFFF00', 'CDDC39'],
	['травяной', '5D9B37', '6FAE3B'],
	['оливковый', '808000', '8A8B3A'],
	['тёмно-оливковый', '4B5320', '556B2F'],
	['хаки', '78734B', '6B6A45'],
	['болотный', '5A6340', '4A5338'],
	['фисташковый', 'BEDC94', 'AACB73'],
	['шалфейный', 'A3B18A', 'B2BFA0'],
	['изумрудный', '009B77', '00A86B', '047857'],
	['малахитовый', '0B6E4F', '006A4E'],
	['мятный', '98FFD9', 'A8E6CF', 'B5F2DC'],

	// Голубые и синие
	['бирюзовый', '40E0D0', '1ABC9C', '30D5C8'],
	['тёмно-бирюзовый', '008B8B', '0F766E', '00796B'],
	['цвет морской волны', '20A39E', '008C95'],
	['ярко-голубой', '00FFFF', '00E5FF', '00BFFF'],
	['голубой', '87CEEB', '5BB8F0', '42A5F5'],
	['светло-голубой', 'BFE3F5', 'ADD8E6', 'E1F5FE'],
	['лазурный', '007FFF', '1E90FF', '0A84FF', '0A8FC0'],
	['васильковый', '6495ED', '4F7BE8', '3B82F6'],
	['синий', '0000FF', '1F3FD6', '0D47A1', '2563EB', '0A5FBF'],
	['тёмно-синий', '000080', '10207A', '0A1A5C'],
	['полуночно-синий', '0F1B3D', '101828', '0A1128'],
	['петроль', '1C4E5C', '14535F'],
	['джинсовый', '4A6D94', '5B7FA6'],
	['стальной', '4682B4', '5A8DB5'],
	['ультрамариновый', '3F00FF', '3318D6'],

	// Фиолетовые
	['фиолетовый', '8000FF', '7B1FA2', '6A1B9A', '8B2FC9'],
	['тёмно-фиолетовый', '3B0A57', '4B0082', '2E1245'],
	['сиреневый', 'C8A2C8', 'BA9BD6', 'B39DDB'],
	['лавандовый', 'E6E6FA', 'D8CCF1'],
	['лиловый', 'DB70DB', 'C77DD6'],
	['аметистовый', '9966CC', '8E63C7'],
	['пурпурный', '800080', '9C0F7A', 'A6126F'],
	['маджента', 'FF00FF', 'E020D8'],
	['сливовый', '66224F', '5B2245', '7A2E5C'],
	['баклажановый', '3D1A33', '431C3B']
]

const rad = (degrees: number) => (degrees * Math.PI) / 180

/**
 * Разница двух цветов по CIEDE2000: 0 значит одинаковые, около 2 глаз уже
 * замечает. Простое расстояние в RGB путает синие с фиолетовыми, поэтому
 * здесь полная формула (Sharma, Wu, Dalal, 2005).
 */
export function colorDistance(first: LAB, second: LAB): number {
	const c1 = Math.hypot(first.a, first.b)
	const c2 = Math.hypot(second.a, second.b)
	const mean7 = ((c1 + c2) / 2) ** 7
	const g = 0.5 * (1 - Math.sqrt(mean7 / (mean7 + 25 ** 7)))
	const a1 = first.a * (1 + g)
	const a2 = second.a * (1 + g)
	const cp1 = Math.hypot(a1, first.b)
	const cp2 = Math.hypot(a2, second.b)
	const hue = (a: number, b: number) =>
		a === 0 && b === 0 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
	const h1 = hue(a1, first.b)
	const h2 = hue(a2, second.b)

	const dL = second.l - first.l
	const dC = cp2 - cp1
	let dh = 0
	if (cp1 * cp2 !== 0) {
		dh = h2 - h1
		if (dh > 180) dh -= 360
		else if (dh < -180) dh += 360
	}
	const dH = 2 * Math.sqrt(cp1 * cp2) * Math.sin(rad(dh / 2))

	const lMean = (first.l + second.l) / 2
	const cMean = (cp1 + cp2) / 2
	let hMean = h1 + h2
	if (cp1 * cp2 !== 0) {
		if (Math.abs(h1 - h2) <= 180) hMean /= 2
		else hMean = hMean < 360 ? (hMean + 360) / 2 : (hMean - 360) / 2
	}

	const t =
		1 -
		0.17 * Math.cos(rad(hMean - 30)) +
		0.24 * Math.cos(rad(2 * hMean)) +
		0.32 * Math.cos(rad(3 * hMean + 6)) -
		0.2 * Math.cos(rad(4 * hMean - 63))
	const sL = 1 + (0.015 * (lMean - 50) ** 2) / Math.sqrt(20 + (lMean - 50) ** 2)
	const sC = 1 + 0.045 * cMean
	const sH = 1 + 0.015 * cMean * t
	const cMean7 = cMean ** 7
	const rT =
		-2 *
		Math.sqrt(cMean7 / (cMean7 + 25 ** 7)) *
		Math.sin(rad(60 * Math.exp(-(((hMean - 275) / 25) ** 2))))

	return Math.sqrt(
		(dL / sL) ** 2 +
			(dC / sC) ** 2 +
			(dH / sH) ** 2 +
			rT * (dC / sC) * (dH / sH)
	)
}

const ANCHORS = COLOR_NAMES.flatMap(([name, ...hexes]) =>
	hexes.map(hex => ({ name, lab: rgbToLab(hexToRgb(`#${hex}`)!) }))
)

/** Ближайшее русское название цвета: «бирюзовый», «пыльно-розовый». */
export function colorName(rgb: RGB): string {
	const lab = rgbToLab(rgb)
	let best = ANCHORS[0].name
	let bestDistance = Infinity
	for (const anchor of ANCHORS) {
		const distance = colorDistance(lab, anchor.lab)
		if (distance < bestDistance) {
			bestDistance = distance
			best = anchor.name
		}
	}
	return best
}
