'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import type { ChangeEvent } from 'react'
import QRCode from 'qrcode'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Download, Copy, ImagePlus, Smartphone, X } from 'lucide-react'
import { toast } from 'sonner'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { QrGeneratorSeo } from './QrGeneratorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const QR_SIZE = 256
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
const MAX_LOGO_BYTES = 5 * 1024 * 1024

type QRType = 'url' | 'appstore' | 'wifi'

interface WifiConfig {
	ssid: string
	password: string
	security: 'WPA' | 'WEP' | 'nopass'
	hidden: boolean
}

interface AppStoreConfig {
	platform: 'ios' | 'android' | 'universal'
	appId: string
	androidId?: string
}

function getQRData(
	qrType: QRType,
	url: string,
	wifiConfig: WifiConfig,
	appStoreConfig: AppStoreConfig
): string {
	switch (qrType) {
		case 'url':
			return url
		case 'wifi': {
			const { ssid, password, security, hidden } = wifiConfig
			return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};`
		}
		case 'appstore': {
			const { platform, appId, androidId } = appStoreConfig
			if (platform === 'ios') return `https://apps.apple.com/app/id${appId}`
			if (platform === 'android') {
				return `https://play.google.com/store/apps/details?id=${androidId || appId}`
			}

			const appData = []
			if (appId) appData.push(`ios:${appId}`)
			if (androidId) appData.push(`android:${androidId}`)
			return `${window.location.origin}/api/app-redirect/${appData.join(',')}`
		}
	}
}

function drawLogo(
	canvas: HTMLCanvasElement,
	image: HTMLImageElement,
	lightColor: string
) {
	const context = canvas.getContext('2d')!
	// Keep the background and logo together within one fifth of the QR width.
	const backgroundSize = Math.floor(canvas.width * 0.2)
	const backgroundOffset = Math.round((canvas.width - backgroundSize) / 2)
	const logoSize = backgroundSize * 0.8
	const scale = logoSize / Math.max(image.naturalWidth, image.naturalHeight)
	const width = image.naturalWidth * scale
	const height = image.naturalHeight * scale

	context.clearRect(
		backgroundOffset,
		backgroundOffset,
		backgroundSize,
		backgroundSize
	)
	context.fillStyle = `#${lightColor.replace(/^#/, '') || 'FFFFFF'}`
	context.fillRect(
		backgroundOffset,
		backgroundOffset,
		backgroundSize,
		backgroundSize
	)
	context.drawImage(
		image,
		(canvas.width - width) / 2,
		(canvas.height - height) / 2,
		width,
		height
	)
}

