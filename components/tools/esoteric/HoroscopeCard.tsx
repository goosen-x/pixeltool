'use client'

import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Card } from '@/components/gooseui/card'
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger
} from '@/components/gooseui/tabs'
import type { Forecast } from '@/lib/utils/horoscope'
import type { ZodiacSign } from '@/lib/utils/zodiac'
import { Button } from './ui/button'
import { Glyph } from './Glyph'
import s from './horoscope.module.css'

const periods = [
	['today', 'Сегодня'],
	['month', 'Месяц'],
	['year', 'Год']
] as const

export function HoroscopeCard({ sign }: { sign: ZodiacSign }) {
	const [readings, setReadings] = useState<Forecast[] | null>(null)
	const [attempt, retry] = useState(0)
	useEffect(() => {
		const controller = new AbortController()
		let timer: ReturnType<typeof setTimeout>
		async function load() {
			try {
				const response = await fetch('/api/horoscope', {
					signal: controller.signal
				})
				if (!response.ok) throw new Error()
				const { expires, readings } = await response.json()
				if (!Array.isArray(readings) || !Number.isFinite(expires))
					throw new Error()
				if (controller.signal.aborted) return
				setReadings(readings)
				timer = setTimeout(load, Math.max(60000, expires - Date.now() + 1000))
			} catch {
				if (!controller.signal.aborted) setReadings([])
			}
		}
		load()
		return () => {
			controller.abort()
			clearTimeout(timer)
		}
	}, [attempt])

	const forecast = readings?.find(row => row.id === sign.id)
	return (
		<Card className={s.card}>
			<Tabs defaultValue='today' className={s.tabs}>
				<div className={s.header}>
					<div className={s.heading}>
						<span className={s.seal}>
							<Glyph s={sign} />
						</span>
						<h3>Гороскоп для {sign.nameGenitive}</h3>
					</div>
					<TabsList
						variant='navigation'
						className={s.periods}
						aria-label='Период гороскопа'
					>
						{periods.map(([id, label]) => (
							<TabsTrigger key={id} value={id}>
								<span className={s.periodLabel}>{label}</span>
							</TabsTrigger>
						))}
					</TabsList>
				</div>
				<div aria-live='polite' aria-atomic='true'>
					{!readings ? (
						<p className={s.loading}>Загружаем гороскоп…</p>
					) : !forecast ? (
						<div className={s.error}>
							Не удалось загрузить гороскоп.
							<Button
								type='button'
								variant='outline'
								size='sm'
								onClick={() => {
									setReadings(null)
									retry(n => n + 1)
								}}
							>
								Повторить
							</Button>
						</div>
					) : (
						periods.map(([id]) => {
							const external = id === 'today' && forecast.ignio
							return (
								<TabsContent value={id} key={id}>
									<div className={s.entries}>
										{forecast[id].map(entry => (
											<div key={entry.date}>
												<div className={s.when}>
													{entry.title && <strong>{entry.title}</strong>}
													<span>{entry.date}</span>
												</div>
												<p>{entry.text}</p>
											</div>
										))}
									</div>
									<div className={s.source}>
										<Sparkles aria-hidden='true' />
										<span>
											{external ? (
												<a href='https://ignio.com/'>Гороскоп от Ignio</a>
											) : (
												'Трактовка PixelTool'
											)}{' '}
											·{' '}
											{id === 'year'
												? 'Положение планет на середину каждого полугодия'
												: id === 'month'
													? 'Лунные фазы на 30 дней'
													: external
														? 'Общий прогноз'
														: 'Луна в полдень'}{' '}
											· МСК
										</span>
									</div>
								</TabsContent>
							)
						})
					)}
				</div>
			</Tabs>
		</Card>
	)
}
