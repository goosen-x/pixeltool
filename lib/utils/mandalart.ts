export type Plan = {
	goal: string
	deadline: string
	areas: {
		title: string
		actions: { text: string; done: boolean }[]
	}[]
}

export function createPlan(): Plan {
	return {
		goal: '',
		deadline: '',
		areas: Array.from({ length: 8 }, () => ({
			title: '',
			actions: Array.from({ length: 8 }, () => ({ text: '', done: false }))
		}))
	}
}

const example = [
	[
		'Аудитория',
		'Поговорить с 5 учениками',
		'Собрать частые вопросы',
		'Описать, кому подойдёт курс'
	],
	[
		'Программа',
		'Выбрать тему первого урока',
		'Разбить курс на 4 модуля',
		'Написать сценарий'
	],
	[
		'Съёмка',
		'Проверить микрофон',
		'Записать пробный урок',
		'Смонтировать видео'
	],
	[
		'Практика',
		'Придумать задание',
		'Подготовить пример решения',
		'Составить критерии проверки'
	],
	[
		'Платформа',
		'Сравнить 3 площадки',
		'Загрузить первый урок',
		'Открыть урок с телефона'
	],
	[
		'Продвижение',
		'Написать анонс',
		'Собрать страницу курса',
		'Назначить дату вебинара'
	],
	[
		'Пилотный поток',
		'Пригласить 10 человек',
		'Провести занятие',
		'Проверить работы'
	],
	[
		'Обратная связь',
		'Подготовить анкету',
		'Спросить, где было трудно',
		'Обновить уроки по отзывам'
	]
]

export function examplePlan(): Plan {
	const plan = createPlan()
	plan.goal = 'Запустить свой онлайн-курс'
	example.forEach(([title, ...actions], i) => {
		const area = plan.areas[i]
		area.title = title
		actions.forEach((text, j) => {
			area.actions[j] = { text, done: i + j < 3 }
		})
	})
	return plan
}

const validText = (value: unknown, limit: number) =>
	typeof value === 'string' && value.length <= limit

export function parsePlan(raw: string): Plan | null {
	try {
		const p = JSON.parse(raw)
		if (
			!validText(p.goal, 80) ||
			typeof p.deadline !== 'string' ||
			(p.deadline &&
				(!/^\d{4}-\d{2}-\d{2}$/.test(p.deadline) ||
					new Date(p.deadline).toISOString().slice(0, 10) !== p.deadline)) ||
			!Array.isArray(p.areas) ||
			p.areas.length !== 8
		)
			return null
		for (const area of p.areas) {
			if (
				!validText(area.title, 48) ||
				!Array.isArray(area.actions) ||
				area.actions.length !== 8
			)
				return null
			for (const action of area.actions) {
				if (!validText(action.text, 80) || typeof action.done !== 'boolean')
					return null
			}
		}
		return p
	} catch {
		return null
	}
}

export function progress(plan: Plan) {
	const filled = plan.areas.flatMap(a => a.actions).filter(a => a.text.trim())
	const total = filled.length
	const done = filled.filter(a => a.done).length
	return { total, done, percent: total ? Math.round((done * 100) / total) : 0 }
}

// Each 3×3 block skips the middle when numbering its eight neighbours.
function aroundCenter(n: number) {
	return n === 4 ? -1 : n > 4 ? n - 1 : n
}
export function gridCell(row: number, col: number) {
	const block = Math.floor(row / 3) * 3 + Math.floor(col / 3)
	const within = (row % 3) * 3 + (col % 3)
	return block === 4
		? { area: aroundCenter(within), action: -1 }
		: { area: aroundCenter(block), action: aroundCenter(within) }
}
