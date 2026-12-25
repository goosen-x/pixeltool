import { FaTelegram } from 'react-icons/fa6'
import { cn } from '@/lib/utils'

/** Самолётик в значке прозрачный. Белая подложка держит его белым и в тёмной теме. */
export function TelegramIcon({ className }: { className?: string }) {
	return (
		<FaTelegram
			aria-hidden='true'
			className={cn(
				'shrink-0 bg-[radial-gradient(circle,white_60%,transparent_62%)] text-[#229ED9]',
				className
			)}
		/>
	)
}
