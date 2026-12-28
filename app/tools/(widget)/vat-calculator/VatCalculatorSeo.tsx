import Link from 'next/link'
import { Formula } from '@/components/seo/Formula'

export function VatCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Начисляют и выделяют НДС по разным формулам
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Чтобы начислить НДС, умножаем сумму без налога на ставку и делим на
					100. А вот выделить налог из суммы, в которой он уже сидит, умножением
					не получится: 22% от суммы с налогом больше, чем налог внутри неё.
					Делить надо на 122 и умножать на 22, а не брать 22% от итога.
				</p>
				<Formula
					latex='\text{НДС сверху} = S \cdot \dfrac{22}{100}'
					caption='S: сумма без налога'
				/>
				<Formula
					latex='\text{НДС внутри} = S_{\text{с НДС}} \cdot \dfrac{22}{122}'
					caption='делитель 122 это 100 плюс ставка, а не 100'
				/>
				<p className='mt-3 text-muted-foreground'>
					На числах: если цена с НДС 1220 рублей, то налог внутри составляет
					220, а не 268,40. Переключатель наверху выбирает, какую из двух задач
					вы решаете.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Ставка выросла до 22%
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Основная ставка НДС с 2026 года 22% вместо прежних 20%. Ставка 10%
					применяется к отдельным продуктам, детским товарам и лекарствам,
					нулевая действует для экспорта и международных перевозок. Отдельно
					стоят 5% и 7% для упрощённой системы. Выберите ставку, которая указана
					в вашем документе или применяется к вашей операции.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Ставка</th>
								<th className='py-2 font-medium'>Когда применяется</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>0%</td>
								<td className='py-2'>
									Экспорт товаров и международные перевозки
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>10%</td>
								<td className='py-2'>
									Отдельные продукты питания, детские товары, лекарства,
									медицинские изделия, книги и периодика по установленным
									перечням
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>5% и 7%</td>
								<td className='py-2'>
									Специальные ставки для плательщиков на УСН при соблюдении
									условий
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>20%</td>
								<td className='py-2'>
									Прежняя основная ставка для отгрузок до 2026 года
								</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>22%</td>
								<td className='py-2'>
									Основная ставка для операций, не подпадающих под льготы или
									освобождение
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Для старых документов в калькуляторе есть ставка 20%. Например, из
					1200 рублей с НДС выделяется 200 рублей налога, без НДС остаётся 1000
					рублей. При исправлении счёта-фактуры по отгрузке до 2026 года
					сохраняется ставка на дату отгрузки. Это поясняет{' '}
					<a
						href='https://www.nalog.gov.ru/rn36/news/activities_fts/16596970/'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						ФНС в разъяснении о переходе на 22%
					</a>
					. Дата подписания договора сама по себе не определяет ставку.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Ставка 0% и освобождение от НДС оформляются по-разному, хотя налог в
					обоих случаях равен нулю. Выбирайте ставку по своей операции. Условия
					применения ставок описаны на{' '}
					<a
						href='https://www.nalog.gov.ru/rn77/taxation/taxes/nds/'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						сайте ФНС
					</a>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Сумма прописью для документа
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Итог с НДС калькулятор дублирует словами, копейки пишет цифрами. Такую
					запись удобно перенести в счёт или договор. Обязанность писать сумму
					прописью зависит от формы документа и требований к нему. Если нужна
					только сумма словами, используйте{' '}
					<Link
						href='/tools/amount-in-words'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						отдельный инструмент
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Точность и ограничения
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Калькулятор округляет НДС до копейки, затем рассчитывает сумму без
					налога или итог с налогом. При расчёте по отдельным строкам счёта
					общая сумма НДС может отличаться из-за округления. Вычеты, авансы,
					раздельный учёт и особенности вашего режима налогообложения
					калькулятор не учитывает. Ставки указаны на дату, которая написана в
					подвале инструмента: законодательство меняется, и сверяться стоит с
					актуальной редакцией Налогового кодекса. Если нужен не налог с
					продажи, а налог с зарплаты, для этого есть отдельный{' '}
					<Link
						href='/tools/ndfl-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор НДФЛ
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
