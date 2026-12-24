'use client'

import { useTheme } from 'next-themes'
import { Toaster as Sonner, ToasterProps } from 'sonner'

const Toaster = ({ ...props }: ToasterProps) => {
	const { theme = 'system' } = useTheme()

	return (
		<Sonner
			theme={theme as ToasterProps['theme']}
			className='toaster group'
			offset={{
				right: 'calc(24px + var(--safe-r))',
				bottom: 'calc(24px + var(--safe-b))'
			}}
			mobileOffset={{
				left: 'calc(16px + var(--safe-l))',
				right: 'calc(16px + var(--safe-r))',
				bottom: 'calc(16px + var(--safe-b))'
			}}
			style={
				{
					'--normal-bg': 'var(--popover)',
					'--normal-text': 'var(--popover-foreground)',
					'--normal-border': 'var(--border)'
				} as React.CSSProperties
			}
			{...props}
		/>
	)
}

export { Toaster }
