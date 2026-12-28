import Link from 'next/link'
import { Formula } from '@/components/seo/Formula'

export function TypingSpeedTestSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считаются знаки в минуту и слова в минуту
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Таймер запускается с первым нажатием клавиши, а не по кнопке «старт»,
					так что секунды не уходят на раздумья перед началом. Пока вы
					печатаете, сверху видно время, текущую скорость и число ошибок. Знаки
					в минуту (зн/мин) равны количеству верно набранных символов, делённому
					на время в минутах. Слова в минуту считаются по стандартной формуле:
					каждые пять знаков, включая пробелы и пунктуацию, засчитываются как
					одно условное слово, независимо от реальной длины слов в тексте.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Тест заканчивается, когда весь текст набран верно. Чтобы получить
					результат раньше, нажмите «Завершить тест». Если текст набран целиком,
					но остались опечатки, исправьте их или нажмите «Завершить с ошибками».
					Скорость учитывает только верные символы. На сервисах, которые считают
					все нажатия, результат может быть выше.
				</p>
				<p className='mt-3 text-muted-foreground'>
					В короткой попытке одна пауза заметно меняет скорость. Для сравнения
					результатов набирайте текст целиком. Указатель в образце следует за
					курсором в поле ввода, поэтому можно вернуться к опечатке в начале
					текста. Удаление символов не увеличивает счётчик нажатий, а время на
					исправления входит в результат.
				</p>
				<Formula
					latex='\text{зн/мин} = \dfrac{N}{t}'
					caption='N: верно набранные символы, t: время в минутах'
				/>
				<Formula
					latex='\text{сл/мин} = \dfrac{N}{5\,t}'
					caption='то же самое, но пять знаков считаются за слово'
				/>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему точность важнее скорости
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Опечатка сразу подсвечивается красным, курсор в тексте показывает, где
					вы сейчас. Ошибку можно стереть и исправить, но в точность она всё
					равно попадёт: точность считается как доля нажатий без ошибки среди
					всех нажатий за заход. Иначе можно было бы наделать опечаток, всё
					поправить и получить 100%. «Е» вместо «ё» ошибкой не считается.
					Вставка из буфера обмена отключена, тест засчитывает только набор с
					клавиатуры. Быстрый набор с частыми ошибками на практике выходит
					медленнее, чем чуть более медленный, но точный: каждую опечатку
					приходится стирать и набирать заново. Скорость рук на клавиатуре тут
					ни при чём, а вот скорость реакции на визуальный сигнал измеряет
					отдельный{' '}
					<Link
						href='/tools/reaction-test'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						тест реакции
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что считается нормальной скоростью печати
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Это условные уровни для этого теста, а не профессиональный норматив.
					Сравнивайте несколько попыток на одной клавиатуре. На телефоне и
					компьютере результаты будут различаться. Высокая скорость сама по себе
					не говорит о владении слепой печатью.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если одна и та же буква раз за разом пропадает или дублируется,
					проверьте её в{' '}
					<Link
						href='/tools/keyboard-test'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						тесте клавиатуры
					</Link>
					. На схеме видно, зарегистрировал ли браузер нажатие и отпускание
					клавиши.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Уровень</th>
								<th className='py-2 font-semibold'>Знаков в минуту</th>
							</tr>
						</thead>
						<tbody>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Новичок</td>
								<td className='py-2 align-top text-muted-foreground'>
									Менее 150 зн/мин
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Средний уровень</td>
								<td className='py-2 align-top text-muted-foreground'>
									150–299 зн/мин
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Уровень профи</td>
								<td className='py-2 align-top text-muted-foreground'>
									300+ зн/мин
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>
		</div>
	)
}
