'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toolBar, toolIconButton } from '@/lib/ui/tool-pill'
import { useSystemInfo } from '@/lib/hooks/widgets'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { SystemInfoSeo } from './SystemInfoSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	DEVICE_TYPE_LABELS,
	orientationLabel
} from '@/lib/data/system-info-data'

export default function SystemInfoPage() {
	const widget = getWidgetById('system-info')!

	const {
		mounted,
		systemInfo,
		deviceInfo,
		isRefreshing,
		copiedItem,
		copyToClipboard,
		refresh,
		getDeviceName
	} = useSystemInfo({
		translations: {
			copied: '__ITEM__ скопировано',
			copyError: 'Не удалось скопировать',
			refreshed: 'Данные обновлены'
		}
	})

	// Данные о браузере известны только на клиенте, поэтому до монтирования
	// показывать нечего. Пульсирующая заглушка тут врала бы: ничего не
	// «загружается», значения появляются в тот же кадр после гидратации.
	// Значения появляются только после гидратации, но текстовая часть страницы
	// от браузера не зависит: если отдавать до монтирования голую карточку, в
	// серверном HTML не останется ни разметки виджета, ни SEO-блока, и краулер
	// увидит пустую страницу.
	if (!mounted || !systemInfo || !deviceInfo) {
		return (
			<WidgetSEOWrapper widget={widget}>
				<Card className='overflow-hidden p-0'>
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Читаем параметры браузера…
					</p>
				</Card>
				<ToolScreenshot slug='system-info' />
				<SystemInfoSeo />
			</WidgetSEOWrapper>
		)
	}

	const yesNo = (value: boolean) => (value ? 'да' : 'нет')

	// Всё, что инструмент знает о посетителе, — одним списком по группам.
	// Раньше это лежало в пяти вкладках («Обзор», «Железо», «Дисплей»,
	// «Браузер», «Прочее»), и половина значений дублировалась между ними:
	// разрешение экрана встречалось на трёх вкладках из пяти.
	const groups: { title: string; rows: [string, string][] }[] = [
		{
			title: 'Устройство',
			rows: [
				['Тип', DEVICE_TYPE_LABELS[deviceInfo.type]],
				...(deviceInfo.brand
					? ([['Производитель', deviceInfo.brand]] as [string, string][])
					: []),
				...(deviceInfo.model
					? ([
							[
								deviceInfo.brand === 'Apple' ? 'Модель (по экрану)' : 'Модель',
								deviceInfo.model
							]
						] as [string, string][])
					: []),
				[
					'Операционная система',
					[deviceInfo.os, deviceInfo.osVersion ?? '(версия недоступна)']
						.filter(Boolean)
						.join(' ')
				],
				['Платформа', systemInfo.platform],
				['Архитектура', systemInfo.architecture]
			]
		},
		{
			title: 'Браузер',
			rows: [
				[
					'Браузер',
					[deviceInfo.browser, deviceInfo.browserVersion]
						.filter(Boolean)
						.join(' ')
				],
				['User-Agent', systemInfo.userAgent],
				['Язык', systemInfo.language],
				['Все языки', systemInfo.languages.join(', ')],
				['Часовой пояс', systemInfo.timezone]
			]
		},
		{
			title: 'Экран',
			rows: [
				['Расчётное разрешение (px)', deviceInfo.actualResolution],
				['Логическое разрешение (CSS)', deviceInfo.logicalResolution],
				[
					'Доступно под окно',
					`${systemInfo.availWidth} × ${systemInfo.availHeight}`
				],
				['Плотность пикселей', `${systemInfo.devicePixelRatio}×`],
				['Retina / HiDPI', yesNo(deviceInfo.isRetina)],
				['Глубина цвета', `${systemInfo.colorDepth} бит`],
				['Ориентация', orientationLabel(systemInfo.orientation)],
				...(deviceInfo.screenSize
					? ([['Диагональ', deviceInfo.screenSize]] as [string, string][])
					: []),
				...(deviceInfo.ppi
					? ([['PPI', String(deviceInfo.ppi)]] as [string, string][])
					: [])
			]
		},
		{
			title: 'Ввод и сеть',
			rows: [
				['Сенсорный экран', yesNo(systemInfo.touchSupport)],
				['Точек касания', String(systemInfo.maxTouchPoints)],
				[
					'Сеть по данным браузера',
					systemInfo.onlineStatus ? 'онлайн' : 'офлайн'
				],
				['Протокол', systemInfo.protocol],
				['Хост этой страницы', systemInfo.hostname],
				...(systemInfo.port
					? ([['Порт', systemInfo.port]] as [string, string][])
					: [])
			]
		},
		{
			title: 'Хранилище и приватность',
			rows: [
				['Cookie', yesNo(systemInfo.cookieEnabled)],
				['localStorage', yesNo(systemInfo.localStorage)],
				['sessionStorage', yesNo(systemInfo.sessionStorage)],
				['IndexedDB', yesNo(systemInfo.indexedDB)],
				[
					'Do Not Track',
					systemInfo.doNotTrack === '1'
						? 'включён'
						: systemInfo.doNotTrack === '0'
							? 'выключен'
							: 'не задан'
				],
				['Автоматизация (webdriver)', yesNo(systemInfo.webdriver)]
			]
		}
	]

	/** Плоский отчёт: то же, что на экране, но одним куском для отправки. */
	const fullReport = groups
		.map(
			group =>
				`${group.title}\n${group.rows
					.map(([label, value]) => `  ${label}: ${value}`)
					.join('\n')}`
		)
		.join('\n\n')

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: короткий ответ на вопрос «что у меня за
				    устройство и браузер». Раньше то же самое занимало три карточки
				    с градиентами, тенями и иконками во всю ширину. */}
				<div className={toolBar}>
					<div className='min-w-0'>
						<p className='text-xs text-muted-foreground'>
							Расчётное разрешение экрана, px
						</p>
						<p className='font-mono text-lg font-semibold'>
							{deviceInfo.actualResolution}
						</p>
						<p className='text-sm text-muted-foreground'>
							{[
								getDeviceName(),
								[deviceInfo.os, deviceInfo.osVersion].filter(Boolean).join(' '),
								[deviceInfo.browser, deviceInfo.browserVersion?.split('.')[0]]
									.filter(Boolean)
									.join(' ')
							].join(' · ')}
						</p>
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='sm'
							variant='ghost'
							onClick={() => copyToClipboard(fullReport, 'Отчёт')}
							title='Скопировать весь отчёт'
							className='gap-2'
						>
							{copiedItem === 'Отчёт' ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
							Скопировать отчёт
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={refresh}
							disabled={isRefreshing}
							title='Обновить данные'
							aria-label='Обновить данные'
							className={toolIconButton}
						>
							<RotateCcw
								className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
							/>
						</Button>
					</div>
				</div>

				<p className='border-t px-5 py-3 text-sm text-muted-foreground sm:px-6'>
					Данные определены автоматически. Нажмите на строку, чтобы скопировать
					значение, или скопируйте весь отчёт для техподдержки.
				</p>

				{groups.map(group => (
					<div key={group.title} className='border-t'>
						<p className='px-5 pt-4 text-sm font-medium sm:px-6'>
							{group.title}
						</p>
						<div className='grid grid-cols-1 pb-3 sm:grid-cols-2'>
							{group.rows.map(([label, value]) => (
								<button
									key={label}
									type='button'
									onClick={() => copyToClipboard(value, label)}
									title={`Скопировать: ${label}`}
									aria-label={`Скопировать: ${label}. ${value}`}
									className='group flex min-w-0 cursor-pointer flex-col items-start gap-1 px-5 py-2.5 text-left transition-colors hover:bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6'
								>
									<span className='text-sm text-muted-foreground'>{label}</span>
									<span className='flex w-full min-w-0 items-start justify-between gap-2'>
										<span className='min-w-0 break-words [overflow-wrap:anywhere] font-mono text-sm'>
											{value}
										</span>
										{copiedItem === label ? (
											<Check className='h-3.5 w-3.5 shrink-0 text-green-600 dark:text-green-400' />
										) : (
											<Copy className='h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100' />
										)}
									</span>
								</button>
							))}
						</div>
					</div>
				))}
			</Card>

			<p className='mt-6 px-1 text-sm text-muted-foreground'>
				Разрешение рассчитано как размер экрана в CSS-пикселях, умноженный на
				коэффициент плотности (DPR). Округление и масштаб страницы могут
				исказить результат. Точное разрешение матрицы смотрите в настройках
				устройства. Браузер может скрывать версию ОС и модель. Процессор, объём
				памяти и состояние дисков этот инструмент не определяет. Параметры
				считываются локально и не отправляются инструментом на сервер.
			</p>

			<ToolScreenshot slug='system-info' />
			<SystemInfoSeo />
		</WidgetSEOWrapper>
	)
}
