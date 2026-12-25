import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AgeCalculatorPage from '@/app/tools/(widget)/age-calculator/page'
import ExpiryDateCalculatorPage from '@/app/tools/(widget)/expiry-date-calculator/page'
import NumerologyCalculatorPage from '@/app/tools/(widget)/numerology-calculator/page'
import DateFormatter from '@/components/blog/date-formatter'
import { CompactFooter } from '@/components/layout/CompactFooter'
import { Footer } from '@/components/layout/Footer/Footer'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllEnvs()
})

/**
 * HTML собран 25 декабря по UTC, а открывают его 6 января. Если первый рендер в
 * браузере даст другой текст, React выбросит готовую страницу и нарисует её
 * заново. Дату для рендера берите из useToday.
 */
describe('страница, собранная раньше, чем её открыли', () => {
	it.each([
		['калькулятор возраста', <AgeCalculatorPage key='age' />],
		['срок годности', <ExpiryDateCalculatorPage key='expiry' />],
		['нумерология', <NumerologyCalculatorPage key='numerology' />],
		['знак зодиака', <ZodiacWidget key='zodiac' />],
		['футер', <Footer key='footer' />],
		['футер инструмента', <CompactFooter key='compact' />]
	])('%s не рисуется заново', async (_, page) => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime('2026-12-25T10:00:00Z')
		vi.stubEnv('BUILD_DATE', '2026-12-25')
		const container = document.createElement('div')
		container.innerHTML = renderToString(page)

		vi.setSystemTime('2027-01-06T10:00:00Z')
		const onRecoverableError = vi.fn()
		const root = await act(async () =>
			hydrateRoot(container, page, { onRecoverableError })
		)
		expect(onRecoverableError).not.toHaveBeenCalled()
		await act(async () => root.unmount())
	})

	it('дата статьи одна в любом часовом поясе', () => {
		expect(
			renderToString(<DateFormatter dateString='2026-09-15T22:00:00.000Z' />)
		).toContain('16 сентября 2026')
	})
})
