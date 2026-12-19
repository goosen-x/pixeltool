import Link from 'next/link'
import type { ReactNode } from 'react'
import { GuideCodeBlock } from '@/components/widgets/GuideCodeBlock'

/**
 * Образовательный контент под тестером регулярных выражений.
 * Повышает глубину страницы (качество), закрывает информационные запросы
 * по regex-синтаксису и даёт внутреннюю перелинковку на смежные тулы.
 */

const SYNTAX: { name: string; desc: string }[] = [
	{ name: '\\d \\D', desc: 'Цифра [0-9] и всё, кроме цифры' },
	{ name: '\\w \\W', desc: 'Латинская буква, цифра или _ и всё остальное' },
	{ name: '\\s \\S', desc: 'Пробельный символ и всё, кроме него' },
	{ name: '.', desc: 'Любой символ, кроме переноса строки' },
	{ name: '^ $', desc: 'Начало и конец строки' },
	{ name: '\\b \\B', desc: 'Граница слова и её отсутствие' },
	{
		name: '[abc] [^abc]',
		desc: 'Один символ из набора и один символ не из набора'
	},
	{ name: '(...)', desc: 'Группа захвата' },
	{ name: '(?:...)', desc: 'Группа без захвата' },
	{ name: '(?<name>...)', desc: 'Именованная группа захвата' },
	{ name: 'a|b', desc: 'Альтернатива, то есть a или b' }
]

const QUANTIFIERS: { name: string; desc: string }[] = [
	{ name: '*', desc: '0 или более повторений' },
	{ name: '+', desc: '1 или более повторений' },
	{ name: '?', desc: '0 или 1 повторение' },
	{ name: '{n}', desc: 'Ровно n повторений' },
	{ name: '{n,}', desc: 'n или более повторений' },
	{ name: '{n,m}', desc: 'От n до m повторений' }
]

const FLAGS: { name: string; desc: string }[] = [
	{ name: 'g', desc: 'Найти все совпадения, а не только первое' },
	{ name: 'i', desc: 'Не учитывать регистр букв' },
	{
		name: 'm',
		desc: '^ и $ работают на границах каждой строки, а не только всего текста'
	},
	{ name: 's', desc: 'Точка . дополнительно совпадает с переносом строки' },
	{
		name: 'u',
		desc: 'Корректная работа с Unicode: многобайтовыми символами и эмодзи'
	}
]

function Code({ children }: { children: ReactNode }) {
	return (
		<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
			{children}
		</code>
	)
}

