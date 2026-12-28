import Link from 'next/link'

export function VacationPayCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему в отпуске «теряются» деньги
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Зарплату за отработанную часть месяца считают по рабочим дням, а
					отпускные платят за календарные дни отпуска, включая выходные. Поэтому
					итог за месяц может отличаться от обычного оклада. Разница зависит от
					дат отпуска, числа рабочих дней в месяце и среднего заработка за
					расчётный период.
				</p>
				<p className='mt-3 text-muted-foreground'>
					При одинаковом окладе и среднем заработке отпуск обычно выгоднее в
					месяцах с большим числом рабочих дней. Посмотреть их количество можно
					в{' '}
					<Link
						href='/tools/production-calendar'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						производственном календаре
					</Link>
					. Нерабочие праздничные дни в отпуск не включаются и не оплачиваются
					как отпускные.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Пример по формуле калькулятора для отпуска в 28 дней при полном
					расчётном периоде (12 месяцев, делитель 351,6 календарного дня):
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Оклад в месяц</th>
								<th className='py-2 pr-4 font-medium'>Отпускные начислено</th>
								<th className='py-2 font-medium'>На руки при НДФЛ 13%</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>50 000 ₽</td>
								<td className='py-2 pr-4 font-mono'>47 781,57 ₽</td>
								<td className='py-2 font-mono'>41 569,57 ₽</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>100 000 ₽</td>
								<td className='py-2 pr-4 font-mono'>95 563,14 ₽</td>
								<td className='py-2 font-mono'>83 140,14 ₽</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>150 000 ₽</td>
								<td className='py-2 pr-4 font-mono'>143 344,71 ₽</td>
								<td className='py-2 font-mono'>124 709,71 ₽</td>
							</tr>
						</tbody>
					</table>
					<p className='mt-2 text-sm text-muted-foreground'>
						В примерах оклад не менялся, исключаемых периодов не было, доход
						вместе с отпускными не превышает 2,4 млн ₽ с начала года. НДФЛ
						округлён до рублей при нулевой базе до выплаты.
					</p>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что входит в расчётный период
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Берутся 12 календарных месяцев перед отпуском. В заработок входят
					начисленная зарплата до НДФЛ, учитываемые премии и надбавки.
					Посчитать, сколько из оклада реально приходит на руки, можно в{' '}
					<Link
						href='/tools/salary-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе зарплаты
					</Link>
					. Не входят прошлые отпускные, больничные и командировочные: эти дни
					из периода исключаются вместе с выплатами, для больничных суммы
					удобнее проверить в{' '}
					<Link
						href='/tools/sick-leave-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе больничного
					</Link>
					. Поэтому в поле «полных месяцев» ставят только те, что отработаны
					целиком, а остаток пересчитывают в календарные дни отдельно.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Число 29,3 не выдумано
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Среднемесячное число календарных дней 29,3 установлено статьёй 139 ТК
					РФ. Для полного года средний дневной заработок равен заработку за
					расчётный период, делённому на 12 × 29,3. Сумма отпускных равна
					среднему дневному заработку, умноженному на оплачиваемые дни отпуска.
					Порядок расчёта с 1 сентября 2025 года закреплён в{' '}
					<a
						href='https://legalacts.ru/doc/postanovlenie-pravitelstva-rf-ot-24042025-n-540-ob-osobennostjakh/'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						постановлении Правительства РФ № 540, пункт 10
					</a>
					.
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как учесть неполный месяц
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для каждого неполного месяца разделите 29,3 на число календарных дней
					месяца и умножьте на число календарных дней, которые остались после
					исключения больничных, отпусков и других исключаемых периодов.
					Выходные вне этих периодов учитываются. Например, 20 учитываемых дней
					в месяце из 30 дают 29,3 ÷ 30 × 20 = 19,533333… дня. В поле «Учтённые
					дни в неполных месяцах» внесите сумму таких значений, сохранив хотя бы
					шесть знаков после запятой.
				</p>
				<p className='mt-3 text-muted-foreground'>
					При 11 полных месяцах и одном таком неполном база составит 11 × 29,3 +
					19,533333… = 341,833333… дня. Если заработок за этот период равен 600
					000 ₽, за 28 дней отпуска начислят 49 146,76 ₽. Для сотрудника,
					который работает меньше года, укажите фактический заработок и месяцы
					работы. Если заработка и отработанных дней не было, нужны специальные
					правила замены периода, их калькулятор не применяет.
				</p>
			</section>
		</div>
	)
}
