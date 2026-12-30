export function IncomeResult({
	title,
	gross,
	tax,
	net,
	rate,
	fromGross
}: {
	title: string
	gross: string
	tax: string
	net: string
	rate: number
	fromGross: boolean
}) {
	const rows = [
		['Начислено', gross],
		[`НДФЛ · ${rate.toFixed(2).replace('.', ',')}%`, tax],
		['На руки', net]
	]
	return (
		<div
			role='status'
			aria-label='Результат расчёта'
			aria-atomic='true'
			className='space-y-4 border-t bg-primary/5 px-4 py-5 sm:px-6'
		>
			<div>
				<h2 className='text-base font-medium'>{title}</h2>
				<p className='mt-1 text-3xl font-bold tracking-tight text-primary tabular-nums [overflow-wrap:anywhere] sm:text-4xl'>
					{fromGross ? net : gross} ₽
				</p>
			</div>
			<dl className='grid gap-2 border-t pt-3 sm:grid-cols-3 sm:gap-4'>
				{rows.map(([label, amount]) => (
					<div
						key={label}
						className='flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 sm:block'
					>
						<dt className='text-sm text-muted-foreground'>{label}</dt>
						<dd className='font-semibold tabular-nums [overflow-wrap:anywhere] sm:mt-1 sm:text-lg'>
							{amount} ₽
						</dd>
					</div>
				))}
			</dl>
		</div>
	)
}
