'use client'

import { useEffect, useId, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToolSelect } from '@/components/ui/tool-select'
import { downloadBlob } from '@/lib/utils/download-blob'
import {
	PICTURE_SIZES,
	screenPicture,
	type Screen
} from '@/lib/utils/screen-test'

const picture = (blob: Blob, name: string) =>
	new File([blob], `${name}.jpg`, { type: 'image/jpeg' })

const canShare = (files: File[]) => navigator.canShare?.({ files }) ?? false

/** false, если меню «Поделиться» не открылось и картинки нужно отдать файлом. */
async function shared(files: File[]) {
	try {
		await navigator.share({ files })
		return true
	} catch (error) {
		return error instanceof DOMException && error.name === 'AbortError'
	}
}

/** Одна картинка или архив со всеми: открыть на телевизоре с флешки или в галерее телефона. */
export function ScreenPictures({ screens }: { screens: Screen[] }) {
	const id = useId()
	const [sizeId, setSizeId] = useState(PICTURE_SIZES[0].id)
	const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
	const size = PICTURE_SIZES.find(item => item.id === sizeId)!
	const several = screens.length > 1
	const [share, setShare] = useState(false)

	useEffect(() => {
		if (matchMedia('(pointer: coarse) and (orientation: portrait)').matches)
			setSizeId('phone')
		// На iPhone скачанное попадает в «Файлы», а из меню «Поделиться» картинки
		// сохраняются сразу в «Фото». Узнаём iPhone по тому, что полного экрана в нём нет
		setShare(
			!document.fullscreenEnabled && canShare([picture(new Blob(), 'a')])
		)
	}, [])

	const save = async () => {
		setState('busy')
		try {
			const files: File[] = []
			for (const [i, screen] of screens.entries())
				files.push(
					picture(
						await screenPicture(screen, size),
						`${several ? `${i + 1}-` : ''}${screen.id}-${size.width}x${size.height}`
					)
				)
			if (share && (await shared(files))) {
				// Картинки уже в «Фото» или человек передумал
			} else if (several) {
				const { default: JSZip } = await import('jszip')
				const zip = new JSZip()
				for (const file of files) zip.file(file.name, file)
				downloadBlob(
					await zip.generateAsync({ type: 'blob' }),
					`proverka-ekrana-${size.width}x${size.height}.zip`
				)
			} else downloadBlob(files[0], files[0].name)
			setState('idle')
		} catch {
			setState('failed')
		}
	}

	return (
		<div className='flex flex-wrap items-center gap-3'>
			<label htmlFor={id} className='text-sm text-muted-foreground'>
				{several ? 'Картинки для телевизора и телефона' : 'Картинка'}
			</label>
			<ToolSelect
				id={id}
				value={sizeId}
				onChange={event => setSizeId(event.target.value)}
			>
				{PICTURE_SIZES.map(item => (
					<option key={item.id} value={item.id}>
						{item.name}
					</option>
				))}
			</ToolSelect>
			<Button
				type='button'
				variant='outline'
				size='sm'
				disabled={state === 'busy'}
				onClick={save}
				className='cursor-pointer gap-2'
			>
				<Download className='size-4' />
				{share
					? several
						? 'Сохранить картинки'
						: 'Сохранить картинку'
					: several
						? 'Скачать архив'
						: 'Скачать JPG'}
			</Button>
			{state === 'failed' && (
				<p role='alert' className='text-sm text-destructive'>
					Не получилось сохранить. Выберите размер поменьше.
				</p>
			)}
		</div>
	)
}
