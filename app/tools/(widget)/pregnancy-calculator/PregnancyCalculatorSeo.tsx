import Link from 'next/link'

export function PregnancyCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как узнать срок и дату родов
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Калькулятор показывает предполагаемую дату родов, срок на сегодня и
					дату декрета. Сначала выберите способ расчёта и введите свою дату.
					Врач уточняет срок по УЗИ в первом триместре и решает, нужно ли менять
					ПДР. Калькулятор не учитывает результаты УЗИ и не оценивает течение
					беременности.{' '}
					<a
						href='https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						Калькулятор NHS
					</a>{' '}
					тоже использует первый день последней менструации и длину цикла. При
					нерегулярном цикле такой расчёт менее надёжен.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Акушерский срок и правило Негеле
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Акушерский срок отсчитывается от первого дня последней менструации, а
					не от зачатия. Так принято в женской консультации, потому что дату
					зачатия обычно никто не знает, а дату менструации помнят. Из-за этого
					в первые две недели «беременности» её формально ещё нет.
					Предполагаемую дату родов по правилу Негеле получают так: первый день
					последней менструации плюс 280 дней, то есть сорок недель.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Весь срок делят на три триместра, границы считают в акушерских
					неделях:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Триместр</th>
								<th className='py-2 pr-4 font-medium'>Недели</th>
								<th className='py-2 font-medium'>Что происходит</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Первый</td>
								<td className='py-2 pr-4 font-mono'>0–13 нед. 6 дн.</td>
								<td className='py-2'>
									закладка органов, первый скрининг на 11–13 неделе
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Второй</td>
								<td className='py-2 pr-4 font-mono'>14–27 нед. 6 дн.</td>
								<td className='py-2'>второй скрининг, рост плода</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Третий</td>
								<td className='py-2 pr-4 font-mono'>с 28 недель</td>
								<td className='py-2'>
									декретный отпуск с 30 недели, подготовка к родам
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Зачем поправка на длину цикла
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Правило Негеле выведено для цикла в 28 дней, когда овуляция приходится
					примерно на его середину. При более длинном цикле овуляция наступает
					позже, значит и роды сдвигаются вперёд: калькулятор прибавляет разницу
					между вашим циклом и 28 днями. При цикле 35 дней дата родов сдвигается
					на неделю позже, при 21 дне на неделю раньше. Срок в неделях
					сдвигается так же, поэтому в день ПДР он всегда равен 40 неделям. Если
					известна дата овуляции или оплодотворения, переключитесь на режим «По
					зачатию»: ПДР считается как эта дата плюс 266 дней. Дата полового акта
					не всегда совпадает с датой зачатия. После ЭКО дата переноса эмбриона
					тоже не подходит для этого поля: нужно учесть возраст эмбриона. Срок и
					ПДР уточняет репродуктолог.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Когда начинается декретный отпуск
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В России отпуск по беременности и родам обычно открывают с 30-й недели
					при одноплодной беременности и с 28-й при многоплодной, то есть за 70
					и 84 дня до родов. Листок нетрудоспособности выдаёт врач, калькулятор
					показывает, на какую календарную дату приходится эта неделя, чтобы
					можно было заранее спланировать дела на работе. Сумму самого пособия
					считает{' '}
					<Link
						href='/tools/maternity-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор декретных
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
