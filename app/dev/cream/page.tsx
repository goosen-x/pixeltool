import { notFound } from 'next/navigation'
import { dev } from '@/lib/config/env'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { BackgroundPicker } from './BackgroundPicker'

export const metadata = { title: 'Фоны для светлой темы' }

export default async function CreamPreview({
	searchParams
}: {
	searchParams: Promise<{ v?: string }>
}) {
	if (!dev) notFound()
	const { v } = await searchParams
	return (
		<BackgroundPicker initial={v}>
			<ZodiacWidget initialMonth={11} initialDay={8} expectedSign='skorpion' />
		</BackgroundPicker>
	)
}
