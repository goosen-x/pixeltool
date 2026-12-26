import { SectionWidgetsCarousel } from '@/components/homepage/SectionWidgetsCarousel'
import { HeroSection } from '@/components/homepage/HeroSection'
import { NewToolsSection } from '@/components/homepage/NewToolsSection'
import { WhyChooseSection } from '@/components/homepage/WhyChooseSection'
import { RecentToolsSection } from '@/components/homepage/RecentToolsSection'
import { ArticlesSection } from '@/components/homepage/ArticlesSection'
import { FaqSection } from '@/components/homepage/FaqSection'
import { publicWidgets } from '@/lib/constants/widgets'
import { onlineToolsCountLabel, toolsCountLabel } from '@/lib/utils/pluralize'
import { Metadata } from 'next'
import { HomePageStructuredData } from '@/components/seo/HomePageStructuredData'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'

interface Props {
	params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	// const { locale } = await params // Not needed for Russian-only

	// Термы и порядок — по замерам Вордстата от 17.07.2026.
	// Ведём случайными числами (507k/мес) и эмодзи (541k), а не QR (41k): раньше
	// заголовок обещал «все онлайн-калькуляторы» под спрос в 2,3 млн, которого мы
	// не обслуживаем ни одним тулом — это обещание уводило людей в отказ.
	// keywords не задаём: поисковики игнорируют его с середины нулевых.
	const metadata = {
		// 69 символов — влезает в срез Яндекса (~70).
		title: `Случайное число, QR-код, пароль, эмодзи — ${toolsCountLabel(publicWidgets.length)} | PixelTool`,
		// 142 символа — влезает в срез (~160). «Бесплатных» не пишем безусловно:
		// часть инструментов и монетизация (реклама/платные тулы) планируются —
		// см. заметку пользователя от 2026-07-20.
		description: `${onlineToolsCountLabel(publicWidgets.length)}: случайные числа, QR-коды, пароли, эмодзи, работа с текстом. Без установки и регистрации — прямо в браузере.`
	}

	return {
		title: metadata.title,
		description: metadata.description,
		openGraph: {
			url: BASE_URL,
			type: 'website',
			title: metadata.title,
			description: metadata.description,
			images: [
				{
					url: `${BASE_URL}/opengraph-image`,
					width: 1200,
					height: 630,
					alt: 'PixelTool: онлайн-инструменты для повседневных и рабочих задач'
				}
			]
		},
		twitter: {
			card: 'summary_large_image',
			title: metadata.title,
			description: metadata.description,
			images: [`${BASE_URL}/opengraph-image`]
		},
		alternates: {
			canonical: BASE_URL
		}
	}
}

export default async function HomePage({ params }: Props) {
	const { locale } = await params

	return (
		<>
			{/* Раньше разметка главной уходила в metadata.other с ключом
			    'application-ld+json' — через дефис вместо слэша. Next рендерил
			    это обычным <meta name=...> с JSON в атрибуте, и WebApplication
			    на главной не существовало для поисковика вовсе. */}
			<HomePageStructuredData />

			<main className='min-h-screen bg-gradient-to-b from-background via-background to-muted/20'>
				<HeroSection />

				<RecentToolsSection />

				{/* Widgets Carousel Section */}
				<SectionWidgetsCarousel />

				<NewToolsSection />

				<WhyChooseSection />

				<ArticlesSection />

				<FaqSection />
			</main>
		</>
	)
}
