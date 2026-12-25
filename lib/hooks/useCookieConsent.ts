'use client'

import { useState, useEffect } from 'react'
import { readStorage } from '@/lib/utils/safe-storage'

export function useCookieConsent() {
	const [consent, setConsent] = useState<'accepted' | 'declined' | null>(null)
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		const stored = readStorage('local', 'cookieConsent')
		if (stored === 'accepted' || stored === 'declined') {
			setConsent(stored)
		}
		setIsLoading(false)
	}, [])

	const hasConsent = consent === 'accepted'
	const hasDeclined = consent === 'declined'
	const isUndecided = consent === null

	return {
		consent,
		hasConsent,
		hasDeclined,
		isUndecided,
		isLoading
	}
}
