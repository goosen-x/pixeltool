import Link from 'next/link'

export function NdflCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Повышенная ставка берётся не со всего дохода
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Каждая ступень применяется только к своей части годового дохода. При
					доходе 2,5 миллиона первые 2,4 миллиона облагаются по 13%, и только
					оставшиеся сто тысяч по 15%. Налог выходит 327 тысяч, а не 375, как
					получилось бы при обложении всей суммы по верхней ставке.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Поэтому инструмент показывает разбивку по ступеням: видно, сколько
					дохода попало в каждую и сколько налога с неё вышло. Средняя ставка по
					всему доходу при переходе порога ниже верхней ступени, и её тоже видно
					рядом с суммой налога.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Ставка</th>
								<th className='py-2 font-medium'>Годовой доход</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>13%</td>
								<td className='py-2'>до 2,4 млн ₽</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>15%</td>
								<td className='py-2'>с 2,4 до 5 млн ₽</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>18%</td>
								<td className='py-2'>с 5 до 20 млн ₽</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>20%</td>
								<td className='py-2'>с 20 до 50 млн ₽</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>22%</td>
								<td className='py-2'>свыше 50 млн ₽</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Каждая ставка берётся только с части дохода выше своего порога. При
					доходе 6 млн в год по 18% облагаются не все 6 млн, а только 1 млн
					сверх порога в 5 млн. Остальное посчитано по нижним ступеням.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Пороги годовые, и доход для них копится с января. Поэтому в режиме «В
					месяц» калькулятор умножает зарплату на 12 и, если за год выйдет
					больше 2,4 млн, называет месяц, с которого бухгалтерия начнёт
					удерживать 15% с превышения. При зарплате 250 000 это октябрь: в
					первые девять месяцев на руки приходит 217 500, а в конце года меньше.
					В карточках показано среднее за год, а в таблице под ними видны
					удержания за каждый месяц. В октябре при таком окладе налог составит
					34 500 ₽, на руки останется 215 500 ₽. С ноября налог равен 37 500 ₽,
					сумма на руки составляет 212 500 ₽.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Обратный расчёт от суммы на руки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Второй режим решает задачу наоборот: известно, сколько хочется
					получать на руки, надо понять, какую сумму должны начислить. При
					плоской ставке это деление на долю дохода после налога, а при
					прогрессивной нет, потому что ставка сама зависит от искомой величины.
					Инструмент идёт по ступеням снизу вверх и набирает, пока не закроет
					нужную сумму. Это полезно при обсуждении зарплаты: договариваться
					удобнее в чистых деньгах, а в договоре пишут начисленные. В месячном
					режиме это средняя сумма за год при постоянном окладе, а не выплата за
					каждый месяц. Разбор «оклад → на руки» со взносами есть в{' '}
					<Link
						href='/tools/salary-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе зарплаты
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Чего калькулятор не знает
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Он считает налог с дохода по шкале и не учитывает вычеты: стандартные
					на детей, имущественные при покупке жилья, социальные за лечение и
					обучение, инвестиционные по ИИС. Любой из них уменьшает облагаемую
					базу, а значит и налог. Не учитывает он и того, что часть доходов
					облагается отдельно от основной базы: дивиденды, доходы от продажи
					имущества и проценты по вкладам считаются по своим правилам. Ставка
					30% подходит для доходов нерезидентов, к которым не применяется
					обычная шкала. Для зарплаты по патенту, высококвалифицированных
					специалистов, граждан ЕАЭС, беженцев и работников с временным
					убежищем, участников госпрограммы переселения соотечественников, а
					также для дистанционной работы на российскую компанию выбирайте «Шкала
					13–22%». Зачёт авансовых платежей по патенту калькулятор не учитывает.
					Это налог с дохода физлица, а не с реализации: для НДС с продаж есть
					отдельный{' '}
					<Link
						href='/tools/vat-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор НДС
					</Link>
					.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Шкала и порядок расчёта сверены с{' '}
					<a
						href='https://www.nalog.gov.ru/rn64/news/activities_fts/16654690/'
						target='_blank'
						rel='noopener noreferrer'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						разъяснением ФНС
					</a>
					. Исключения для нерезидентов описаны в{' '}
					<a
						href='https://www.nalog.gov.ru/rn48/news/activities_fts/16638864/'
						target='_blank'
						rel='noopener noreferrer'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						разъяснении ФНС о зарплате иностранных работников
					</a>
					. Для районных коэффициентов и северных надбавок действуют отдельные
					правила. Этот калькулятор их не учитывает.
				</p>
			</section>
		</div>
	)
}
