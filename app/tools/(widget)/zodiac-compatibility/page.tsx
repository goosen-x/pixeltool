'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Star } from 'lucide-react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ZODIAC_SIGNS as signs } from '@/lib/utils/zodiac'
import {
	compatibilityScore,
	getCompatibility
} from '@/lib/utils/zodiac-compatibility'
import { ZodiacCompatibilitySeo } from './ZodiacCompatibilitySeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import { Glyph } from '@/components/tools/esoteric/Glyph'
import { ZodiacDial } from '@/components/tools/esoteric/ZodiacDial'
import { Button } from '@/components/tools/esoteric/ui/button'
import { Label } from '@/components/tools/esoteric/ui/label'
import { Select, SelectOption } from '@/components/tools/esoteric/ui/select'
import {
	Table,
	TableHeader,
	TableRow,
	TableCell,
	TableBody,
	TableHead
} from '@/components/tools/esoteric/ui/table'
import s from '@/components/tools/esoteric/atlas.module.css'

function SignChoice({
	label,
	index,
	change
}: {
	label: string
	index: number
	change: (n: number) => void
}) {
	return (
		<Label>
			{label}
			<Select
				aria-label={label}
				value={signs[index].id}
				onValueChange={id => change(signs.findIndex(item => item.id === id))}
			>
				{signs.map(sign => (
					<SelectOption key={sign.id} value={sign.id}>
						{sign.name}
					</SelectOption>
				))}
			</Select>
		</Label>
	)
}
export default function ZodiacCompatibilityPage() {
	const [a, setA] = useState(0)
	const [b, setB] = useState(6)
	const { aspect, notes } = getCompatibility(signs[a], signs[b])
	return (
		<WidgetSEOWrapper widget={getWidgetById('zodiac-compatibility')!}>
			<Atlas title='Круг совместимости'>
				<div className={s.hero}>
					<div>
						<div className={s.art}>
							<ZodiacDial
								label='Внешнее кольцо'
								index={a}
								onChange={setA}
								outer
							/>
							<div className={s.inner}>
								<ZodiacDial
									label='Внутреннее кольцо'
									index={b}
									onChange={setB}
								/>
							</div>
						</div>
						<p className={s.hint + ' text-center'}>
							Поверните каждое кольцо, чтобы выбрать пару
						</p>
					</div>
					<div className={s.panel}>
						<div className={s.answer} aria-live='polite'>
							<h3 className={s.headline}>
								{signs[a].name} и {signs[b].name}
							</h3>
							<p>
								{aspect.name} · {aspect.degrees}°
							</p>
							<p className={s.muted}>{aspect.summary}</p>
							<div
								role='img'
								className={s.ticks}
								aria-label={`Оценка ${aspect.score} из 5`}
							>
								{[1, 2, 3, 4, 5].map(i => (
									<Star
										aria-hidden
										key={i}
										fill={i <= aspect.score ? 'currentColor' : 'none'}
										strokeWidth={1.4}
									/>
								))}
							</div>
						</div>
						<div className={s.pair}>
							<SignChoice label='Первый знак' index={a} change={setA} />
							<SignChoice label='Второй знак' index={b} change={setB} />
						</div>
						<p className={s.hint}>
							<Link
								href='/tools/zodiac-sign'
								className='underline underline-offset-4'
							>
								Не знаете свой знак?
							</Link>
						</p>
					</div>
				</div>
				<div className={s.section}>
					<p>{aspect.detail}</p>
					{notes.map(note => (
						<p key={note} className={s.muted + ' mt-2'}>
							{note}
						</p>
					))}
				</div>
				<div className={s.section}>
					<h3>Таблица совместимости</h3>
					<p className={s.muted}>
						Выберите ячейку, чтобы увидеть разбор пары. Оценка от 1 до 5 зависит
						от угла между знаками.
					</p>
					<Table
						className={s.chart}
						aria-label='Таблица совместимости всех знаков зодиака'
						scrollLeftLabel='Влево'
						scrollRightLabel='Вправо'
					>
						<TableHeader>
							<TableRow>
								<TableHead />
								{signs.map(sign => (
									<TableHead
										key={sign.id}
										scope='col'
										title={sign.name}
										aria-label={sign.name}
									>
										<Glyph s={sign} />
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{signs.map((row, i) => (
								<TableRow key={row.id}>
									<TableHead scope='row' title={row.name} aria-label={row.name}>
										<span className={s.full}>{row.name}</span>
										<span className={s.compact}>
											<Glyph s={row} />
										</span>
									</TableHead>
									{signs.map((col, j) => {
										const score = compatibilityScore(row, col)
										const title =
											row.name +
											' и ' +
											col.name +
											' — ' +
											getCompatibility(row, col).aspect.name
										return (
											<TableCell key={col.id}>
												<Button
													type='button'
													variant='ghost'
													className={s.cell}
													data-score={score}
													title={title}
													aria-label={title + ', ' + score + ' из 5'}
													aria-pressed={
														(i === a && j === b) || (i === b && j === a)
													}
													onClick={() => {
														setA(i)
														setB(j)
													}}
												>
													{score}
												</Button>
											</TableCell>
										)
									})}
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</Atlas>
			<ToolScreenshot slug='zodiac-compatibility' />
			<ZodiacCompatibilitySeo />
		</WidgetSEOWrapper>
	)
}
