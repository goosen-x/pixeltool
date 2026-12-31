import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Maternity from '@/app/tools/(widget)/maternity-calculator/page'
import SickLeave from '@/app/tools/(widget)/sick-leave-calculator/page'
import Vacation from '@/app/tools/(widget)/vacation-pay-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock(
	'@/app/tools/(widget)/maternity-calculator/MaternityCalculatorSeo',
	() => ({ MaternityCalculatorSeo: () => null })
)
vi.mock(
	'@/app/tools/(widget)/sick-leave-calculator/SickLeaveCalculatorSeo',
	() => ({ SickLeaveCalculatorSeo: () => null })
)
vi.mock(
	'@/app/tools/(widget)/vacation-pay-calculator/VacationPayCalculatorSeo',
	() => ({ VacationPayCalculatorSeo: () => null })
)
afterEach(cleanup)

function change(label: RegExp, value: string) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

it('показывает сумму за выбранный срок и сохраняет ввод при ошибке в параметрах', () => {
	render(<Maternity />)
	expect(screen.getByRole('status')).toHaveTextContent(/140 дней.*306 849/)
	fireEvent.click(screen.getByRole('radio', { name: /194 дня/ }))
	expect(screen.getByRole('status')).toHaveTextContent(/194 дня.*425 205/)
	expect(screen.getByLabelText(/^МРОТ/)).not.toBeVisible()
	fireEvent.click(screen.getByText('Параметры расчёта'))
	change(/^МРОТ/, '')
	expect(screen.queryByRole('status')).toBeNull()
	expect(screen.getByRole('alert')).toHaveTextContent('МРОТ')
	change(/^МРОТ/, '27093')
	expect(screen.getByRole('status')).toHaveTextContent('194 дня')
})

it('учитывает оба края больничного и восстанавливает ручное число дней', () => {
	render(<SickLeave />)
	expect(screen.getByRole('status')).toHaveTextContent(
		/17 534,25.*5 260,27.*12 273,98/
	)
	fireEvent.click(screen.getByRole('radio', { name: 'По датам' }))
	change(/Первый день/, '2028-02-28')
	change(/Последний день/, '2028-02-27')
	expect(screen.getByRole('alert')).toHaveTextContent('раньше')
	change(/Последний день/, '2028-02-28')
	expect(screen.getByRole('status')).toHaveTextContent(
		/1 день.*Соцфонд · 0 дн.0,00/
	)
	change(/Последний день/, '2028-03-02')
	expect(screen.getByRole('status')).toHaveTextContent(/4 дня.*Соцфонд · 1 дн./)
	fireEvent.click(screen.getByRole('radio', { name: 'Число дней' }))
	expect(screen.getByLabelText('Дней болезни')).toHaveValue('10')
})

it('исключает скрытые дни из расчёта отпускных, сохраняя значение для возврата', () => {
	render(<Vacation />)
	const partial = /Учтённые дни в неполных месяцах/
	expect(screen.queryByLabelText(partial)).toBeNull()
	change(/Полных месяцев/, '11')
	change(partial, '30')
	expect(screen.getByRole('alert')).toHaveTextContent('29,3')
	change(partial, '19,5')
	expect(screen.getByRole('status')).toHaveTextContent('341,8')
	change(/Полных месяцев/, '12')
	expect(screen.queryByLabelText(partial)).toBeNull()
	expect(screen.getByRole('status')).toHaveTextContent(/49 883,88.*351,6/)
	change(/Полных месяцев/, '11')
	expect(screen.getByLabelText(partial)).toHaveValue('19,5')
})
