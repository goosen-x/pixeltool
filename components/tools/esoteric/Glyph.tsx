import styles from './dial.module.css'
import {
	IconZodiacAries,
	IconZodiacTaurus,
	IconZodiacGemini,
	IconZodiacCancer,
	IconZodiacLeo,
	IconZodiacVirgo,
	IconZodiacLibra,
	IconZodiacScorpio,
	IconZodiacSagittarius,
	IconZodiacCapricorn,
	IconZodiacAquarius,
	IconZodiacPisces
} from '@tabler/icons-react'
import {
	ZODIAC_SIGNS as all,
	type ZodiacSign as Sign
} from '../../../lib/utils/zodiac'
const icons = [
	IconZodiacAries,
	IconZodiacTaurus,
	IconZodiacGemini,
	IconZodiacCancer,
	IconZodiacLeo,
	IconZodiacVirgo,
	IconZodiacLibra,
	IconZodiacScorpio,
	IconZodiacSagittarius,
	IconZodiacCapricorn,
	IconZodiacAquarius,
	IconZodiacPisces
]
export function Glyph({ s, weight = 1.7 }: { s: Sign; weight?: number }) {
	const Icon = icons[all.findIndex(sign => sign.id === s.id)]
	return <Icon className={styles.glyph} stroke={weight} aria-hidden='true' />
}
