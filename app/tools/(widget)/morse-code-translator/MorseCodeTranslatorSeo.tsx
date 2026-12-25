import Link from 'next/link'

export function MorseCodeTranslatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему при расшифровке нужен выбор языка
				</h2>
				<p className='mt-3 text-muted-foreground'>
					При переводе текста в код язык определяется сам: кириллица и латиница
					не пересекаются, поэтому «Hello Привет» кодируется целиком без ошибок
					и выбирать ничего не нужно. С расшифровкой сложнее: у русской и
					латинской таблиц одни и те же последовательности точек и тире означают
					разные буквы. Код «.--.» в русской таблице читается как П, в
					английской как P, хотя сигнал один и тот же. Тул сам подбирает язык с
					меньшим числом нераспознанных символов, а переключатель над полем
					нужен для выбора алфавита всего сообщения. Смешанный русский и
					английский текст нельзя однозначно восстановить из кода. Переводите
					его части отдельно, выбирая язык каждой части.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как читать результат: пробелы и «/»
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Один пробел между группами точек и тире разделяет буквы внутри слова,
					а символ «/» с пробелами по бокам разделяет слова. Например, «... ---
					... / ... --- ...» означает два слова «SOS SOS», а не одно длинное
					слово из шести букв.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Коды русских букв и цифр, по которым переводит инструмент
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Шпаргалка, чтобы сверить расшифровку вручную. Ё и Е кодируются
					одинаково, точкой: отдельного знака для Ё в азбуке Морзе нет. При
					расшифровке получится Е. Латинский алфавит и знаки препинания собраны
					в статье{' '}
					<Link
						href='/blog/azbuka-morze'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						Азбука Морзе: таблица русских и латинских букв, цифр и знаков
					</Link>
					.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Буква</th>
								<th className='py-2 pr-4 font-semibold'>Код</th>
								<th className='py-2 pr-4 font-semibold'>Буква</th>
								<th className='py-2 font-semibold'>Код</th>
							</tr>
						</thead>
						<tbody>
							{[
								['А', '.-', 'Р', '.-.'],
								['Б', '-...', 'С', '...'],
								['В', '.--', 'Т', '-'],
								['Г', '--.', 'У', '..-'],
								['Д', '-..', 'Ф', '..-.'],
								['Е / Ё', '.', 'Х', '....'],
								['Ж', '...-', 'Ц', '-.-.'],
								['З', '--..', 'Ч', '---.'],
								['И', '..', 'Ш', '----'],
								['Й', '.---', 'Щ', '--.-'],
								['К', '-.-', 'Ъ', '--.--'],
								['Л', '.-..', 'Ы', '-.--'],
								['М', '--', 'Ь', '-..-'],
								['Н', '-.', 'Э', '..-..'],
								['О', '---', 'Ю', '..--'],
								['П', '.--.', 'Я', '.-.-']
							].map(([l1, c1, l2, c2]) => (
								<tr key={l1} className='border-b last:border-0'>
									<td className='py-2 pr-4 align-top'>{l1}</td>
									<td className='py-2 pr-4 align-top font-mono text-muted-foreground'>
										{c1}
									</td>
									<td className='py-2 pr-4 align-top'>{l2}</td>
									<td className='py-2 align-top font-mono text-muted-foreground'>
										{c2}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Цифра</th>
								<th className='py-2 font-semibold'>Код</th>
							</tr>
						</thead>
						<tbody>
							{[
								['0', '-----'],
								['1', '.----'],
								['2', '..---'],
								['3', '...--'],
								['4', '....-'],
								['5', '.....'],
								['6', '-....'],
								['7', '--...'],
								['8', '---..'],
								['9', '----.']
							].map(([digit, code]) => (
								<tr key={digit} className='border-b last:border-0'>
									<td className='py-2 pr-4 align-top'>{digit}</td>
									<td className='py-2 align-top font-mono text-muted-foreground'>
										{code}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<p className='text-muted-foreground'>
				Откуда взялся код, почему одинаковые на вид буквы русской и латинской
				таблицы кодируются по-разному и где морзянкой пользуются сегодня,
				рассказываем в статье про{' '}
				<Link
					href='/blog/azbuka-morze'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					азбуку Морзе
				</Link>
				.
			</p>
		</div>
	)
}
