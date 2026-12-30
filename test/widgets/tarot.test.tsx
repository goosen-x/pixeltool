import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import TarotPage from '@/app/tools/(widget)/tarot/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'tarot' })
}))
vi.mock('@/app/tools/(widget)/tarot/TarotSeo', () => ({ TarotSeo: () => null }))

it.each([
	['На будущее', 'Что меняется', 'Развилка', 'Ваше влияние', 'Какие перемены'],
	[
		'На ситуацию',
		'Что известно',
		'Что упущено',
		'Как проверить',
		'Что вы сами видели'
	],
	['На работу', 'Ваша опора', 'Что мешает', 'Следующий шаг', 'Какой навык'],
	['На неделю', 'Начало недели', 'Середина', 'Итог недели', 'Для какого дела']
])(
	'расклад «%s» открывает три карты с разными ролями',
	(mode, first, second, third, prompt) => {
		render(<TarotPage />)
		const click = (name: string) =>
			fireEvent.click(screen.getByRole('button', { name }))
		click(mode)
		click('Вытянуть карту 7 из 7')
		const reading = within(
			screen.getByRole('group', { name: 'Выберите карту для толкования' })
		)
		const cards = reading.getAllByRole('button')
		expect(cards).toHaveLength(3)
		expect(
			new Set(cards.map(el => el.querySelector('strong')?.textContent)).size
		).toBe(3)
		for (const [i, role] of [first, second, third].entries())
			expect(cards[i]).toHaveTextContent(role)
		expect(screen.getByText(new RegExp(prompt))).toBeInTheDocument()
		click('Следующая карта')
		expect(cards[1]).toHaveAttribute('aria-pressed', 'true')
		click('Новый расклад')
		expect(
			screen.getByRole('group', { name: 'Выберите карту из веера' })
		).toBeInTheDocument()
	}
)
