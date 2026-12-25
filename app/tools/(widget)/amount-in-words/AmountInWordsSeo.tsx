import Link from 'next/link'

export function AmountInWordsSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Зачем сумму дублируют словами
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Запись словами помогает заметить лишний ноль или ошибку в разрядах.
					Введите сумму, выберите валюту и скопируйте результат в документ.
					Перед отправкой проверьте, что сумма цифрами совпадает с прописью.
					Если записи расходятся, исправьте документ.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему копейки пишут цифрами
				</h2>
				<p className='mt-3 text-muted-foreground'>
					По умолчанию инструмент оставляет копейки цифрами: «сто рублей 50
					копеек». Если нужны слова, выключите «копейки цифрами». Для долларов и
					евро переключатель называется «центы цифрами». Род учитывается:
					«двадцать одна копейка», «двадцать один цент».
				</p>

				<p className='mt-4 text-muted-foreground'>
					Доступны рубли, доллары, евро и режим без валюты. Все результаты
					записываются по-русски. Формы денежных единиц:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Валюта</th>
								<th className='py-2 pr-4 font-medium'>Основная единица</th>
								<th className='py-2 font-medium'>Разменная</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Рубли</td>
								<td className='py-2 pr-4'>рубль, рубля, рублей</td>
								<td className='py-2'>копейка, копейки, копеек</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Доллары</td>
								<td className='py-2 pr-4'>доллар, доллара, долларов</td>
								<td className='py-2'>цент, цента, центов</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Евро</td>
								<td className='py-2 pr-4'>евро, евро, евро</td>
								<td className='py-2'>цент, цента, центов</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>Просто число</td>
								<td className='py-2 pr-4'>целая, целых</td>
								<td className='py-2'>десятые, сотые… до миллионных</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Евро не склоняется вовсе, а копейка женского рода, в отличие от рубля:
					поэтому «двадцать одна копейка», но «двадцать один рубль». Это правило
					действует и внутри больших сумм.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Цифрами и прописью в одной строке
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В договоре и счёте сумму обычно пишут так: «125 430 (Сто двадцать пять
					тысяч четыреста тридцать) рублей 50 копеек». Цифры, в скобках они же
					словами, после скобки валюта и копейки. Переключатель «с цифрами в
					начале» собирает эту строку целиком, разряды разделены пробелом.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Сумму можно вставить прямо из документа: «125 430,50 руб.»,
					«1.234.567,89» и «1,234,567.89» разбираются правильно. Если после
					запятой больше двух знаков, сумма округляется до копейки, и под
					результатом видно, до какой. В списке это примечание есть у каждой
					округлённой суммы. Целая часть может содержать до 15 цифр; в режиме
					«Просто число» поддерживаются доли до миллионных.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Где ошибаются автоматические конвертеры
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В русском счёте род зависит от разряда. Рубли мужского рода, а тысячи
					женского, поэтому правильно «одна тысяча рублей», а не «один тысяча»,
					и «две тысячи», а не «два тысячи». Копейки тоже женского рода: «одна
					копейка», «две копейки». Отдельная ловушка с числами от одиннадцати до
					четырнадцати: они требуют формы «рублей», хотя оканчиваются на
					единицу, двойку и тройку. Одиннадцать рублей, а не одиннадцать рубль.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>Смежное</h2>
				<p className='mt-3 text-muted-foreground'>
					Если сумма нужна вместе с налогом, посчитать его можно в{' '}
					<Link
						href='/tools/vat-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе НДС
					</Link>
					, там итог тоже дублируется прописью. Для расчёта налога с дохода есть{' '}
					<Link
						href='/tools/ndfl-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор НДФЛ
					</Link>
					. Если в документе сумма указана в иностранной валюте, перевести её в
					рубли по курсу ЦБ поможет{' '}
					<Link
						href='/tools/currency-converter'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						конвертер валют
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
