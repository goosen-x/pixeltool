'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	toolBar,
	toolFooterBar,
	toolPill,
	toolToggleTrack,
	toolToggleOption
} from '@/lib/ui/tool-pill'
import {
	calculatePetAge,
	parsePetAge,
	DOG_SIZES,
	type Pet,
	type DogSize
} from '@/lib/pet-age-calculator'
import { PetAgeCalculatorSeo } from './PetAgeCalculatorSeo'

export default function PetAgeCalculatorPage() {
	const widget = getWidgetById('pet-age-calculator')!
	const [pet, setPet] = useState<Pet>('cat')
	const [size, setSize] = useState<DogSize>('medium')
	const [age, setAge] = useState('5')
	const [unit, setUnit] = useState<'years' | 'months'>('years')
	const parsed = parsePetAge(age)
	const years = parsed === null ? null : unit === 'years' ? parsed : parsed / 12
	const result = years === null ? null : calculatePetAge(pet, years, size)
	const max = pet === 'cat' ? 25 : 16
	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack} role='group' aria-label='Питомец'>
						{(
							[
								['cat', 'Кошка'],
								['dog', 'Собака']
							] as const
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								className={toolToggleOption(pet === value)}
								aria-pressed={pet === value}
								onClick={() => setPet(value)}
							>
								{label}
							</button>
						))}
					</div>
					<span className='text-sm text-muted-foreground'>
						Таблица {pet === 'cat' ? 'AAFP' : 'AKC'}
					</span>
				</div>
				<div className='grid gap-8 px-5 py-8 sm:px-6 md:grid-cols-2'>
					<div className='space-y-4'>
						<label className='block'>
							<span className='mb-2 block text-sm'>
								Возраст питомца ({unit === 'years' ? 'в годах' : 'в месяцах'})
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={age}
								onChange={event => setAge(event.target.value)}
								aria-invalid={result === null}
								aria-describedby='pet-age-help'
								className='w-full rounded-md border bg-background px-3 py-2 font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							/>
						</label>
						<div
							className={toolToggleTrack}
							role='group'
							aria-label='Единица возраста'
						>
							{(
								[
									['years', 'Годы'],
									['months', 'Месяцы']
								] as const
							).map(([value, label]) => (
								<button
									key={value}
									type='button'
									className={toolToggleOption(unit === value)}
									aria-pressed={unit === value}
									onClick={() => {
										if (parsed !== null)
											setAge(
												String(
													Number(
														(value === 'months'
															? parsed * 12
															: parsed / 12
														).toFixed(8)
													)
												)
											)
										setUnit(value)
									}}
								>
									{label}
								</button>
							))}
						</div>
						<p id='pet-age-help' className='text-sm text-muted-foreground'>
							От 0 до {unit === 'years' ? `${max} лет` : `${max * 12} месяцев`}.
							Можно вводить дроби через запятую, например 2,5 года.
						</p>
					</div>
					<div
						aria-live='polite'
						aria-atomic='true'
						className='flex min-h-[10rem] flex-col justify-center'
					>
						{result !== null ? (
							<>
								<span className='text-sm text-muted-foreground'>
									Примерный возраст по человеческим меркам
								</span>
								<span className='mt-2 font-mono text-6xl font-bold'>
									{result.toLocaleString('ru-RU', { maximumFractionDigits: 1 })}
								</span>
								<span className='mt-2 text-sm text-muted-foreground'>
									в человеческих годах
								</span>
							</>
						) : (
							<p className='text-sm text-muted-foreground'>
								Введите возраст в указанном диапазоне. За пределами таблицы
								расчёт не выполняется.
							</p>
						)}
					</div>
				</div>
				{pet === 'dog' && (
					<div className={toolFooterBar}>
						<span className='text-sm'>Размер взрослой собаки</span>
						{DOG_SIZES.map(option => (
							<button
								key={option.value}
								type='button'
								className={toolPill(size === option.value)}
								aria-pressed={size === option.value}
								onClick={() => setSize(option.value)}
							>
								{option.label}
							</button>
						))}
						<p className='w-full text-sm text-muted-foreground'>
							{DOG_SIZES.find(option => option.value === size)!.hint}. Масса во
							взрослом возрасте, не текущий вес щенка. Границы в килограммах
							округлены.
						</p>
					</div>
				)}
				<div className={toolFooterBar}>
					<p className='text-sm text-muted-foreground'>
						Условное сравнение, не прогноз продолжительности жизни. Между
						точками таблицы используется линейная интерполяция; для собак младше
						года это особенно грубая оценка.
					</p>
				</div>
			</Card>
			<PetAgeCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
