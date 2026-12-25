'use client'

import { useState, useEffect } from 'react'
import { Cookie, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { readStorage, writeStorage } from '@/lib/utils/safe-storage'

export function CookieConsent() {
	const [isVisible, setIsVisible] = useState(false)

	useEffect(() => {
		// Check if user has already accepted cookies
		const hasAcceptedCookies = readStorage('local', 'cookieConsent')
		if (!hasAcceptedCookies) {
			// Show after a small delay for better UX
			const timer = setTimeout(() => setIsVisible(true), 1000)
			return () => clearTimeout(timer)
		}
	}, [])

	const handleAccept = () => {
		writeStorage('local', 'cookieConsent', 'accepted')
		setIsVisible(false)
	}

	const handleDecline = () => {
		writeStorage('local', 'cookieConsent', 'declined')
		setIsVisible(false)
	}

	if (!isVisible) return null

	// Баннер выезжает обычной CSS-анимацией, без framer-motion: у чистого
	// профиля (а PageSpeed всегда приходит именно таким) он всплывает через
	// секунду после гидратации, и тащить ради него в стартовый бандл
	// анимационную библиотеку с пружиной незачем.
	return (
		// z-40, а не z-50: у модалок Radix тот же z-50, но портал вставляется в
		// конец body и выигрывает по порядку в DOM. Баннер ложился поверх
		// шторки поиска на мобильном, закрывая нижнюю треть результатов, и при
		// этом сам не нажимался — Radix глушит pointer-events на body
		<div className='animate-fade-in fixed right-0 bottom-0 left-0 z-40 p-4 pr-[calc(1rem+var(--safe-r))] pb-[calc(1rem+var(--safe-b))] pl-[calc(1rem+var(--safe-l))]'>
			<div className='mx-auto max-w-2xl'>
				<div className='relative rounded-xl bg-card/95 backdrop-blur-md border shadow-lg p-4 sm:p-5'>
					<button
						onClick={handleDecline}
						className='absolute top-3 right-3 p-1.5 rounded-lg hover:bg-muted transition-colors'
						aria-label='Закрыть'
					>
						<X className='h-4 w-4' />
					</button>

					<div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 sm:pr-10'>
						<div className='flex-shrink-0 hidden sm:block'>
							<div className='w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center'>
								<Cookie className='h-5 w-5 text-primary' />
							</div>
						</div>

						<div className='flex-1'>
							<p className='pr-8 text-sm text-foreground sm:pr-0'>
								Мы используем файлы cookie для улучшения вашего опыта.
								Продолжая, вы соглашаетесь с их использованием.
							</p>
						</div>

						<Button
							onClick={handleAccept}
							size='sm'
							className='w-full flex-shrink-0 sm:w-auto'
						>
							Принять
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
