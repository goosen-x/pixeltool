'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const items = [
	{ href: '/', label: 'Главная', match: (p: string) => p === '/' },
	{
		href: '/tools',
		label: 'Инструменты',
		match: (p: string) => p.startsWith('/tools')
	},
	{ href: '/blog', label: 'Блог', match: (p: string) => p.startsWith('/blog') },
	{
		href: '/contact',
		label: 'Контакты',
		match: (p: string) => p === '/contact'
	}
]

export const Navigation = () => {
	const pathname = usePathname()
	return (
		<div className='flex items-center gap-2 sm:gap-4'>
			<nav className='hidden lg:flex items-center gap-1'>
				{items.map(({ href, label, match }) => {
					const active = match(pathname)
					return (
						<Link
							key={href}
							href={href}
							aria-current={active ? 'page' : undefined}
							className={cn(
								'inline-flex cursor-pointer items-center px-4 transition-colors',
								'min-h-[var(--nav-item-height)] rounded-[var(--nav-item-radius)] [corner-shape:var(--nav-item-shape)]',
								'text-[length:var(--nav-item-font-size)] leading-[var(--nav-item-line-height)] font-[number:var(--nav-item-font-weight)]',
								active
									? 'bg-[var(--nav-active-background)] text-[color:var(--nav-active-foreground)]'
									: 'text-muted-foreground hover:bg-muted hover:text-foreground'
							)}
						>
							{label}
						</Link>
					)
				})}
			</nav>
		</div>
	)
}
