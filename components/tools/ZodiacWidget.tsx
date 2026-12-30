'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CalendarDays, ChevronRight } from 'lucide-react'
import { Atlas } from './esoteric/Atlas'
import { Glyph } from './esoteric/Glyph'
import { chineseZodiac } from '@/lib/utils/chinese-zodiac'
import { YearSeal } from './esoteric/YearSeal'
import yearStyles from './esoteric/chinese-year.module.css'
import { HoroscopeCard } from './esoteric/HoroscopeCard'
import { ZodiacDial } from './esoteric/ZodiacDial'
import { Button } from './esoteric/ui/button'
import { Label } from './esoteric/ui/label'
import { Input } from './esoteric/ui/input'
import { Select, SelectOption } from './esoteric/ui/select'
import {
	ZODIAC_SIGNS as all,
	daysInMonth,
	formatRange,
	ELEMENT_NAMES,
	QUALITY_NAMES,
	type ZodiacId
} from '@/lib/utils/zodiac'
import {
	calculate,
	initial,
	updated,
	months,
	ZONES,
	range,
	type Birth
} from './esoteric/birth'
import styles from './esoteric/atlas.module.css'

import { useToday } from '@/lib/hooks/useToday'

function Fields({
	birth: b,
	change,
	details,
	note
}: {
	birth: Birth
	change: (c: Partial<Birth>) => void
	details: boolean
	note: string
}) {
	const yearNow = Number(useToday().slice(0, 4)) || new Date().getFullYear()
	return (
		<div>
			<h3 className={styles.caption}>
				<CalendarDays aria-hidden='true' />
				Дата рождения
			</h3>
			<div className={styles.pickers}>
				<Select
					aria-label='День рождения'
					value={String(b.day)}
					onValueChange={v => change({ day: +v })}
				>
					{Array.from(
						{ length: daysInMonth(b.month, b.year || undefined) },
						(_, i) => (
							<SelectOption key={i} value={String(i + 1)}>
								{i + 1}
							</SelectOption>
						)
					)}
				</Select>
				<Select
					aria-label='Месяц рождения'
					value={String(b.month)}
					onValueChange={v => change({ month: +v })}
				>
					{months.map((month, i) => (
						<SelectOption key={month} value={String(i + 1)}>
							{month}
						</SelectOption>
					))}
				</Select>
				<Select
					aria-label='Год рождения'
					value={String(b.year)}
					onValueChange={v => change({ year: +v })}
				>
					<SelectOption value='0'>Год</SelectOption>
					{Array.from({ length: yearNow - 1899 }, (_, i) => (
						<SelectOption key={i} value={String(yearNow - i)}>
							{yearNow - i}
						</SelectOption>
					))}
				</Select>
			</div>
			{details && (
				<div className={styles.extra}>
					<Label>
						Время
						<Input
							type='time'
							aria-label='Время рождения'
							value={b.time}
							onChange={e => change({ time: e.target.value })}
						/>
					</Label>
					<Label>
						Часовой пояс
						<Select
							aria-label='Часовой пояс'
							value={String(b.zone)}
							onValueChange={v => change({ zone: +v })}
						>
							{ZONES.map(z => (
								<SelectOption key={z.offset} value={String(z.offset)}>
									{z.label.split(', ')[0]}
								</SelectOption>
							))}
						</Select>
					</Label>
				</div>
			)}
			<p className={styles.hint} role='status'>
				{note ||
					(b.year
						? 'Год и время важны на границе знаков.'
						: 'Укажите год рождения, чтобы узнать знак по китайскому календарю.')}
			</p>
		</div>
	)
}
interface ZodiacWidgetProps {
	initialMonth?: number
	initialDay?: number
	expectedSign?: ZodiacId
}

