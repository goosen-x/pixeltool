import {
	Table,
	TableBody,
	TableHeader,
	TableRow,
	TableHead,
	TableCell
} from '@/components/gooseui/table'
import { Glyph } from './esoteric/Glyph'
import Link from 'next/link'
import {
	ELEMENT_NAMES,
	formatRange,
	QUALITY_NAMES,
	ZODIAC_SIGNS,
	type ZodiacId
} from '@/lib/utils/zodiac'

interface ZodiacTableProps {
	/** Текущий знак подсвечивается — на его странице таблица служит ещё и
	 *  указателем, где он стоит среди остальных. */
	activeSign?: ZodiacId
}

/**
 * Полная таблица знаков с датами.
 *
 * Таблицу ищут отдельно от калькулятора («знаки зодиака по датам рождения
 * таблица»). Поэтому она не прячется за раскрывашку и рендерится в разметку,
 * а не подставляется скриптом.
 */
export function ZodiacTable({ activeSign }: ZodiacTableProps) {
	return (
		<Table
			scrollLeftLabel='Прокрутить влево'
			scrollRightLabel='Прокрутить вправо'
		>
			<caption className='sr-only'>Знаки зодиака по датам рождения</caption>
			<TableHeader>
				<TableRow className='border-b text-left text-muted-foreground'>
					<TableHead scope='col' className='py-2 pr-4 font-medium'>
						Знак
					</TableHead>
					<TableHead scope='col' className='py-2 pr-4 font-medium'>
						Даты рождения
					</TableHead>
					<TableHead scope='col' className='py-2 pr-4 font-medium'>
						Стихия
					</TableHead>
					<TableHead scope='col' className='py-2 pr-4 font-medium'>
						Качество
					</TableHead>
					<TableHead scope='col' className='py-2 font-medium'>
						Управитель
					</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{ZODIAC_SIGNS.map(sign => (
					<TableRow
						key={sign.id}
						className={
							sign.id === activeSign
								? 'border-b bg-primary/5'
								: 'border-b last:border-0'
						}
					>
						<TableHead
							scope='row'
							className='py-2 pr-4 font-normal text-left whitespace-nowrap'
						>
							<Link
								href={`/tools/zodiac-sign/${sign.id}`}
								className='inline-flex items-center gap-2 cursor-pointer hover:underline'
							>
								<Glyph s={sign} /> {sign.name}
							</Link>
						</TableHead>
						<TableCell className='py-2 pr-4 whitespace-nowrap'>
							{formatRange(sign)}
						</TableCell>
						<TableCell className='py-2 pr-4'>
							{ELEMENT_NAMES[sign.element]}
						</TableCell>
						<TableCell className='py-2 pr-4'>
							{QUALITY_NAMES[sign.quality]}
						</TableCell>
						<TableCell className='py-2'>{sign.ruler}</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	)
}
