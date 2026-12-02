import Link from 'next/link'
import { Bug, Handshake, Lightbulb } from 'lucide-react'
import { Metadata } from 'next'
import ContactForm from '@/components/contact/ContactForm'
import ContactInfo from '@/components/contact/ContactInfo'
import { FaqAccordion } from '@/components/tools/FaqAccordion'

const TITLE = 'Контакты PixelTool: сообщить об ошибке или предложить инструмент'
const DESCRIPTION =
	'Напишите, если инструмент считает неверно, не хватает функции или есть идея нового инструмента. Форма, почта pixeltool@gooselabs.ru и Telegram.'

export const metadata: Metadata = {
	title: { absolute: TITLE },
	description: DESCRIPTION,
	alternates: { canonical: '/contact' },
	openGraph: {
		title: TITLE,
		description: DESCRIPTION,
		url: 'https://pixeltool.pro/contact',
		siteName: 'PixelTool',
		type: 'website',
		locale: 'ru_RU',
		images: [
			{
				url: `https://pixeltool.pro/api/og?title=${encodeURIComponent('Контакты')}&description=${encodeURIComponent('Ошибки, идеи и сотрудничество')}&locale=ru`,
				width: 1200,
				height: 630
			}
		]
	}
}

// Force dynamic rendering to avoid build-time errors
export const dynamic = 'force-dynamic'

/** Поводы написать: карточка подставляет тему в форму через ?topic=. */
const TOPICS = [
	{
		id: 'bug',
		icon: Bug,
		title: 'Ошибка в инструменте',
		text: 'Считает неверно, не открывается на телефоне, кнопка не срабатывает. Дайте ссылку и опишите, что вводили.',
		subject: 'Ошибка в инструменте'
	},
	{
		id: 'idea',
		icon: Lightbulb,
		title: 'Идея инструмента',
		text: 'Не хватает функции или нужного инструмента нет совсем. Расскажите, какую задачу хотите решить.',
		subject: 'Идея инструмента'
	},
	{
		id: 'partner',
		icon: Handshake,
		title: 'Сотрудничество',
		text: 'Реклама, интеграция инструмента на ваш сайт, совместные материалы.',
		subject: 'Сотрудничество'
	}
] as const

const FAQS = [
	{
		question: 'Как сообщить об ошибке в инструменте?',
		answer:
			'Проще всего прямо на странице инструмента: в боковой колонке есть блок «Чего не хватило?» с кнопкой «Ошибка», сообщение сразу привяжется к нужному инструменту. Или напишите через форму на этой странице и вставьте ссылку. Помогает, если вы укажете, что вводили и что ожидали получить.'
	},
	{
		question: 'Можно предложить новый инструмент?',
		answer:
			'Да, так появилась часть инструментов на сайте. Опишите задачу, а не только название: «посчитать, сколько плитки нужно на ванную» понятнее, чем «калькулятор плитки». Идеи, которые просят чаще, делаются первыми.'
	},
	{
		question: 'Когда придёт ответ?',
		answer:
			'Обычно в течение суток в рабочие дни. Ответ придёт на почту, которую вы укажете в форме, поэтому проверьте адрес. Если вопрос срочный, быстрее написать в Telegram.'
	},
	{
		question: 'Что происходит с тем, что я отправил через форму?',
		answer:
			'Сообщение с именем и почтой попадает к команде сайта и нужно только для ответа вам. В рассылки адрес не добавляется. Подробнее в политике конфиденциальности (pixeltool.pro/privacy).'
	},
	{
		question: 'Можно разместить рекламу или встроить инструмент к себе на сайт?',
		answer:
			'Напишите через форму с темой «Сотрудничество»: что хотите разместить или какой инструмент встроить, и адрес вашего сайта. Ответим с условиями.'
	}
]

type Props = {
	searchParams: Promise<{ topic?: string }>
	params: Promise<{ locale: string }>
}

export default async function ContactPage(props: Props) {
	const [{ topic }, params] = await Promise.all([props.searchParams, props.params])
	const defaultSubject = TOPICS.find(t => t.id === topic)?.subject ?? ''

	return (
		<main className='bg-background'>
			<div className='mx-auto max-w-6xl px-5 py-12'>
				<div className='mx-auto mb-12 max-w-2xl text-center'>
					<h1 className='mb-4 text-4xl font-bold text-foreground md:text-5xl'>
						Контакты
					</h1>
					<p className='text-lg text-muted-foreground'>
						Нашли ошибку, не хватает функции или есть идея нового инструмента?
						Напишите, ответим обычно в течение суток.
					</p>
				</div>

				<div className='mb-12 grid gap-4 sm:grid-cols-3'>
					{TOPICS.map(t => (
						<Link
							key={t.id}
							href={`/contact?topic=${t.id}#form`}
							scroll={false}
							className='group cursor-pointer rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-primary/5'
						>
							<span className='mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10'>
								<t.icon className='h-5 w-5 text-primary' />
							</span>
							<span className='mb-1 block font-semibold text-foreground'>
								{t.title}
							</span>
							<span className='block text-sm text-muted-foreground'>
								{t.text}
							</span>
						</Link>
					))}
				</div>

				<div className='grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]'>
					<section
						id='form'
						className='scroll-mt-24 rounded-2xl border bg-card p-6 sm:p-8'
					>
						<h2 className='mb-6 text-2xl font-bold text-foreground'>
							Написать сообщение
						</h2>
						<ContactForm key={defaultSubject} defaultSubject={defaultSubject} />
					</section>

					<aside className='rounded-2xl border bg-card p-6 lg:self-start'>
						<h2 className='mb-6 text-lg font-bold text-foreground'>
							Или напрямую
						</h2>
						<ContactInfo locale={params.locale} />
					</aside>
				</div>

				<div className='mx-auto mt-16 max-w-3xl'>
					<FaqAccordion items={FAQS} title='Частые вопросы' withSchema />
				</div>
			</div>
		</main>
	)
}