export function RegexGuide() {
	return (
		<section className='mt-12 max-w-3xl mx-auto text-left text-foreground'>
			<h2 className='text-2xl font-bold tracking-tight'>
				Что такое регулярные выражения
			</h2>
			<p className='mt-3 leading-relaxed'>
				Регулярное выражение (regex, regexp) это шаблон, который описывает
				набор строк правилом, а не перечисляет их буквально. Шаблон{' '}
				<Code>
					^\d{'{3}'}-\d{'{4}'}$
				</Code>{' '}
				находит любую строку вида «123-4567», не зная заранее конкретных цифр.
				Regex одинаково используют для поиска, проверки формата (email, телефон,
				URL) и замены текста. Все три задачи умеет тестер выше.
			</p>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Как пользоваться тестером
			</h2>
			<ol className='mt-3 space-y-2 leading-relaxed'>
				<li>
					Введите шаблон в поле «Регулярное выражение», без слэшей по краям.
					Если вставить выражение целиком, например /\d+/gi, тестер сам
					отделит флаги.
				</li>
				<li>
					Вставьте текст для проверки, совпадения подсветятся сразу по мере
					ввода.
				</li>
				<li>
					Флаги включаются в верхней полосе тестера. Подсказка под полем
					шаблона напоминает, что делает каждый включённый флаг.
				</li>
				<li>
					Кнопка с угловыми скобками копирует готовый код на JavaScript, PHP
					или Python, язык выбирается в той же полосе. Если включена замена,
					в код попадёт и она.
				</li>
			</ol>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Шпаргалка по синтаксису
			</h2>
			<p className='mt-3 leading-relaxed'>
				Основные конструкции, из которых собирается любой шаблон.
			</p>
			<div className='mt-4 overflow-x-auto'>
				<table className='w-full border-collapse text-sm'>
					<thead>
						<tr className='border-b text-left'>
							<th className='py-2 pr-4 font-semibold'>Синтаксис</th>
							<th className='py-2 font-semibold'>Что означает</th>
						</tr>
					</thead>
					<tbody>
						{SYNTAX.map(row => (
							<tr key={row.name} className='border-b align-top last:border-0'>
								<td className='py-2 pr-4'>
									<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-xs'>
										{row.name}
									</code>
								</td>
								<td className='py-2'>{row.desc}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Квантификаторы: сколько раз повторить
			</h2>
			<p className='mt-3 leading-relaxed'>
				Квантификатор ставится сразу после символа или группы и задаёт, сколько
				раз он может повториться.
			</p>
			<div className='mt-4 overflow-x-auto'>
				<table className='w-full border-collapse text-sm'>
					<thead>
						<tr className='border-b text-left'>
							<th className='py-2 pr-4 font-semibold'>Квантификатор</th>
							<th className='py-2 font-semibold'>Что означает</th>
						</tr>
					</thead>
					<tbody>
						{QUANTIFIERS.map(row => (
							<tr key={row.name} className='border-b align-top last:border-0'>
								<td className='py-2 pr-4'>
									<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-xs'>
										{row.name}
									</code>
								</td>
								<td className='py-2'>{row.desc}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Жадные и ленивые квантификаторы
			</h2>
			<p className='mt-3 leading-relaxed'>
				По умолчанию квантификаторы «жадные», они захватывают максимально
				длинный кусок текста. Добавленный после них знак вопроса делает их
				«ленивыми», и тогда они останавливаются на первом же подходящем
				совпадении.
			</p>
			<GuideCodeBlock
				className='mt-4'
				code={`const text = '<b>жирный</b> и <b>ещё раз</b>'

text.match(/<b>.*<\\/b>/)   // жадный: захватит от первого <b> до последнего </b>
text.match(/<b>.*?<\\/b>/)  // ленивый: остановится на первом же </b>`}
			/>
			<p className='mt-3 leading-relaxed'>
				Ленивые квантификаторы почти всегда нужны при разборе HTML-подобной
				разметки или любого текста с повторяющимися парными разделителями.
			</p>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Группы захвата и именованные группы
			</h2>
			<p className='mt-3 leading-relaxed'>
				Круглые скобки <Code>(...)</Code> группируют часть шаблона и заодно
				запоминают найденный фрагмент. Его можно достать из результата или
				подставить при замене как <Code>$1</Code>, <Code>$2</Code> и так далее.
				Если запоминать фрагмент не нужно, скажем группа стоит только ради
				альтернативы <Code>a|b</Code> внутри более крупного шаблона, берите
				группу без захвата <Code>(?:...)</Code>. Она не засоряет список
				совпадений.
			</p>
			<GuideCodeBlock
				className='mt-4'
				code={`const match = '2024-06-15'.match(/(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})/)

match.groups.year   // '2024'
match.groups.month  // '06'
match.groups.day    // '15'`}
			/>
			<p className='mt-3 leading-relaxed'>
				Именованная группа <Code>(?&lt;name&gt;...)</Code> решает ту же задачу,
				но обращаться к результату можно по имени, а не по номеру. Когда групп
				больше двух-трёх, код так читается заметно проще.
			</p>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Просмотр вперёд и назад (lookahead / lookbehind)
			</h2>
			<p className='mt-3 leading-relaxed'>
				Иногда нужно проверить, что рядом с совпадением есть (или нет)
				определённый текст, не включая его в само совпадение. Для этого есть
				четыре конструкции просмотра:
			</p>
			<GuideCodeBlock
				className='mt-4'
				code={`(?=...)   // впереди должно быть: «100(?=руб)» найдёт 100 перед «руб»
(?!...)   // впереди не должно быть
(?<=...)  // позади должно быть: «(?<=\\$)\\d+» найдёт число после знака $
(?<!...)  // позади не должно быть`}
			/>
			<p className='mt-3 leading-relaxed'>
				Классический пример: найти цену без символа валюты.{' '}
				<Code>{`(?<=\\$)\\d+(\\.\\d{2})?`}</Code> находит «49.99» в строке
				«$49.99», не захватывая сам знак доллара.
			</p>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Флаги регулярных выражений
			</h2>
			<p className='mt-3 leading-relaxed'>
				Флаги меняют поведение всего шаблона целиком и указываются после
				закрывающего разделителя (в JavaScript и PHP) или отдельным аргументом
				(в Python). В тестере выше их включают переключателями.
			</p>
			<div className='mt-4 overflow-x-auto'>
				<table className='w-full border-collapse text-sm'>
					<thead>
						<tr className='border-b text-left'>
							<th className='py-2 pr-4 font-semibold'>Флаг</th>
							<th className='py-2 font-semibold'>Что делает</th>
						</tr>
					</thead>
					<tbody>
						{FLAGS.map(row => (
							<tr key={row.name} className='border-b align-top last:border-0'>
								<td className='py-2 pr-4'>
									<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-xs'>
										{row.name}
									</code>
								</td>
								<td className='py-2'>{row.desc}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Regex в JavaScript, PHP и Python: чем отличаются
			</h2>
			<p className='mt-3 leading-relaxed'>
				Базовые конструкции похожи, но правила сопоставления различаются.
				Например, в Python классы \w и \d по умолчанию включают символы Unicode.
				Здесь поиск выполняет JavaScript, поэтому результат нужно перепроверить
				в целевом языке. JavaScript пишет шаблон между слэшами (
				<Code>/regex/флаги</Code>), PHP оборачивает его в дополнительный
				разделитель-кавычку (<Code>&apos;/regex/флаги&apos;</Code>), а Python
				передаёт шаблон обычной строкой, а флаги отдельным аргументом функции.
				Именованная группа в Python пишется как <Code>(?P&lt;name&gt;...)</Code>
				, а ссылка на неё в замене как <Code>\g&lt;name&gt;</Code>. Тестер
				понимает обе записи, а в коде для Python сам переводит{' '}
				<Code>(?&lt;name&gt;...)</Code> в нужный вид. Переключатель языка
				выбирает формат кода и записи замены.
			</p>

			<h2 className='mt-10 text-2xl font-bold tracking-tight'>
				Почему \w не находит русские буквы
			</h2>
			<p className='mt-3 leading-relaxed'>
				В JavaScript <Code>\w</Code> означает только <Code>[A-Za-z0-9_]</Code>,
				и <Code>\b</Code> считает границу слова по тем же правилам. Шаблон{' '}
				<Code>\w+</Code> в строке «Привет, world» найдёт одно слово world, а
				«Привет» пропустит. Для русского текста пишите набор явно:{' '}
				<Code>[а-яёА-ЯЁ\w]+</Code>. Буква ё стоит отдельно, в диапазон а-я она
				не входит. Другой вариант <Code>\p{'{L}'}+</Code> с флагом u: он находит
				буквы любого алфавита. В Python 3 <Code>\w</Code> кириллицу понимает
				сразу. В PHP модификатор u включает UTF-8, а для Unicode-классов \w и \b
				дополнительно нужен режим (*UCP).
			</p>

			<p className='mt-8 leading-relaxed'>
				Короткая версия этой шпаргалки с живым тестером есть в статье{' '}
				<Link
					href='/blog/regulyarnye-vyrazheniya'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					«Регулярные выражения: как читать и составлять»
				</Link>
				.
			</p>

			<p className='mt-4 leading-relaxed'>
				Проверить регулярное выражение прямо в рабочем коде поможет{' '}
				<Link
					href='/tools/javascript-syntax-checker'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					проверка синтаксиса JavaScript
				</Link>
				.
			</p>
		</section>
	)
}
