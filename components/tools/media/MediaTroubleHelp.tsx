'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	osOf,
	troubleHelp,
	type MediaKind,
	type MediaTrouble,
	type Os
} from '@/lib/utils/media-check'

export function MediaTroubleHelp({
	trouble,
	kind,
	onRetry
}: {
	trouble: MediaTrouble
	kind: MediaKind
	onRetry: () => void
}) {
	const [os, setOs] = useState<Os>('other')
	useEffect(
		() => setOs(osOf(navigator.userAgent, navigator.maxTouchPoints)),
		[]
	)
	const { title, steps } = troubleHelp(trouble, kind, os)

	return (
		<div role='alert' className='mx-auto max-w-xl px-5 py-8 sm:px-6'>
			<p className='text-lg font-semibold'>{title}</p>
			<ol className='mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground'>
				{steps.map(step => (
					<li key={step}>{step}</li>
				))}
			</ol>
			<Button type='button' onClick={onRetry} className='mt-5 cursor-pointer'>
				Попробовать ещё раз
			</Button>
		</div>
	)
}
