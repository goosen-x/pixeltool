import { RelatedTools } from '@/components/seo/RelatedTools'
import { FaqAccordion } from '@/components/tools/FaqAccordion'
import { OnToolPage } from '@/components/widgets/OnToolPage'
import { getWidgetById } from '@/lib/constants/widgets'
import { getWidgetFAQs } from '@/lib/constants/widget-faqs'

interface ToolExtrasProps {
	widgetId: string
}

/**
 * «Похожие инструменты» и FAQ под инструментом. Подключается в layout.tsx
 * каждого инструмента, сразу после children.
 *
 * Компонент серверный: вопросы лежат в lib/constants/widget-faqs.ts, и в
 * браузер уходят только те, что относятся к открытой странице. Раньше FAQ
 * выбирал клиентский ProjectsLayoutWrapper, и вместе с ним каждый посетитель
 * скачивал ответы ко всем инструментам.
 */
export function ToolExtras({ widgetId }: ToolExtrasProps) {
	const widget = getWidgetById(widgetId)
	if (!widget) return null

	const faqs = getWidgetFAQs(widgetId)

	return (
		<OnToolPage path={widget.path}>
			<RelatedTools currentTool={widgetId} category={widget.category} />
			{/* withSchema: на странице инструмента FAQPage больше никто не
			    объявляет (см. комментарий в WidgetStructuredData), поэтому
			    разметку даёт аккордеон. */}
			{faqs.length > 0 && (
				<div className='mt-16'>
					<FaqAccordion
						items={faqs}
						title='Часто задаваемые вопросы'
						withSchema
					/>
				</div>
			)}
		</OnToolPage>
	)
}
