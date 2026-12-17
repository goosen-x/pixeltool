'use client'

import { useCallback, useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Copy, RefreshCw, Star, X } from 'lucide-react'
import {
	toolBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	cleanName,
	cleanSurname,
	effectiveLang,
	generateNicknames,
	PLATFORM_RULES,
	type NickLang,
	type NickPlatform,
	type NickStyle
} from '@/lib/nickname-generator'
import { NicknameGeneratorSeo } from './NicknameGeneratorSeo'

const STYLES: { value: NickStyle; label: string }[] = [
	{ value: 'cool', label: 'Крутые' },
	{ value: 'cute', label: 'Милые' },
	{ value: 'funny', label: 'Смешные' },
	{ value: 'game', label: 'Игровые' },
	{ value: 'rp', label: 'РП' }
]

const PLATFORMS: NickPlatform[] = ['any', 'minecraft', 'telegram', 'discord']

const COUNT = 12
const FAVORITES_KEY = 'nickname-generator:favorites'
const MAX_FAVORITES = 50

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

function readFavorites(): string[] {
	try {
		const raw = localStorage.getItem(FAVORITES_KEY)
		const parsed: unknown = raw ? JSON.parse(raw) : []
		return Array.isArray(parsed)
			? parsed
					.filter((x): x is string => typeof x === 'string')
					.slice(0, MAX_FAVORITES)
			: []
	} catch {
		return []
	}
}

function writeFavorites(list: string[]) {
	try {
		localStorage.setItem(FAVORITES_KEY, JSON.stringify(list))
	} catch {
		// приватный режим или переполненное хранилище: избранное живёт до перезагрузки
	}
}

