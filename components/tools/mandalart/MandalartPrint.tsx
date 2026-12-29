'use client'
import { useState } from 'react'
import {
	Printer,
	FileDown,
	Grid3X3,
	FilePenLine,
	ChevronDown
} from 'lucide-react'
import { Button } from '@/components/tools/esoteric/ui/button'
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/tools/esoteric/ui/popover'
import type { Plan } from '@/lib/utils/mandalart'
import { makePoster, type Format } from './poster'
import s from './print.module.css'

const options = [
	['print', 'Распечатать карту', 'Вся карта на листе А4', Printer],
	['a4', 'Скачать PDF · А4', 'Для домашнего принтера', FileDown],
	['a3', 'Скачать PDF · А3', 'Для печати в копицентре', FileDown],
	['wall', 'Плакат · 9 листов А4', 'По блоку на лист, с нумерацией', Grid3X3],
	['empty', 'Пустой шаблон · А4', 'Заполнить от руки', FilePenLine]
] as const

function printDocument(blob: Blob) {
	const frame = document.createElement('iframe')
	const url = URL.createObjectURL(blob)
	frame.className = s.frame
	frame.title = 'Карта целей для печати'
	frame.onload = () => {
		try {
			frame.contentWindow?.print()
		} catch {
			const link = document.createElement('a')
			link.href = url
			link.download = 'mandalart-a4.pdf'
			link.click()
		}
	}
	frame.src = url
	document.body.appendChild(frame)
	// Safari may return from print() before the dialog closes.
	setTimeout(() => {
		frame.remove()
		URL.revokeObjectURL(url)
	}, 120000)
}

export function MandalartPrint({ plan }: { plan: Plan }) {
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState(false)
	async function save(format: Format | 'print') {
		if (busy) return
		setBusy(true)
		setError(false)
		try {
			const pdf = await makePoster(plan, format === 'print' ? 'a4' : format)
			if (format === 'print') printDocument(pdf.output('blob'))
			else pdf.save('mandalart-' + format + '.pdf')
		} catch {
			setError(true)
		} finally {
			setBusy(false)
		}
	}
	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button variant='outline' className={s.print}>
					<Printer aria-hidden />
					Печать и PDF
					<ChevronDown aria-hidden />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align='end'
				className={s.menu}
				aria-label='Варианты печати'
			>
				{options.map(([format, name, hint, Icon]) => (
					<Button
						variant='ghost'
						key={format}
						className={s.option}
						disabled={busy}
						onClick={() => save(format)}
					>
						<Icon aria-hidden />
						<span>
							{name}
							<small>{hint}</small>
						</span>
					</Button>
				))}
				{busy && <p role='status'>Готовим PDF…</p>}
				{error && (
					<p role='alert'>
						Не удалось собрать PDF. Проверьте подключение и попробуйте ещё раз.
					</p>
				)}
			</PopoverContent>
		</Popover>
	)
}
