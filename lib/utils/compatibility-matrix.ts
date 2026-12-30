import {
	calculateFullDestinyMatrix,
	reduceTo22,
	type FullPointKey,
	type FullDestinyMatrixResult
} from './destiny-matrix'

function personalMatrix(iso: string) {
	if (
		!/^\d{4}-\d{2}-\d{2}$/.test(iso) ||
		iso.startsWith('0000') ||
		new Date(iso).toISOString().slice(0, 10) !== iso
	)
		throw new RangeError('Проверьте дату рождения')
	const [year, month, day] = iso.split('-').map(Number)
	return calculateFullDestinyMatrix(day, month, year)
}

export function compatibilityMatrix(a: string, b: string) {
	const first = personalMatrix(a)
	const second = personalMatrix(b)
	const pair: FullDestinyMatrixResult = { ...first }
	// Combine the same positions, including the two personal centres.
	for (const key of Object.keys(first) as FullPointKey[])
		pair[key] = reduceTo22(first[key] + second[key])
	return { first, second, pair }
}

// Discussion prompts indexed by the 22 major arcana, in the same order as getArcana.
export const pairQuestions = [
	'Кто чаще предлагает что-то новое и как вы решаете, чью идею попробовать первой?',
	'Какие чувства вы привыкли угадывать друг у друга, хотя о них можно спросить прямо?',
	'Какая мелочь в быту помогает каждому из вас почувствовать заботу?',
	'Какие общие правила вам подходят, а какие пора пересмотреть?',
	'Какие семейные традиции вы хотите сохранить или придумать вместе?',
	'В каком важном выборе вам стоит ещё раз сверить свои желания?',
	'Какой общей цели вы хотели бы достичь в ближайшие месяцы?',
	'Как вам удаётся отстаивать свои границы и слышать друг друга во время спора?',
	'Сколько времени наедине с собой нужно каждому из вас?',
	'Как вы меняете планы, когда обстоятельства оказываются сильнее вас?',
	'Какое разделение обязанностей каждый из вас считает справедливым?',
	'В каком вопросе было бы полезно поменяться ролями и увидеть ситуацию глазами партнёра?',
	'С какой старой привычкой вы готовы расстаться ради новых договорённостей?',
	'В чём ваши привычные ритмы различаются и как это учесть в общих планах?',
	'Что помогает вам замечать давление и свободно говорить друг другу «нет»?',
	'Какие договорённости помогают вам восстановить доверие после ссоры?',
	'Какую мечту партнёра вы можете поддержать уже сейчас?',
	'О каком своём опасении вы пока не решались спросить напрямую?',
	'Как вам нравится праздновать маленькие победы друг друга?',
	'Какой повторяющийся спор вы хотели бы разрешить иначе в следующий раз?',
	'Как вам удаётся совмещать собственные интересы и общий круг друзей?',
	'Какое новое занятие вам обоим интересно попробовать без ожиданий и обязательств?'
]