export default function NicknameGeneratorPage() {
	const widget = getWidgetById('nickname-generator')!

	const [style, setStyle] = useState<NickStyle>('cool')
	const [lang, setLang] = useState<NickLang>('ru')
	const [platform, setPlatform] = useState<NickPlatform>('any')
	const [name, setName] = useState('')
	const [digits, setDigits] = useState(true)
	const [nicks, setNicks] = useState<string[]>([])
	const [copied, setCopied] = useState<string | null>(null)
	const [favorites, setFavorites] = useState<string[]>([])
	const [favCopied, setFavCopied] = useState(false)
	const [copyError, setCopyError] = useState('')

	const isRp = style === 'rp'
	const langLocked = platform !== 'any' && !isRp
	const shownLang = effectiveLang(lang, platform, style)
	const usedName = cleanName(name, isRp ? 'en' : shownLang)
	const usedSurname = isRp ? cleanSurname(name) : ''
	const invalidName = Boolean(name.trim()) && !usedName

	// Случайность только на клиенте: при генерации на сервере ники
	// разошлись бы с гидратацией.
	const regenerate = useCallback(() => {
		setNicks(
			invalidName
				? []
				: generateNicknames({
						style,
						lang,
						platform,
						name,
						digits,
						count: COUNT
					})
		)
	}, [style, lang, platform, name, digits, invalidName])

	useEffect(() => {
		regenerate()
	}, [regenerate])

	useEffect(() => {
		setFavorites(readFavorites())
	}, [])

	const copy = async (nick: string) => {
		try {
			setCopyError('')
			await navigator.clipboard.writeText(nick)
			setCopied(nick)
			setTimeout(() => setCopied(c => (c === nick ? null : c)), 1500)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите ник и скопируйте его вручную.'
			)
		}
	}

	const toggleFavorite = (nick: string) => {
		setFavorites(prev => {
			const next = prev.includes(nick)
				? prev.filter(n => n !== nick)
				: [nick, ...prev].slice(0, MAX_FAVORITES)
			writeFavorites(next)
			return next
		})
	}

	const copyFavorites = async () => {
		try {
			setCopyError('')
			await navigator.clipboard.writeText(favorites.join('\n'))
			setFavCopied(true)
			setTimeout(() => setFavCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать избранное. Попробуйте разрешить доступ к буферу обмена в браузере.'
			)
		}
	}

	const rule = PLATFORM_RULES[platform]

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap gap-1.5'>
						{STYLES.map(option => (
							<button
								key={option.value}
								type='button'
								onClick={() => setStyle(option.value)}
								aria-pressed={style === option.value}
								className={toolPill(style === option.value)}
							>
								{option.label}
							</button>
						))}
					</div>
					<div
						className={cn(
							toolToggleTrack,
							'sm:ml-auto',
							langLocked && 'opacity-60'
						)}
						title={
							langLocked ? `${rule.label} принимает только латиницу` : undefined
						}
					>
						{(
							[
								['ru', 'Русские'],
								['en', 'Английские']
							] as [NickLang, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								disabled={langLocked}
								onClick={() => setLang(value)}
								aria-pressed={shownLang === value}
								className={cn(
									toolToggleOption(shownLang === value),
									langLocked && 'cursor-not-allowed'
								)}
							>
								{label}
							</button>
						))}
					</div>
				</div>

				<div className='flex flex-wrap items-center gap-2 border-b px-5 py-3 sm:px-6'>
					<span className='text-sm text-muted-foreground'>Платформа</span>
					{PLATFORMS.map(p => (
						<button
							key={p}
							type='button'
							onClick={() => setPlatform(p)}
							aria-pressed={platform === p}
							className={toolPill(platform === p)}
						>
							{PLATFORM_RULES[p].label}
						</button>
					))}
					<button
						type='button'
						onClick={() => setDigits(d => !d)}
						aria-pressed={digits}
						disabled={isRp}
						className={cn(
							toolPill(digits && style !== 'rp'),
							isRp && 'cursor-not-allowed opacity-60'
						)}
					>
						С цифрами
					</button>
				</div>
				<p className='border-t bg-muted/30 px-5 py-3 text-sm text-muted-foreground sm:px-6'>
					{isRp
						? 'РП-ник собирается как Имя_Фамилия латиницей и без цифр: такой формат обычно требуют RP-серверы. Имя и фамилию можно вписать через пробел. '
						: ''}
					{platform === 'any'
						? 'Длина от 3 до 24 символов. Занятость ника проверяйте в игре или соцсети.'
						: `${rule.label}: от ${rule.min} до ${rule.max} символов, ${rule.chars}. Занятость ника проверяйте в приложении.`}
				</p>
				<div className='border-b px-5 py-4 sm:px-6'>
					<label className='block max-w-sm'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							{isRp
								? 'Своё имя или имя и фамилия, необязательно'
								: 'Своё имя или слово, необязательно'}
						</span>
						<input
							type='text'
							value={name}
							onChange={event => setName(event.target.value)}
							placeholder={
								isRp
									? 'Например, Дима или Маша Петрова'
									: 'Например, Дима или Kira'
							}
							maxLength={40}
							aria-invalid={invalidName}
							aria-describedby='nickname-name-hint'
							aria-label='Своё имя или слово'
							className={inputClass}
						/>
					</label>
					<p
						id='nickname-name-hint'
						className='mt-2 text-sm text-muted-foreground'
						role='status'
					>
						{invalidName
							? 'Введите имя или слово буквами. Для латинского ника подойдут латиница и кириллица.'
							: usedName
								? `В ник попадёт: ${[usedName, usedSurname].filter(Boolean).join('_')}. Берём только буквы, до 12 в каждом слове${isRp ? '.' : ', и только первое слово.'}`
								: 'Оставьте поле пустым, чтобы получить случайные ники.'}
					</p>
				</div>

				<div className='px-5 py-6 sm:px-6'>
					<div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
						<Button
							disabled={invalidName}
							onClick={regenerate}
							className='cursor-pointer'
						>
							<RefreshCw className='mr-2 h-4 w-4' />
							Ещё варианты
						</Button>
						<span className='text-sm text-muted-foreground'>
							Нажмите на ник, чтобы скопировать
						</span>
					</div>
					{nicks.length > 0 ? (
						<ul className='grid gap-2 sm:grid-cols-2'>
							{nicks.map(nick => {
								const fav = favorites.includes(nick)
								return (
									<li
										key={nick}
										className='group flex items-center rounded-lg border bg-background'
									>
										<button
											type='button'
											onClick={() => copy(nick)}
											title='Нажмите, чтобы скопировать'
											className='flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-l-lg px-3 py-2.5 text-left hover:bg-muted/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
										>
											<span className='min-w-0 text-base font-semibold text-foreground [overflow-wrap:anywhere]'>
												{nick}
											</span>
											{copied === nick ? (
												<Check className='ml-auto h-4 w-4 shrink-0 text-green-600 dark:text-green-400' />
											) : (
												<Copy className='ml-auto h-4 w-4 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100' />
											)}
										</button>
										<button
											type='button'
											onClick={() => toggleFavorite(nick)}
											aria-pressed={fav}
											title={fav ? 'Убрать из избранного' : 'В избранное'}
											aria-label={`${fav ? 'Убрать' : 'Сохранить'} ${nick} ${fav ? 'из избранного' : 'в избранное'}`}
											className='cursor-pointer rounded-r-lg px-3 py-2.5 text-muted-foreground hover:bg-muted/50 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
										>
											<Star
												className={cn(
													'h-4 w-4',
													fav && 'fill-yellow-400 text-yellow-500'
												)}
											/>
										</button>
									</li>
								)
							})}
						</ul>
					) : (
						<p className='py-10 text-center text-sm text-muted-foreground'>
							{invalidName
								? 'Исправьте имя в поле выше или очистите его.'
								: name.trim()
									? `Под правила ${rule.label} с этим именем не подобрать вариантов: попробуйте имя короче`
									: 'Подбираем ники…'}
						</p>
					)}
					{isRp && usedName && usedSurname && nicks.length === 1 && (
						<p className='mt-3 text-sm text-muted-foreground'>
							Имя и фамилия заданы, поэтому получился один ник. Оставьте только
							имя, чтобы подобрать разные фамилии.
						</p>
					)}
				</div>

				<p role='status' className='px-5 text-sm text-muted-foreground sm:px-6'>
					{copyError ||
						(copied
							? `Скопировано: ${copied}`
							: favCopied
								? 'Избранное скопировано'
								: '')}
				</p>

				{favorites.length > 0 && (
					<div className='border-t px-5 py-4 sm:px-6'>
						<div className='mb-2 flex items-center gap-2'>
							<span className='text-sm text-muted-foreground'>
								Избранное ({favorites.length})
							</span>
							<Button
								size='icon'
								variant='ghost'
								onClick={copyFavorites}
								title='Скопировать всё избранное'
								className={cn(toolIconButton, 'ml-auto')}
							>
								{favCopied ? (
									<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
								) : (
									<Copy className='h-4 w-4' />
								)}
							</Button>
						</div>
						<div className='flex flex-wrap gap-1.5'>
							{favorites.map(nick => (
								<span
									key={nick}
									className='inline-flex items-center rounded-full border bg-background text-sm'
								>
									<button
										type='button'
										onClick={() => copy(nick)}
										title='Скопировать'
										className='cursor-pointer rounded-l-full py-1 pl-3 pr-1.5 hover:text-primary'
									>
										{nick}
									</button>
									<button
										type='button'
										onClick={() => toggleFavorite(nick)}
										title='Убрать из избранного'
										aria-label={`Убрать ${nick} из избранного`}
										className='cursor-pointer rounded-r-full py-1 pl-1 pr-2 text-muted-foreground hover:text-foreground'
									>
										<X className='h-3.5 w-3.5' />
									</button>
								</span>
							))}
						</div>
					</div>
				)}
			</Card>

			<NicknameGeneratorSeo />
		</WidgetSEOWrapper>
	)
}
