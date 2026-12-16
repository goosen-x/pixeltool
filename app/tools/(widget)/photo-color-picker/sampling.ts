// Превью уменьшено для показа, но цвет и лупа читают исходные пиксели.
export function sourcePoint(
	source: {
		width: number
		height: number
		naturalWidth?: number
		naturalHeight?: number
	},
	preview: { width: number; height: number },
	x: number,
	y: number
) {
	if (x < 0 || y < 0 || x >= preview.width || y >= preview.height) return null
	return {
		x: Math.floor(
			((x + 0.5) * (source.naturalWidth ?? source.width)) / preview.width
		),
		y: Math.floor(
			((y + 0.5) * (source.naturalHeight ?? source.height)) / preview.height
		)
	}
}
