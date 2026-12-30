import Link from 'next/link'
import { Code2, Github, Mail, Sparkles } from 'lucide-react'
import { Logo } from '@/components/global/Logo'
import { GooseLabsCredit } from '@/components/layout/GooseLabsCredit'
import { TelegramChannelCard } from '@/components/telegram/TelegramChannelCard'
import { widgetCategories } from '@/lib/constants/widget-categories'

export const Footer = () => {
	const year = new Date().getFullYear()

	const footerLinks = {
		tools: {
			title: 'Инструменты',
			links: [
				{ label: 'Все инструменты', href: '/tools' },
				...Object.entries(widgetCategories).map(([key, title]) => ({
					label: title,
					href: `/tools/${key}`
				}))
			]
		},
		company: {
			title: 'Компания',
			links: [
				{ label: 'О нас', href: '/about' },
				{ label: 'Блог', href: '/blog' },
				{ label: 'Контакты', href: '/contact' }
			]
		},
		legal: {
			title: 'Юридическое',
			links: [
				{ label: 'Политика конфиденциальности', href: '/privacy' },
				{ label: 'Условия использования', href: '/terms' }
			]
		}
	}

	const toolsLinksMiddle = Math.ceil(footerLinks.tools.links.length / 2)
	const toolsLinksColumns = [
		footerLinks.tools.links.slice(0, toolsLinksMiddle),
		footerLinks.tools.links.slice(toolsLinksMiddle)
	]

	const socialLinks = [
		{
			icon: Github,
			href: 'https://github.com/gooselabs-x/pixeltool',
			label: 'GitHub',
			showExternal: true
		},
		{
			icon: Mail,
			href: '/contact',
			label: 'Связаться',
			showExternal: false
		}
	]

	return (
		<footer className='safe-bleed border-t border-border/50 bg-background'>
			<div className='mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8'>
				{/* Main Footer Content */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 mb-12'>
					{/* Brand Section */}
					<div className='lg:col-span-4'>
						<Link
							href='/'
							className='inline-flex items-center gap-3 text-xl font-bold hover:opacity-80 transition-opacity mb-4'
						>
							<Logo size={32} />
							<span className='font-heading'>PixelTool</span>
						</Link>
						<p className='text-sm text-muted-foreground mb-6 leading-relaxed max-w-sm'>
							Всё нужное под рукой: QR-коды, случайные числа, конвертер единиц
							измерения и многое другое. Всё работает прямо в браузере, быстро и
							бесплатно.
						</p>

						{/* Social Links */}
						<div className='flex gap-3'>
							{socialLinks.map((social, idx) => (
								<Link
									key={idx}
									href={social.href}
									target={social.showExternal ? '_blank' : undefined}
									rel={social.showExternal ? 'noopener noreferrer' : undefined}
									className='group p-2.5 rounded-lg bg-muted/50 hover:bg-muted transition-all duration-200 border border-transparent hover:border-border/50'
									aria-label={social.label}
								>
									<social.icon className='w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors' />
								</Link>
							))}
						</div>
						<TelegramChannelCard placement='footer' className='mt-6 max-w-sm' />
					</div>

					{/* Links Sections */}
					{/* md:grid-cols-2 здесь обязателен. С 768 до 1023px внешняя сетка
					    футера уже двухколоночная, а этот блок оставался
					    четырёхколоночным — на колонку приходилось ~66px, «Политика
					    конфиденциальности» не сжимается ниже 150px, и грид распирал
					    контейнер до 850px при вьюпорте 788: горизонтальный скролл на
					    всех страницах. Четыре колонки возвращаются на lg, когда блок
					    занимает 8 из 12 колонок всей ширины.

					    break-words — про то же «Политика конфиденциальности»: слово
					    «конфиденциальности» шириной ~130px не сжимается ничем, и на
					    320 и 640px, где колонки тоже узкие, оно вылезало на 2–6px.
					    overflow-wrap наследуется, поэтому класс достаточно повесить на
					    контейнер, а не на каждую ссылку. */}
					<div className='lg:col-span-8 grid grid-cols-2 gap-8 break-words sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4'>
						{/* Tools */}
						<div className='col-span-2'>
							<p className='text-sm font-semibold mb-4 text-foreground'>
								{footerLinks.tools.title}
							</p>
							<div className='grid grid-cols-2 gap-x-6'>
								{toolsLinksColumns.map((column, columnIdx) => (
									<ul key={columnIdx} className='space-y-3'>
										{column.map((link, idx) => (
											<li key={idx}>
												<Link
													href={link.href}
													className='text-sm text-muted-foreground hover:text-foreground transition-colors'
												>
													{link.label}
												</Link>
											</li>
										))}
									</ul>
								))}
							</div>
						</div>

						{/* Company */}
						<div>
							<p className='text-sm font-semibold mb-4 text-foreground'>
								{footerLinks.company.title}
							</p>
							<ul className='space-y-3'>
								{footerLinks.company.links.map((link, idx) => (
									<li key={idx}>
										<Link
											href={link.href}
											className='text-sm text-muted-foreground hover:text-foreground transition-colors'
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>

						{/* Legal */}
						<div>
							<p className='text-sm font-semibold mb-4 text-foreground'>
								{footerLinks.legal.title}
							</p>
							<ul className='space-y-3'>
								{footerLinks.legal.links.map((link, idx) => (
									<li key={idx}>
										<Link
											href={link.href}
											className='text-sm text-muted-foreground hover:text-foreground transition-colors'
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>

				{/* Bottom Bar */}
				<div className='pt-8 border-t border-border/50'>
					<div className='flex flex-col items-center justify-between gap-2 text-sm text-muted-foreground sm:flex-row'>
						<div className='flex items-center gap-2'>
							{/* suppressHydrationWarning: см. CompactFooter */}
							<span suppressHydrationWarning>© {year} PixelTool.</span>
							<span className='hidden sm:inline'>Все права защищены.</span>
						</div>
						<GooseLabsCredit />
					</div>
				</div>
			</div>
		</footer>
	)
}