export default function QRGeneratorPage() {
	const widget = getWidgetById('qr-generator')!
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const logoInputRef = useRef<HTMLInputElement>(null)
	const [qrType, setQrType] = useState<QRType>('url')
	const [url, setUrl] = useState('https://example.com')
	const [darkColor, setDarkColor] = useState('#000000')
	const [lightColor, setLightColor] = useState('#FFFFFF')
	const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>(
		'M'
	)
	const [logo, setLogo] = useState<{
		image: HTMLImageElement
		name: string
	} | null>(null)
	const [isLoadingLogo, setIsLoadingLogo] = useState(false)
	const effectiveCorrection = logo ? 'H' : errorCorrection

	// WiFi settings
	const [wifiConfig, setWifiConfig] = useState<WifiConfig>({
		ssid: '',
		password: '',
		security: 'WPA',
		hidden: false
	})

	// App Store settings
	const [appStoreConfig, setAppStoreConfig] = useState<AppStoreConfig>({
		platform: 'universal',
		appId: '',
		androidId: ''
	})

	const qrOptions = useMemo(
		() => ({
			qrType,
			url,
			wifiConfig,
			appStoreConfig,
			darkColor,
			lightColor,
			effectiveCorrection,
			logo
		}),
		[
			qrType,
			url,
			wifiConfig,
			appStoreConfig,
			darkColor,
			lightColor,
			effectiveCorrection,
			logo
		]
	)
	const [renderedOptions, setRenderedOptions] = useState<
		typeof qrOptions | null
	>(null)
	const isQrReady = renderedOptions === qrOptions

	const selectLogo = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		event.target.value = ''
		if (!file) return
		if (!LOGO_TYPES.includes(file.type)) {
			toast.error('Выберите логотип в формате PNG, JPG, WebP или SVG')
			return
		}
		if (file.size > MAX_LOGO_BYTES) {
			toast.error('Размер логотипа должен быть не больше 5 МБ')
			return
		}

		setIsLoadingLogo(true)
		const objectUrl = URL.createObjectURL(file)
		try {
			const image = new Image()
			image.src = objectUrl
			await image.decode()
			if (!image.naturalWidth || !image.naturalHeight) {
				throw new Error('Logo has no dimensions')
			}
			setLogo({ image, name: file.name })
		} catch {
			toast.error('Не удалось открыть логотип. Выберите другой файл')
		} finally {
			URL.revokeObjectURL(objectUrl)
			setIsLoadingLogo(false)
		}
	}

	const downloadQR = () => {
		const canvas = canvasRef.current
		if (!canvas || !isQrReady || isLoadingLogo) return

		const link = document.createElement('a')
		link.download = `qr-code-${Date.now()}.png`
		link.href = canvas.toDataURL()
		link.click()
		toast.success('QR-код скачан')
	}

	const copyQRAsImage = async () => {
		const canvas = canvasRef.current
		if (!canvas || !isQrReady || isLoadingLogo) return

		try {
			const png = new Promise<Blob>((resolve, reject) => {
				canvas.toBlob(blob => {
					if (blob) resolve(blob)
					else reject(new Error('Could not encode the QR code as PNG'))
				}, 'image/png')
			})

			await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
			toast.success('QR-код скопирован в буфер обмена')
		} catch {
			toast.error('Ошибка копирования QR-кода')
		}
	}

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return

		const {
			qrType,
			url,
			wifiConfig,
			appStoreConfig,
			darkColor,
			lightColor,
			effectiveCorrection,
			logo
		} = qrOptions
		const data = getQRData(qrType, url, wifiConfig, appStoreConfig)
		if (!data) return

		let cancelled = false
		const render = async () => {
			try {
				const result = await QRCode.toCanvas(data, {
					color: { dark: darkColor, light: lightColor },
					errorCorrectionLevel: effectiveCorrection,
					// Use whole pixels per module so dense QR codes stay sharp in the export.
					...(logo ? { scale: 8, margin: 4 } : { width: QR_SIZE, margin: 2 })
				})
				if (cancelled) return
				if (logo) drawLogo(result, logo.image, lightColor)

				canvas.width = result.width
				canvas.height = result.height
				canvas.getContext('2d')!.drawImage(result, 0, 0)
				setRenderedOptions(qrOptions)
			} catch {
				if (!cancelled) toast.error('Ошибка генерации QR-кода')
			}
		}
		void render()

		return () => {
			cancelled = true
		}
	}, [qrOptions])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: что кодируем — слева, что делаем с готовым
				    кодом — справа. Вкладки во всю ширину убраны: три варианта
				    помещаются «таблетками» и не занимают отдельную строку. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{(
							[
								{ key: 'url', label: 'Ссылка' },
								{ key: 'appstore', label: 'Приложение' },
								{ key: 'wifi', label: 'Wi-Fi' }
							] as { key: QRType; label: string }[]
						).map(item => (
							<button
								key={item.key}
								type='button'
								onClick={() => setQrType(item.key)}
								aria-pressed={qrType === item.key}
								className={toolPill(qrType === item.key)}
							>
								{item.label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyQRAsImage}
							disabled={!isQrReady || isLoadingLogo}
							title='Скопировать картинку'
							className={toolIconButton}
						>
							<Copy className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={downloadQR}
							disabled={!isQrReady || isLoadingLogo}
							title='Скачать PNG'
							className={toolIconButton}
						>
							<Download className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='grid md:grid-cols-2'>
					{/* Поля слева, готовый код справа — как две панели base64:
					    одна карточка, разделённая линией, а не два острова. */}
					<div className='space-y-4 px-5 py-6 sm:px-6 md:border-r'>
						{qrType === 'url' && (
							<div>
								<Label htmlFor='url'>Ссылка</Label>
								<Input
									id='url'
									type='url'
									placeholder='https://example.com'
									value={url}
									onChange={e => setUrl(e.target.value)}
								/>
							</div>
						)}

						{qrType === 'appstore' && (
							<div className='space-y-4'>
								<div>
									<Label>Платформа</Label>
									<Select
										value={appStoreConfig.platform}
										onValueChange={v =>
											setAppStoreConfig({
												...appStoreConfig,
												platform: v as 'ios' | 'android' | 'universal'
											})
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value='universal'>
												<div className='flex items-center gap-2'>
													<Smartphone className='w-4 h-4' />
													Универсальная
												</div>
											</SelectItem>
											<SelectItem value='ios'>
												<div className='flex items-center gap-2'>
													<Smartphone className='w-4 h-4' />
													App Store (iOS)
												</div>
											</SelectItem>
											<SelectItem value='android'>
												<div className='flex items-center gap-2'>
													<Smartphone className='w-4 h-4' />
													Google Play
												</div>
											</SelectItem>
										</SelectContent>
									</Select>
								</div>

								{appStoreConfig.platform === 'universal' ? (
									<>
										<div className='grid md:grid-cols-2 gap-4'>
											<div>
												<Label htmlFor='iosId'>iOS App ID</Label>
												<Input
													id='iosId'
													placeholder='363590051'
													value={appStoreConfig.appId}
													onChange={e =>
														setAppStoreConfig({
															...appStoreConfig,
															appId: e.target.value
														})
													}
												/>
												<p className='text-xs text-muted-foreground mt-1'>
													Найдите в URL App Store после /id/
												</p>
											</div>
											<div>
												<Label htmlFor='androidId'>Android Package ID</Label>
												<Input
													id='androidId'
													placeholder='com.netflix.mediaclient'
													value={appStoreConfig.androidId || ''}
													onChange={e =>
														setAppStoreConfig({
															...appStoreConfig,
															androidId: e.target.value
														})
													}
												/>
												<p className='text-xs text-muted-foreground mt-1'>
													Например: com.example.app
												</p>
											</div>
										</div>
										<div className='p-3 bg-muted rounded-lg'>
											<p className='text-xs text-muted-foreground'>
												Создаст универсальную ссылку, которая откроет правильное
												приложение
											</p>
										</div>
									</>
								) : (
									<div>
										<Label htmlFor='appId'>App ID</Label>
										<Input
											id='appId'
											placeholder={
												appStoreConfig.platform === 'ios'
													? '363590051'
													: 'com.example.app'
											}
											value={
												appStoreConfig.platform === 'ios'
													? appStoreConfig.appId
													: appStoreConfig.androidId || appStoreConfig.appId
											}
											onChange={e => {
												if (appStoreConfig.platform === 'ios') {
													setAppStoreConfig({
														...appStoreConfig,
														appId: e.target.value
													})
												} else {
													setAppStoreConfig({
														...appStoreConfig,
														androidId: e.target.value
													})
												}
											}}
										/>
										<p className='text-xs text-muted-foreground mt-1'>
											{appStoreConfig.platform === 'ios'
												? 'Найдите в URL App Store после /id/'
												: 'Например: com.example.app'}
										</p>
									</div>
								)}
							</div>
						)}

						{qrType === 'wifi' && (
							<div className='space-y-4'>
								<div className='grid grid-cols-2 gap-4'>
									<div>
										<Label htmlFor='ssid'>Название сети</Label>
										<Input
											id='ssid'
											placeholder='Название Wi-Fi сети'
											value={wifiConfig.ssid}
											onChange={e =>
												setWifiConfig({ ...wifiConfig, ssid: e.target.value })
											}
										/>
									</div>
									<div>
										<Label htmlFor='password'>Пароль</Label>
										<Input
											id='password'
											type='password'
											placeholder='Пароль от Wi-Fi'
											value={wifiConfig.password}
											onChange={e =>
												setWifiConfig({
													...wifiConfig,
													password: e.target.value
												})
											}
										/>
									</div>
								</div>
								<div className='grid grid-cols-2 gap-4'>
									<div>
										<Label>Тип безопасности</Label>
										<Select
											value={wifiConfig.security}
											onValueChange={v =>
												setWifiConfig({
													...wifiConfig,
													security: v as 'WPA' | 'WEP' | 'nopass'
												})
											}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value='WPA'>WPA/WPA2</SelectItem>
												<SelectItem value='WEP'>WEP</SelectItem>
												<SelectItem value='nopass'>Без пароля</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div>
										<Label htmlFor='hidden' className='mb-2 block'>
											Скрытая сеть
										</Label>
										<div className='flex h-10 items-center'>
											<Switch
												id='hidden'
												checked={wifiConfig.hidden}
												onCheckedChange={checked =>
													setWifiConfig({ ...wifiConfig, hidden: checked })
												}
											/>
										</div>
									</div>
								</div>
							</div>
						)}

						<div className='space-y-2 border-t pt-4'>
							<p id='qr-logo-label' className='text-sm font-medium'>
								Логотип в центре
							</p>
							<div className='flex min-w-0 flex-wrap items-center gap-2'>
								<input
									ref={logoInputRef}
									type='file'
									aria-labelledby='qr-logo-label'
									accept={LOGO_TYPES.join(',')}
									onChange={selectLogo}
									hidden
								/>
								<Button
									type='button'
									size='sm'
									variant='outline'
									className='cursor-pointer'
									onClick={() => logoInputRef.current?.click()}
									disabled={isLoadingLogo}
									aria-describedby='qr-logo-hint'
								>
									<ImagePlus aria-hidden='true' />
									{isLoadingLogo
										? 'Загрузка…'
										: logo
											? 'Заменить логотип'
											: 'Добавить логотип'}
								</Button>
								{logo && (
									<div className='flex min-w-0 items-center gap-1'>
										<span
											className='truncate text-sm text-muted-foreground'
											title={logo.name}
										>
											{logo.name}
										</span>
										<Button
											type='button'
											size='icon'
											variant='ghost'
											className={toolIconButton}
											aria-label='Удалить логотип'
											title='Удалить логотип'
											disabled={isLoadingLogo}
											onClick={() => setLogo(null)}
										>
											<X aria-hidden='true' className='h-4 w-4' />
										</Button>
									</div>
								)}
							</div>
							<p id='qr-logo-hint' className='text-xs text-muted-foreground'>
								{logo
									? 'С логотипом используется максимальная коррекция ошибок (H).'
									: 'PNG, JPG, WebP или SVG до 5 МБ.'}
							</p>
						</div>
					</div>

					{/* Готовый код. Белая подложка обязательна и в тёмной теме:
					    сканеры ждут тёмный рисунок на светлом фоне. */}
					<div className='relative flex items-center justify-center bg-white p-6 dark:bg-white'>
						{!isQrReady && (
							<div className='absolute inset-x-6 mx-auto grid aspect-square max-w-64 grid-cols-8 gap-0.5 rounded bg-white p-2'>
								{[...Array(64)].map((_, index) => {
									// Deterministic pattern based on index
									const row = Math.floor(index / 8)
									const col = index % 8
									const isCornerPattern =
										// Top-left corner
										(row < 3 && col < 3) ||
										// Top-right corner
										(row < 3 && col >= 5) ||
										// Bottom-left corner
										(row >= 5 && col < 3)

									// Create a checkered pattern for the middle
									const isCheckerPattern = (row + col) % 2 === 0

									const shouldBeDark =
										isCornerPattern ||
										(row >= 3 &&
											row < 5 &&
											col >= 3 &&
											col < 5 &&
											isCheckerPattern)

									return (
										<Skeleton
											key={index}
											className={`rounded-sm ${
												shouldBeDark ? 'opacity-100' : 'opacity-30'
											}`}
										/>
									)
								})}
							</div>
						)}
						<canvas
							ref={canvasRef}
							width={QR_SIZE}
							height={QR_SIZE}
							className='block h-auto w-64 max-w-full'
							aria-label={logo ? 'QR-код с логотипом' : 'QR-код'}
							style={{
								imageRendering: 'pixelated',
								visibility: isQrReady ? 'visible' : 'hidden'
							}}
						/>
					</div>
				</div>

				{/* Полоса оформления. Раньше это был блок с заголовком «Настройки
				    QR-кода» и тремя выпадающими списками — половина экрана на то,
				    что трогают редко. */}
				<div className={toolFooterBar}>
					<div className='flex items-center gap-2'>
						<Label
							htmlFor='darkColor'
							className='text-sm text-muted-foreground'
						>
							Цвет кода
						</Label>
						<Input
							id='darkColor'
							type='color'
							value={darkColor}
							onChange={e => setDarkColor(e.target.value)}
							className='h-8 w-10 cursor-pointer p-1'
						/>
						<Input
							aria-label='Код цвета QR-кода'
							value={darkColor}
							onChange={e => setDarkColor(e.target.value)}
							placeholder='#000000'
							className='h-8 w-24 font-mono text-xs'
						/>
					</div>

					<div className='flex items-center gap-2'>
						<Label
							htmlFor='lightColor'
							className='text-sm text-muted-foreground'
						>
							Фон
						</Label>
						<Input
							id='lightColor'
							type='color'
							value={lightColor}
							onChange={e => setLightColor(e.target.value)}
							className='h-8 w-10 cursor-pointer p-1'
						/>
						<Input
							aria-label='Код цвета фона'
							value={lightColor}
							onChange={e => setLightColor(e.target.value)}
							placeholder='#FFFFFF'
							className='h-8 w-24 font-mono text-xs'
						/>
					</div>

					<div className='flex flex-wrap items-center gap-1.5 sm:ml-auto'>
						<span className='mr-1 text-sm text-muted-foreground'>
							Запас на повреждения
						</span>
						{(
							[
								{ value: 'L', label: '7%' },
								{ value: 'M', label: '15%' },
								{ value: 'Q', label: '25%' },
								{ value: 'H', label: '30%' }
							] as { value: 'L' | 'M' | 'Q' | 'H'; label: string }[]
						).map(item => (
							<button
								key={item.value}
								type='button'
								onClick={() => setErrorCorrection(item.value)}
								disabled={Boolean(logo)}
								aria-pressed={effectiveCorrection === item.value}
								title={`Уровень коррекции ошибок ${item.value}`}
								className={toolPill(
									effectiveCorrection === item.value,
									'disabled:pointer-events-none disabled:cursor-default'
								)}
							>
								{item.label}
							</button>
						))}
					</div>
				</div>
			</Card>
			<ToolScreenshot slug='qr-generator' />
			<QrGeneratorSeo />
		</WidgetSEOWrapper>
	)
}
