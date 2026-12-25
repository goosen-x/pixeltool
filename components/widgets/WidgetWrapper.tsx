'use client'

import { useEffect, useState, useRef, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { WidgetSkeleton } from './WidgetSkeleton'
import { ProgressBar } from '@/components/ui/progress-bar'

interface WidgetWrapperProps {
	children: React.ReactNode
}

const noSubscription = () => () => {}

export function WidgetWrapper({ children }: WidgetWrapperProps) {
	const pathname = usePathname()
	const [isLoading, setIsLoading] = useState(false)
	const [showContent, setShowContent] = useState(true)
	// Страница, открытая с нуля, показывается сразу: проявление с нулевой
	// прозрачности прятало уже пришедший текст ещё на полсекунды (это и был LCP).
	// Плавно появляется только инструмент, на который перешли внутри сайта.
	const isFirstLoad = useSyncExternalStore(
		noSubscription,
		() => false,
		() => true
	)
	const [fadeIn, setFadeIn] = useState(!isFirstLoad)
	const previousPathRef = useRef(pathname)
	const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
	const contentTimeoutRef = useRef<NodeJS.Timeout | null>(null)

	useEffect(() => {
		// Check if we're navigating between different widgets
		const currentWidget = pathname.split('/').pop()
		const previousWidget = previousPathRef.current.split('/').pop()

		// Only show loading if navigating between different widgets
		if (currentWidget !== previousWidget && previousWidget !== undefined) {
			// Hide content immediately
			setShowContent(false)
			setFadeIn(true)

			// Show skeleton after a brief delay
			if (contentTimeoutRef.current) {
				clearTimeout(contentTimeoutRef.current)
			}

			contentTimeoutRef.current = setTimeout(() => {
				setIsLoading(true)
			}, 100)

			// Clear any existing loading timeout
			if (loadingTimeoutRef.current) {
				clearTimeout(loadingTimeoutRef.current)
			}

			// Hide skeleton and show content
			loadingTimeoutRef.current = setTimeout(() => {
				setIsLoading(false)
				setShowContent(true)
			}, 500)
		}

		previousPathRef.current = pathname

		return () => {
			if (loadingTimeoutRef.current) {
				clearTimeout(loadingTimeoutRef.current)
			}
			if (contentTimeoutRef.current) {
				clearTimeout(contentTimeoutRef.current)
			}
		}
	}, [pathname])

	if (isLoading) {
		return (
			<>
				<ProgressBar isLoading={true} />
				<WidgetSkeleton />
			</>
		)
	}

	if (!showContent) {
		return null
	}

	return (
		<>
			<ProgressBar isLoading={isLoading} />
			<div key={pathname} className={fadeIn ? 'animate-fade-in' : undefined}>
				{children}
			</div>
		</>
	)
}
