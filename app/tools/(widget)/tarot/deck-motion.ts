const reduced = () =>
	window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const dealDelay = (position: number) => [0, 225, 340][position] ?? 0

// Let the card travel immediately. Hold the back only if the art is still loading.
export async function waitForArtwork(turn: HTMLElement) {
	const image = turn.querySelector('img')
	if (!image || (image.complete && image.naturalWidth)) return
	turn.style.animationPlayState = 'paused'
	try {
		await image.decode()
	} catch {
		// Keep the back visible on a failed request. The reading remains available.
		return
	}
	turn.style.animationPlayState = 'running'
}

// Read the live pose, including a partially completed hover or shuffle.
export function captureFan(fan: HTMLElement, index: number) {
	if (reduced() || !fan.animate) return
	const buttons = [...fan.querySelectorAll('button')]
	const picked = buttons[index]
	const rect = picked.getBoundingClientRect()
	const base = fan.getBoundingClientRect()
	const transforms = buttons.map(button => getComputedStyle(button).transform)
	const matrix = new DOMMatrixReadOnly(transforms[index])
	return {
		index,
		transforms,
		x: rect.left + rect.width / 2 - base.left,
		y: rect.top + rect.height / 2 - base.top,
		angle: Math.atan2(matrix.b, matrix.a),
		width: picked.offsetWidth
	}
}

export function dealCards(
	fan: HTMLElement,
	slots: HTMLElement[],
	start: NonNullable<ReturnType<typeof captureFan>>
) {
	const base = fan.getBoundingClientRect()
	const backs = [...fan.querySelectorAll('button')]
	const stack = backs[0].offsetTop + backs[0].offsetHeight / 2
	const destinations = slots.map(slot => slot.getBoundingClientRect())

	// Leave the selected card in front while the others close into a stack.
	backs.forEach((back, i) => {
		if (i === start.index) return
		back.animate(
			[
				{ transform: start.transforms[i], opacity: 1, visibility: 'visible' },
				{
					transform: 'rotate(0deg)',
					opacity: 1,
					visibility: 'visible',
					offset: 0.68
				},
				{ transform: 'translateY(5%)', opacity: 0, visibility: 'visible' }
			],
			{ duration: 430, easing: 'cubic-bezier(.32,0,.32,1)' }
		)
	})

	slots.forEach((slot, i) => {
		const dest = destinations[i]
		const originX = base.left + (i ? base.width / 2 : start.x)
		const originY = base.top + (i ? stack : start.y)
		const x = ((originX - dest.left) / dest.width) * 100 - 50
		const y = ((originY - dest.top) / dest.height) * 100 - 50
		const angle = i ? 0 : start.angle
		const scale = start.width / dest.width
		const pose = (dx: number, dy: number, tilt: number, size: number) =>
			`translate(${dx}%,${dy}%) rotate(${tilt}rad) scale(${size})`

		slot.animate(
			[
				...(i
					? [{ transform: pose(x, y, angle, scale), offset: 0, opacity: 0 }]
					: []),
				{
					transform: pose(x, y, angle, scale),
					offset: i ? 0.025 : 0,
					opacity: 1,
					easing: 'cubic-bezier(.22,.7,.4,1)'
				},
				{
					transform: pose(x * 0.94, y - 8, angle * 0.86, scale * 1.065),
					offset: 0.22,
					easing: 'cubic-bezier(.37,0,.18,1)'
				},
				{ transform: pose(0, -1.6, 0, 1.035), offset: 0.8, easing: 'ease-out' },
				{ transform: pose(0, 0, 0, 1) }
			],
			{ duration: 740, delay: dealDelay(i), fill: 'backwards' }
		)
	})
}

export function shuffleFan(fan: HTMLElement) {
	if (reduced() || !fan.animate) return
	const backs = [...fan.querySelectorAll('button')]
	const starts = backs.map(back => getComputedStyle(back).transform)
	backs.forEach((back, i) => {
		back.getAnimations().forEach(a => a.cancel())
		const side = i % 2 ? -1 : 1
		back.animate(
			[
				{ transform: starts[i], easing: 'ease-in-out' },
				{ transform: 'rotate(0deg)', offset: 0.27, easing: 'ease-out' },
				{
					transform: `translate(${side * 54}%, ${side * 3}%) rotate(${side * 3}deg)`,
					offset: 0.46,
					easing: 'ease-in-out'
				},
				{
					transform: 'rotate(0deg)',
					offset: 0.66,
					easing: 'cubic-bezier(.17,.76,.25,1)'
				},
				{ transform: `rotate(${(i - 3) * 10}deg)` }
			],
			{ duration: 770 + i * 18 }
		)
	})
}