export function ZodiacWidget({
	initialMonth = 4,
	initialDay = 8,
	expectedSign
}: ZodiacWidgetProps) {
	const [birth, setBirth] = useState({
		...initial,
		month: initialMonth,
		day: initialDay,
		year: 0
	})
	const dialRef = useRef<HTMLDivElement>(null)
	const [manual, setManual] = useState<number | null>(null)
	const { signs: calculated, details, note } = calculate(birth)
	const signs = manual === null ? calculated : [all[manual]]
	const [sign, other] = signs
	const year = chineseZodiac(birth.year, birth.month, birth.day)
	return (
		<Atlas title='Зодиакальный круг'>
			<div className={styles.hero}>
				<div className={styles.art}>
					<ZodiacDial
						ref={dialRef}
						index={all.indexOf(sign)}
						second={other && all.indexOf(other)}
						onChange={n =>
							setManual(
								calculated.length === 1 && all[n] === calculated[0] ? null : n
							)
						}
					/>
					<div className={styles.dialAction}>
						<p className={styles.hint} aria-hidden={manual !== null}>
							Поверните диск или выберите знак
						</p>
						<Button
							type='button'
							className={styles.ghost}
							variant='outline'
							disabled={manual === null}
							aria-hidden={manual === null}
							onClick={() => {
								dialRef.current?.focus({ preventScroll: true })
								setManual(null)
							}}
						>
							По дате рождения — {calculated.map(s => s.name).join(' или ')}
						</Button>
					</div>
				</div>
				<div className={styles.panel}>
					<div className={styles.answer} aria-live='polite'>
						<h3 className={styles.headline}>
							{signs.map(s => s.name).join(' или ')}
						</h3>
						{other ? (
							<p>Пограничная дата</p>
						) : (
							<>
								<p>{formatRange(sign)}</p>
								<p className={styles.muted}>
									{ELEMENT_NAMES[sign.element]} · {QUALITY_NAMES[sign.quality]}{' '}
									· {sign.ruler}
								</p>
							</>
						)}
						<div className={styles.signLinks}>
							{signs.map(item => (
								<Link
									key={item.id}
									className={styles.signLink}
									href={
										item.id === expectedSign
											? '#sign-guide'
											: '/tools/zodiac-sign/' + item.id
									}
								>
									{other ? item.name : 'Характеристика и совместимость'}
									<ArrowRight size={16} aria-hidden />
								</Link>
							))}
						</div>
					</div>
					<Fields
						birth={birth}
						details={details}
						note={note}
						change={change => {
							setManual(null)
							setBirth(old => updated(old, change))
						}}
					/>
					{expectedSign && !calculated.some(s => s.id === expectedSign) && (
						<p className={styles.hint}>
							Дата выходит за границы знака на этой странице.
						</p>
					)}
				</div>
			</div>
			<div aria-live='polite' aria-atomic='true'>
				{year && (
					<section className={yearStyles.year} aria-label='Китайский календарь'>
						<div className={yearStyles.identity}>
							<YearSeal animal={year.animal} />
							<div>
								<p className={yearStyles.label}>Китайский календарь</p>
								<h3>{year.title}</h3>
								<p className={yearStyles.dates}>{year.range}</p>
							</div>
						</div>
						<div className={yearStyles.details}>
							<p className={yearStyles.traits}>
								<span
									className={yearStyles.swatch}
									style={{ backgroundColor: year.swatch }}
								/>
								Цвет года — {year.color} · {year.polarity}
							</p>
							<p>{year.meaning}</p>
							{year.previous && (
								<p className={yearStyles.note}>
									На дату рождения китайский Новый год ещё не наступил, поэтому
									знак относится к {year.lunarYear} году.
								</p>
							)}
						</div>
					</section>
				)}
			</div>
			{!other && <HoroscopeCard sign={sign} />}
			{!expectedSign && (
				<div className={styles.list}>
					{all.map(s => (
						<Link
							key={s.id}
							href={'/tools/zodiac-sign/' + s.id}
							className={
								styles.row + (signs.includes(s) ? ' ' + styles.active : '')
							}
						>
							<Glyph s={s} />
							<strong>{s.name}</strong>
							<span className={styles.full}>{formatRange(s)}</span>
							<span className={styles.compact}>{range(s)}</span>
							<ChevronRight size={16} aria-hidden />
						</Link>
					))}
				</div>
			)}
		</Atlas>
	)
}
