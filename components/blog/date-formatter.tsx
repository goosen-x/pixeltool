type Props = {
	dateString: string
}

// Часовой пояс задан явно. Сайт собирается по UTC, браузер читателя живёт по
// своему времени: статья, вышедшая около полуночи, получала две разные даты, и
// React из-за этого рисовал всю страницу заново.
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'Europe/Moscow'
})

/** Дата публикации: «19 мая 2026 года». */
const DateFormatter = ({ dateString }: Props) => {
	// Intl сам дописывает « г.», нам нужно слово целиком
	const date = dateFormat.format(new Date(dateString)).replace(/\s*г\.$/, '')

	return <time dateTime={dateString}>{date} года</time>
}

export default DateFormatter
