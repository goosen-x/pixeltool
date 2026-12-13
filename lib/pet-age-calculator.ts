export type Pet = 'cat' | 'dog'
export type DogSize = 'small' | 'medium' | 'large' | 'giant'

export const CAT_SOURCE =
	'https://catvets.com/wp-content/uploads/2024/01/AAFP_LifeStages.pdf'
export const DOG_SOURCE =
	'https://www.akc.org/expert-advice/health/how-to-calculate-dog-years-to-human-years/'

// AAFP Feline Life Stages (2021): anchors in months → equivalent human years.
// Intermediate values are our linear interpolation, not clinical measurements.
const CAT_POINTS: readonly (readonly [number, number])[] = [
	[0, 0],
	[1, 1],
	[3, 4],
	[6, 10],
	[12, 15],
	[24, 24],
	...Array.from({ length: 23 }, (_, i) => [(i + 3) * 12, 28 + i * 4] as const)
]

// AKC Dog Age Chart, checked 2026-12-13 (ages 1–16, no extrapolation):
// https://www.akc.org/wp-content/uploads/2015/11/Dog_Age_Chart_Proof_01Blue.jpg
export const DOG_AGES: Record<DogSize, readonly number[]> = {
	small: [15, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80],
	medium: [15, 24, 28, 32, 36, 42, 47, 51, 56, 60, 65, 69, 74, 78, 83, 87],
	large: [15, 24, 28, 32, 36, 45, 50, 55, 61, 66, 72, 77, 82, 88, 93, 99],
	giant: [12, 22, 31, 38, 45, 49, 56, 64, 71, 79, 86, 93, 100, 107, 114, 121]
}

export const DOG_SIZES: { value: DogSize; label: string; hint: string }[] = [
	{ value: 'small', label: 'Мелкая', hint: 'до 20 фунтов (≈9 кг)' },
	{ value: 'medium', label: 'Средняя', hint: '21–50 фунтов (≈9,5–23 кг)' },
	{ value: 'large', label: 'Крупная', hint: '51–100 фунтов (≈23–45 кг)' },
	{ value: 'giant', label: 'Гигантская', hint: 'свыше 100 фунтов (≈45 кг)' }
]

export function parsePetAge(value: string): number | null {
	const normalized = value.trim().replace(',', '.')
	if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null
	const number = Number(normalized)
	return Number.isFinite(number) ? number : null
}

export function calculatePetAge(
	pet: Pet,
	ageYears: number,
	size: DogSize = 'medium'
): number | null {
	if (
		(pet !== 'cat' && pet !== 'dog') ||
		!Number.isFinite(ageYears) ||
		ageYears < 0
	)
		return null
	const max = pet === 'cat' ? 25 : 16
	if (ageYears > max) return null
	if (pet === 'dog' && !Object.hasOwn(DOG_AGES, size)) return null
	const points =
		pet === 'cat'
			? CAT_POINTS
			: [
					[0, 0] as const,
					...DOG_AGES[size].map(
						(human, index) => [(index + 1) * 12, human] as const
					)
				]
	const months = ageYears * 12
	for (let i = 1; i < points.length; i++) {
		const [rightMonth, rightHuman] = points[i]
		if (months <= rightMonth) {
			const [leftMonth, leftHuman] = points[i - 1]
			return (
				leftHuman +
				((rightHuman - leftHuman) * (months - leftMonth)) /
					(rightMonth - leftMonth)
			)
		}
	}
	return null
}
