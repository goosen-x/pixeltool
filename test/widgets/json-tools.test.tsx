import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import JSONToolsPage from '@/app/tools/(widget)/json-tools/page'

/**
 * YAML переехал сюда из удалённого json-yaml-formatter, поэтому проверяем оба
 * направления: JSON → YAML и распознавание YAML на входе.
 */
describe('json-tools: перевод между JSON и YAML', () => {
	it('переводит вставленный JSON в YAML', async () => {
		const user = userEvent.setup()
		render(<JSONToolsPage />)

		const input = screen.getByRole('textbox')
		await user.click(input)
		await user.paste('{"name":"Аня","tags":["a","b"]}')

		// Точное имя: у кнопки загрузки title «…файл .json или .yaml», и /yaml/i
		// находил её тоже.
		const yamlTab = await screen.findByRole('button', { name: /^yaml$/i })
		await user.click(yamlTab)

		await waitFor(() => {
			expect(screen.getByText(/name: Аня/)).toBeInTheDocument()
		})
	})

	it('распознаёт YAML на входе и показывает его как JSON', async () => {
		const user = userEvent.setup()
		render(<JSONToolsPage />)

		const input = screen.getByRole('textbox')
		await user.click(input)
		await user.paste('name: Аня\ntags:\n  - a\n  - b\n')

		// Formatted-вкладка активна по умолчанию — там должен лежать JSON.
		await waitFor(() => {
			expect(screen.getByText(/"name": "Аня"/)).toBeInTheDocument()
		})
	})

	it('не считает валидным обычный текст', async () => {
		const user = userEvent.setup()
		render(<JSONToolsPage />)

		const input = screen.getByRole('textbox')
		await user.click(input)
		await user.paste('просто текст, не данные')

		await screen.findByText('ошибка в JSON')
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeDisabled()
	})
})

describe('json-tools: ошибки преобразования', () => {
	it('убирает прежний результат при цикле YAML и восстанавливается после правки', async () => {
		const user = userEvent.setup()
		render(<JSONToolsPage />)
		const input = screen.getByRole('textbox', { name: 'Исходный документ' })
		await user.click(input)
		await user.paste('{"value":42}')
		await screen.findByText(/"value": 42/)
		await user.clear(input)
		await user.paste('node: &a\n  self: *a')
		await screen.findByText(/В YAML есть циклическая ссылка/)
		expect(screen.queryByText(/"value": 42/)).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeDisabled()
		expect(
			screen.getByRole('button', { name: 'Скачать файлом' })
		).toBeDisabled()
		await user.clear(input)
		await user.paste('{"value":43}')
		await screen.findByText(/"value": 43/)
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeEnabled()
	})

	it('не предлагает скачать число, превратившееся в null', async () => {
		const user = userEvent.setup()
		render(<JSONToolsPage />)
		await user.click(screen.getByRole('textbox'))
		await user.paste('{"value":1e400}')
		await screen.findByText(/Число выходит за диапазон/)
		expect(
			screen.getByRole('button', { name: 'Скачать файлом' })
		).toBeDisabled()
	})
})
