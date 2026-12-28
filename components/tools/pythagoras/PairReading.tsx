import { cn } from '@/lib/utils'
import { LINE_MEANINGS, PAIR_LINES } from '@/lib/data/pythagoras-square'
import { formatIsoToRu } from '@/lib/utils/date-input'
import {
	isCloseLine,
	type PythagorasSquare
} from '@/lib/utils/pythagoras-square'
import { LineMark, SquareCells } from './SquareBoard'

interface Person {
	square: PythagorasSquare
	birthDate: string
}

/** Два квадрата рядом и сравнение по восьми линиям. */
export function PairReading({
	you,
	partner
}: {
	you: Person
	partner: Person
}) {
	const close = PAIR_LINES.filter(line =>
		isCloseLine(you.square.lines[line], partner.square.lines[line])
	).length

	return (
		<div className='space-y-8'>
			<div className='mx-auto grid max-w-3xl gap-8 @[600px]:grid-cols-2'>
				<SquareCells
					title={`Вы, ${formatIsoToRu(you.birthDate)}`}
					square={you.square}
				/>
				<SquareCells
					title={`Партнёр, ${formatIsoToRu(partner.birthDate)}`}
					square={partner.square}
				/>
			</div>

			<section className='mx-auto max-w-3xl'>
				<h2 className='text-xl font-bold'>
					Похожи в {close} из {PAIR_LINES.length} линий
				</h2>
				<p className='mt-1 text-muted-foreground'>
					Линии похожи, если число цифр в них отличается не больше чем на одну.
					Разница не значит, что вы не подходите друг другу: это тема для
					разговора.
				</p>
				<ul className='mt-4 divide-y'>
					{PAIR_LINES.map(line => {
						const meaning = LINE_MEANINGS[line]
						const [a, b] = [you.square.lines[line], partner.square.lines[line]]
						const isClose = isCloseLine(a, b)
						return (
							<li key={line} className='flex gap-4 py-4'>
								<LineMark line={line} />
								<div className='min-w-0'>
									<h3 className='flex flex-wrap items-center gap-x-3 gap-y-1 text-base font-semibold sm:text-lg'>
										{meaning.title}
										<span
											className={cn(
												'rounded-full border px-2.5 py-0.5 text-sm font-normal',
												isClose
													? 'border-primary/40 text-primary'
													: 'text-muted-foreground'
											)}
										>
											{isClose ? 'похоже' : 'по-разному'}
										</span>
									</h3>
									<p className='mt-1 text-sm text-muted-foreground'>
										Цифр у вас {a}, у партнёра {b}
									</p>
									<p className='mt-1.5'>
										{isClose ? meaning.pairClose : meaning.pairGap}
									</p>
								</div>
							</li>
						)
					})}
				</ul>
			</section>
		</div>
	)
}
