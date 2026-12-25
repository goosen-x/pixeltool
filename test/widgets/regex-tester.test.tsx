import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { runRegex } from '@/lib/regex-tester'
import RegexTesterPage from '@/app/tools/(widget)/regex-tester/page'

vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/regex-tester/RegexGuide', () => ({
	RegexGuide: () => null
}))

afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.unstubAllGlobals()
})

function setPattern(value: string) {
	fireEvent.change(
		screen.getByLabelText('Регулярное выражение, без слэшей по краям'),
		{ target: { value } }
	)
}

describe('интерфейс regex-тестера', () => {
	it('убирает прежний результат, если поиск затянулся, и останавливает воркер при сбросе', () => {
		vi.useFakeTimers()
		const workers: MockWorker[] = []
		class MockWorker {
			onmessage:
				| ((event: {
						data: { id: number; result: ReturnType<typeof runRegex> }
				  }) => void)
				| null = null
			jobId = 0
			terminate = vi.fn()
			constructor() {
				workers.push(this)
			}
			postMessage(job: { id: number }) {
				this.jobId = job.id
			}
		}
		vi.stubGlobal('Worker', MockWorker)
		render(<RegexTesterPage />)
		setPattern('^$')
		expect(screen.getByText('Ищем совпадения…')).toBeInTheDocument()
		act(() =>
			workers[0].onmessage?.({
				data: { id: workers[0].jobId, result: runRegex('^$', '', ['g']) }
			})
		)
		expect(screen.getByTitle('Пустое совпадение')).toBeInTheDocument()
		setPattern('x')
		// Первые 200 мс держим прежний результат, чтобы он не мигал при вводе.
		expect(screen.queryByText('Ищем совпадения…')).not.toBeInTheDocument()
		act(() => vi.advanceTimersByTime(200))
		expect(screen.getByText('Ищем совпадения…')).toBeInTheDocument()
		expect(screen.queryByTitle('Пустое совпадение')).not.toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Сбросить' }))
		expect(workers[0].terminate).toHaveBeenCalled()
		expect(screen.queryByText('Ищем совпадения…')).not.toBeInTheDocument()
	})

	it('проверяет пустой текст и заменяет пустое совпадение', async () => {
		render(<RegexTesterPage />)
		setPattern('^$')
		expect(await screen.findByTitle('Пустое совпадение')).toBeInTheDocument()
		expect(screen.getByText(/поз\. 0/)).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Замена' }))
		fireEvent.change(screen.getByLabelText('Строка замены'), {
			target: { value: 'готово' }
		})
		expect(await screen.findByText('готово')).toBeInTheDocument()
	})

	it('отличает ошибку от отсутствия совпадений', async () => {
		render(<RegexTesterPage />)
		setPattern('(')
		expect(
			await screen.findByText('Не закрыта круглая скобка «(»')
		).toBeInTheDocument()
		expect(screen.queryByText(/совпадений 0/)).not.toBeInTheDocument()
		expect(screen.getByText(/Исправьте ошибку в выражении/)).toBeInTheDocument()
	})

	it('при вставке не отбрасывает флаги молча и сохраняет предыдущее выражение', () => {
		render(<RegexTesterPage />)
		setPattern('foo')
		fireEvent.paste(
			screen.getByLabelText('Регулярное выражение, без слэшей по краям'),
			{
				clipboardData: { getData: () => '/bar/y' }
			}
		)
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Поддерживаются флаги g, i, m, s, u'
		)
		expect(
			screen.getByLabelText('Регулярное выражение, без слэшей по краям')
		).toHaveValue('foo')
	})

	it('не принимает путь за выражение с флагами', () => {
		render(<RegexTesterPage />)
		fireEvent.paste(
			screen.getByLabelText('Регулярное выражение, без слэшей по краям'),
			{ clipboardData: { getData: () => '/usr/local/bin' } }
		)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
	})
})
