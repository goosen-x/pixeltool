import Link from 'next/link'

/**
 * SEO-контент под инструментом. Секция про Word/PDF закрывает реальный
 * кластер спроса («сравнить два текста в ворде», «сравнение документов пдф
 * онлайн» — Вордстат 07.08.2026) — через рабочий процесс копипаста.
 */
export function TextDiffToolSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Три вида сравнения
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Удалённое подсвечивается красным, добавленное зелёным. Если строка
					осталась на месте, но в ней поменяли пару слов, ярче выделены именно
					эти слова, а не вся строка. Слова делятся по правилам русского языка:
					«рабочих» сменилось на «календарных» целиком, без мешанины из букв.
					Сравнение считается в браузере, тексты на сервер не уходят.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Вид</th>
								<th className='py-2 pr-4 font-medium'>Как показывает</th>
								<th className='py-2 font-medium'>Когда брать</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>По словам</td>
								<td className='py-2 pr-4'>
									один сплошной текст, удалённое зачёркнуто
								</td>
								<td className='py-2'>
									статьи, договоры, сочинения; удобнее всего с телефона
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Бок о бок</td>
								<td className='py-2 pr-4'>
									две колонки «было» и «стало», строка против строки
								</td>
								<td className='py-2'>код, конфиги, списки</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>Одним потоком</td>
								<td className='py-2 pr-4'>строки с + и −, как в git diff</td>
								<td className='py-2'>длинные тексты на узком экране</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					В виде «По словам» пробелы и переносы строк не считаются отличием.
					Если в одной версии абзац разбит на строки иначе, построчное сравнение
					покрасит его целиком, а здесь будут видны изменения слов и знаков
					препинания.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Без пробелов и без учёта регистра
				</h2>
				<p className='mt-3 text-muted-foreground'>
					«Без учёта пробелов» нужно после переформатирования кода: отступы,
					пробелы в конце строк и двойные пробелы внутри строки перестают
					считаться отличием. «Без учёта регистра» пропускает правки вроде
					«москва» → «Москва». Оба фильтра включаются вместе. Если после них
					различий не осталось, инструмент сообщит о совпадении с учётом
					выбранных фильтров.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Кнопки копирования и скачивания отдают патч в формате unified diff с
					блоками <code className='font-mono text-sm'>@@</code>. Его принимают{' '}
					<code className='font-mono text-sm'>git apply</code> и{' '}
					<code className='font-mono text-sm'>patch</code>. Патч строится по
					текстам как есть, без фильтров, иначе он не применился бы к исходному
					файлу.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как сравнить два договора или экспорта из Word
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Выделите текст в обоих документах (
					<kbd className='rounded border bg-muted px-1.5 py-0.5 text-xs'>
						Ctrl+A
					</kbd>
					,{' '}
					<kbd className='rounded border bg-muted px-1.5 py-0.5 text-xs'>
						Ctrl+C
					</kbd>
					) и вставьте каждый в своё поле. Сравнится только содержание, шрифты и
					стили в поле не попадают. Для договора удобнее вид «По словам»: абзацы
					из Word часто приходят одной длинной строкой, и в построчном виде
					пришлось бы искать правку глазами.
				</p>
			</section>

			<p className='text-muted-foreground'>
				Разбор с примерами из код-ревью, договоров и редактуры текстов есть в
				статье{' '}
				<Link
					href='/blog/kak-sravnit-dva-teksta'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Как сравнить два текста и найти отличия онлайн
				</Link>
				.
			</p>
		</div>
	)
}
