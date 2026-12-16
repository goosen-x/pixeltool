import Link from 'next/link'

export function CtrCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>Как считается CTR</h2>
				<p className='mt-3 text-muted-foreground'>
					CTR (click-through rate) показывает, какая доля показов закончилась
					кликом. Клики делят на показы и умножают на сто: 75 кликов на 5000
					показов дают CTR 1,5%. Обратный расчёт нужен при планировании. Если
					площадка обещает 20 000 показов, а в прошлых кампаниях CTR был около
					1%, ждите примерно 200 кликов.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если заполнить поле «Расход», калькулятор заодно покажет CPC (цену
					клика, расход ÷ клики) и CPM (цену тысячи показов, расход ÷ показы ×
					1000). Так видно, во что обходится каждый клик при вашем CTR: 3000 ₽
					на 5000 показов и 75 кликов дают CPC 40 ₽ и CPM 600 ₽.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Примеры расчёта CTR
				</h2>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Показы</th>
								<th className='py-2 pr-4 font-medium'>Клики</th>
								<th className='py-2 font-medium'>CTR</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							{[
								['100', '5', '5%'],
								['5 000', '75', '1,5%'],
								['12 800', '320', '2,5%'],
								['1 000 000', '1', '0,0001%'],
								['5 000', '0', '0%']
							].map(([impressions, clicks, ctr]) => (
								<tr key={impressions + clicks} className='border-b'>
									<td className='py-2 pr-4'>{impressions}</td>
									<td className='py-2 pr-4'>{clicks}</td>
									<td className='py-2 font-mono'>{ctr}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Формула и пример с пятью кликами на сто показов приведены в{' '}
					<a
						href='https://support.google.com/google-ads/answer/2615875?hl=ru'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						справке Google Рекламы
					</a>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какой CTR считать нормальным
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Общей нормы нет. CTR зависит от площадки, формата объявления, запроса
					и аудитории. Сравнивайте кампании в одном канале за сопоставимые
					периоды. У органической выдачи учитывайте ещё и позицию ссылки.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Для рассылок в поле «Показы» укажите доставленные письма, а в поле
					«Клики» число писем, по которым был хотя бы один переход. Если делить
					клики на открытия, получится CTOR, другой показатель. Общий CTR
					нескольких кампаний считайте по сумме кликов и сумме показов, а не как
					среднее их процентов.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					CTR показывает интерес, а не продажи
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Высокий CTR показывает, что объявление привлекает внимание, но ничего
					не говорит о том, покупают ли эти люди. Кликбейтный заголовок поднимет
					CTR и обрушит конверсию, потому что трафик придёт нецелевой. Поэтому
					CTR смотрят вместе с конверсией и стоимостью целевого действия. Для
					этого есть{' '}
					<Link
						href='/tools/conversion-rate-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор конверсии
					</Link>{' '}
					и{' '}
					<Link
						href='/tools/cpa-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор CPA
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
