'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { ZodiacTable } from '@/components/tools/ZodiacTable'
import { ZodiacSignSeo } from './ZodiacSignSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { SubpageLinks } from '@/components/tools/SubpageLinks'
import { ZODIAC_PAGES } from '@/lib/constants/zodiac-pages'

export default function ZodiacSignPage() {
	const widget = getWidgetById('zodiac-sign')!

	return (
		<WidgetSEOWrapper widget={widget}>
			{/* Таблица идёт первой, а не после калькулятора. По выгрузке запросов
			    за 02–15.09.2026 весь верх спроса — справочник во множественном
			    числе: «знаки зодиака по датам» 3215 показов, «по месяцам» 733,
			    «даты знаков зодиака» 520. Запрос «знак зодиака по дате рождения»,
			    под который страница была названа, даёт 86 — в тридцать семь раз
			    меньше головного. Человек искал таблицу и первым экраном получал
			    форму ввода. */}
			<div className='mx-auto mb-6 max-w-3xl'>
				<a
					href='#birth-date'
					className='inline-flex min-h-11 cursor-pointer items-center rounded-md border px-4 py-2 font-medium text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
				>
					Узнать свой знак по дате рождения
				</a>
			</div>
			<div className='mx-auto max-w-3xl'>
				{/* H2 под второй по величине запрос «даты знаков зодиака» (938
				    показов на 10,8 месте, Вебмастер, неделя по 08.12.2026). */}
				<h2 className='text-2xl font-bold tracking-tight'>
					Даты знаков зодиака
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Даты, стихия, качество и управитель каждого знака. Название знака
					ведёт на его страницу. На стыке знаков даты зависят от года и времени
					рождения. Ниже можно определить знак по своей дате рождения.
				</p>
				<div className='mt-6'>
					<ZodiacTable />
				</div>
			</div>

			<div id='birth-date' className='mx-auto mt-12 max-w-3xl scroll-mt-28'>
				<h2 className='text-2xl font-bold tracking-tight'>
					Определить знак по дате рождения
				</h2>
			</div>
			<ZodiacWidget />

			<SubpageLinks
				parentPath='zodiac-sign'
				title='Отдельная страница по каждому знаку'
				items={ZODIAC_PAGES.map(page => ({ slug: page.id, label: page.h1 }))}
			/>

			<ToolScreenshot slug='zodiac-sign' />
			<ZodiacSignSeo />
		</WidgetSEOWrapper>
	)
}
