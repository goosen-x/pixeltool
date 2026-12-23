'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

interface OnToolPageProps {
	path: string
	children: ReactNode
}

/**
 * layout.tsx инструмента оборачивает и вложенные страницы
 * (/tools/unit-converter/mili-v-kilometry), а у них свой FAQ. Показываем блок
 * только на странице самого инструмента.
 */
export function OnToolPage({ path, children }: OnToolPageProps) {
	const pathname = usePathname()
	return pathname.split('/').pop() === path ? <>{children}</> : null
}
