'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { BirthDateField } from '@/components/tools/BirthDateField'
import { COUPLE_MEANINGS } from '@/lib/data/destiny-matrix-couple'
import {
	calculateCoupleMatrix,
	getArcana,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'

const MATRIX_PATH = '/tools/destiny-matrix-calculator'

/** Места общей матрицы, под которые нет отдельного текста пары. */
const EXTRA_POINTS: { key: FullPointKey; label: string }[] = [
	{ key: 'day', label: 'Какими вас видят' },
	{ key: 'month', label: 'Что вдохновляет' },
	{ key: 'year', label: 'Быт и деньги' },
	{ key: 'r1', label: 'Линия любви' }
]

function parseIso(value: string) {
	const [year, month, day] = value.split('-').map(Number)
	return year && month && day ? { day, month, year } : null
}

function MainPoint({
	title,
	number,
	text
}: {
	title: string
	number: number
	text: string
}) {
	const arcana = getArcana(number)
	return (
		<div className='flex gap-4'>
			{arcana.image && (
				<Image
					src={arcana.image}
					alt=''
					width={80}
					height={120}
					className='h-auto w-20 shrink-0 self-start rounded-md border'
				/>
			)}
			<div>
				<h2 className='text-lg font-semibold'>{title}</h2>
				<Link
					href={`${MATRIX_PATH}/${number}-arkan`}
					className='cursor-pointer text-sm font-medium text-primary hover:underline'
				>
					{number} аркан, {arcana.name}
				</Link>
				<p className='mt-2 text-muted-foreground'>{text}</p>
			</div>
		</div>
	)
}

export function CoupleMatrixCalculator() {
	const [first, setFirst] = useState('')
	const [second, setSecond] = useState('')

	const result = useMemo(() => {
		const a = parseIso(first)
		const b = parseIso(second)
		return a && b ? calculateCoupleMatrix(a, b) : null
	}, [first, second])

	return (
		<Card className='overflow-hidden p-0'>
			<div className='mx-auto grid w-full max-w-xl gap-4 px-5 py-8 sm:grid-cols-2 sm:px-6'>
				<BirthDateField
					label='Ваша дата рождения'
					value={first}
					onChange={setFirst}
				/>
				<BirthDateField
					label='Дата рождения партнёра'
					value={second}
					onChange={setSecond}
				/>
				{!result && (
					<p className='text-center text-sm text-muted-foreground sm:col-span-2'>
						Введите обе даты, например 17.03.1994 и 08.04.1992
					</p>
				)}
			</div>

			{result && (
				<div
					className='space-y-8 border-t px-5 py-8 sm:px-6'
					aria-live='polite'
				>
					<MainPoint
						title='На чём держится пара'
						number={result.center}
						text={
							COUPLE_MEANINGS[result.center]?.center ??
							getArcana(result.center).meaning
						}
					/>
					<MainPoint
						title='Где копится трение'
						number={result.fourth}
						text={
							COUPLE_MEANINGS[result.fourth]?.task ??
							getArcana(result.fourth).meaning
						}
					/>
					<dl className='grid gap-4 border-t pt-6 sm:grid-cols-2'>
						{EXTRA_POINTS.map(({ key, label }) => {
							const arcana = getArcana(result[key])
							return (
								<div key={key}>
									<dt className='text-sm text-muted-foreground'>{label}</dt>
									<dd className='mt-1'>
										<Link
											href={`${MATRIX_PATH}/${arcana.number}-arkan`}
											className='cursor-pointer font-medium text-primary hover:underline'
										>
											{arcana.number}, {arcana.name}
										</Link>
										<span className='mt-1 block text-sm text-muted-foreground'>
											{arcana.meaning}
										</span>
									</dd>
								</div>
							)
						})}
					</dl>
				</div>
			)}
		</Card>
	)
}
