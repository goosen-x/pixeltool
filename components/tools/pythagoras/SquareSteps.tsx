import type { PythagorasSquare } from '@/lib/utils/pythagoras-square'

const sumOf = (digits: string) => digits.split('').join(' + ')

/** Четыре рабочих числа с выкладками, чтобы расчёт можно было проверить. */
export function SquareSteps({ square }: { square: PythagorasSquare }) {
	const { date, method, work } = square
	const dateDigits = `${date.day}${date.month}${date.year}`
	const steps: [string, string][] = [
		['Сложили все цифры даты', `${sumOf(dateDigits)} = ${work.first}`],
		[
			'Сложили цифры первого числа',
			work.first > 9
				? `${sumOf(String(work.first))} = ${work.second}`
				: `${work.second}`
		],
		method === 'plus19'
			? ['К первому числу прибавили 19', `${work.first} + 19 = ${work.third}`]
			: [
					'Из первого числа вычли удвоенную первую цифру дня',
					`${work.first} − 2 × ${work.dayDigit} = ${String(work.thirdSigned).replace('-', '−')}`
				],
		[
			'Сложили цифры третьего числа',
			work.third > 9
				? `${sumOf(String(work.third))} = ${work.fourth}`
				: `${work.fourth}`
		]
	]

	return (
		<section>
			<h2 className='text-xl font-bold'>Как посчитали</h2>
			<ol className='mt-3 space-y-3'>
				{steps.map(([title, formula], index) => (
					<li key={title} className='flex gap-4'>
						<span className='w-14 shrink-0 font-mono text-lg font-bold leading-6'>
							{[work.first, work.second, work.third, work.fourth][index]}
						</span>
						<span className='min-w-0'>
							{title}
							<span className='block font-mono text-sm text-muted-foreground'>
								{formula}
							</span>
						</span>
					</li>
				))}
			</ol>
			<p className='mt-3 text-sm text-muted-foreground'>
				{work.thirdSigned < 0 && 'Минус у третьего числа отбрасывают. '}
				Цифры даты и этих четырёх чисел разложили по клеткам. Нули не считаются.
			</p>
		</section>
	)
}
