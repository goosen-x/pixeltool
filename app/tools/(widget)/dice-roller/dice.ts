// Самая большая граница, на которой 2^32 делится на 6 без остатка.
// Числа выше неё отбрасываются: иначе «% 6» чуть чаще давал бы 1–4.
const LIMIT = Math.floor(0x100000000 / 6) * 6

export type RandomUint32 = () => number

export const cryptoUint32: RandomUint32 = () => {
	const buf = new Uint32Array(1)
	crypto.getRandomValues(buf)
	return buf[0]
}

export function rollDie(random: RandomUint32 = cryptoUint32): number {
	let n = random()
	while (n >= LIMIT) n = random()
	return (n % 6) + 1
}

export function rollDice(
	count: number,
	random: RandomUint32 = cryptoUint32
): number[] {
	return Array.from({ length: count }, () => rollDie(random))
}

export interface DiceRoll {
	values: number[]
	total: number
}

export interface DiceStats {
	totalRolls: number
	averageTotal: number
	// Бросков, где 2+ кости и все показали одно и то же.
	sameFaces: number
	distribution: Record<number, number>
	totalDice: number
}

export function computeStats(history: DiceRoll[]): DiceStats {
	const distribution: Record<number, number> = {}
	let sum = 0
	let sameFaces = 0
	let totalDice = 0
	for (const roll of history) {
		sum += roll.total
		totalDice += roll.values.length
		for (const v of roll.values) distribution[v] = (distribution[v] || 0) + 1
		if (roll.values.length > 1 && new Set(roll.values).size === 1) sameFaces++
	}
	return {
		totalRolls: history.length,
		averageTotal: history.length ? sum / history.length : 0,
		sameFaces,
		distribution,
		totalDice
	}
}
