import { ToolDiagram, ToolGuide } from '@/components/tools/ToolGuide'
import Link from 'next/link'
import {
	calculateFullDestinyMatrix,
	getArcana,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'
import { ArcanaLinks } from './matrix-pages'
import { DestinyMatrixDiagram } from './DestinyMatrixDiagram'
import { DestinyMatrixFullDiagram } from './DestinyMatrixFullDiagram'

export const EXAMPLE_BIRTH_DATE = '1994-03-17'
export const EXAMPLE_RESULT = calculateFullDestinyMatrix(17, 3, 1994)

interface DestinyMatrixCalculatorSeoProps {
	/**
	 * Сплошной текст расшифровки для примерной даты, посчитанный в
	 * layout.tsx (серверный компонент) через fetchNarrativeBlock. Тут, а не
	 * внутри этого файла, потому что сам Seo-блок рендерится изнутри
	 * клиентской page.tsx и не может быть асинхронным компонентом ни
	 * получить доступ к 550-текстовому датасету без утечки в клиентский
	 * бандл (см. комментарий у getPositionalMeaning).
	 */
	narrativeTexts: Partial<Record<FullPointKey, string>>
}

export function DestinyMatrixCalculatorSeo({
	narrativeTexts
}: DestinyMatrixCalculatorSeoProps) {
	const exampleResult = EXAMPLE_RESULT
	const m = getArcana(exampleResult.m)
	const n = getArcana(exampleResult.n)
	const d = getArcana(exampleResult.fourth)
	const introText =
		narrativeTexts.center ?? getArcana(exampleResult.center).meaning

	return (
		<ToolGuide>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считается матрица судьбы
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Метод соединяет нумерологию с символикой 22 старших арканов Таро.
					Месяц рождения берётся как есть. Если день больше 22, складываем его
					цифры. Для года тоже считаем сумму цифр. Это три базовые точки.
					Четвёртая точка равна сумме первых трёх, а центральный аркан равен
					сумме всех четырёх. Если промежуточная сумма получается больше 22,
					цифры результата складываются повторно, пока не выйдет число от 1 до
					22. Ровно столько старших арканов и существует. Классическая
					нумерология сворачивает дату рождения иначе, до цифры от 1 до 9, этот
					расчёт есть в{' '}
					<Link
						href='/tools/numerology-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе числа жизненного пути
					</Link>
					.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Точки схемы объединяются в линии, и разбор обычно строится по ним:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Линия</th>
								<th className='py-2 font-medium'>О чём</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Линия мужского рода</td>
								<td className='py-2'>что пришло по отцовской ветке</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Линия женского рода</td>
								<td className='py-2'>что пришло по материнской ветке</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Линия любви и отношений</td>
								<td className='py-2'>сценарии в паре</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Линия денег</td>
								<td className='py-2'>отношения с деньгами и ресурсом</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Кармический хвост</td>
								<td className='py-2'>
									повторяющийся сюжет, который считают унаследованным
								</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>Личный талант</td>
								<td className='py-2'>точка K между месяцем и центром</td>
							</tr>
						</tbody>
					</table>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Пример расчёта по шагам
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Возьмём дату 17 марта 1994 года. День 17 не больше 22, поэтому точка
						A = 17 как есть. Месяц 3 тоже берётся как есть, B = 3. Цифры года
						складываются: 1+9+9+4 = 23, это больше 22, поэтому цифры результата
						складываются повторно: 2+3 = 5, значит C = 5. Четвёртая точка, сумма
						первых трёх: 17+3+5 = 25, снова сводим: 2+5 = 7, D = 7. Центр, сумма
						всех четырёх: 17+3+5+7 = 32, сводим: 3+2 = 5, центр = 5.
					</p>
					<div className='mt-6'>
						<DestinyMatrixDiagram result={exampleResult} />
					</div>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Что означает каждая точка
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Левая точка (день рождения) говорит про личность и характер. Верхняя
						(месяц) про таланты, данные от рождения. Правая (сумма цифр года)
						про родовые программы, то, что досталось по наследству от семьи.
						Нижняя (сумма первых трёх) про то, как всё это реализуется в
						социуме, в делах и отношениях с людьми. Центр говорит про главное
						предназначение и зону, где человеку комфортнее всего быть собой.
					</p>
				</div>
			</section>
			<section data-guide-context='example'>
				<h2>Откуда берётся число в точке</h2>
				<ToolDiagram slug='destiny-matrix-calculator'>
					В принятой здесь схеме число дня 27 приводится к диапазону от 1 до 22:
					2 + 7 = 9.
				</ToolDiagram>
				<ol>
					<li>Введите полную дату рождения.</li>
					<li>Сверьте опорное число дня с правилом сложения цифр.</li>
					<li>
						Откройте нужную точку и прочтите, какую роль ей отводит эта система
						толкования.
					</li>
				</ol>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Матрица лет: как расчёт продолжается по возрасту
				</h2>
				<p className='mt-3 text-muted-foreground'>
					У полной методики есть ещё одна часть: матрица лет, кольцо вокруг
					основной схемы, которое показывает, какая точка «действует» в разном
					возрасте. Это 8 секторов по 10 лет на восемь точек расширенной схемы:
					день, родовой квадрат дня и месяца, месяц, родовой квадрат месяца и
					года, год, родовой квадрат года и четвёртой точки, четвёртая точка,
					родовой квадрат четвёртой точки и дня, по кругу A→F→B→G→C→H→D→I→снова
					A. Цикл занимает 80 лет, после чего секторы повторяются.
				</p>
				<div className='mt-6'>
					<DestinyMatrixFullDiagram
						result={exampleResult}
						birthDate={EXAMPLE_BIRTH_DATE}
						selection={{ kind: 'point', key: 'center' }}
						highlightedLine={null}
					/>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Родовые линии, любовь, деньги и талант
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Поверх пяти базовых точек полная методика достраивает родовой
						квадрат (точки F, G, H, I) и диагонали рода: они показывают
						унаследованные семейные программы, а не личные черты. Линия любви и
						линия денег строятся на личных диагоналях и относятся к отношениям и
						финансам. Талант в этой схеме не одна точка, а три: личный талант и
						два родовых, доставшихся по мужской и по женской линии. Калькулятор
						строит все точки сразу и даёт трактовку под каждую в блоке «Полное
						толкование матрицы судьбы» ниже, а весь расчёт можно скачать
						PDF-отчётом.
					</p>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Расшифровка матрицы судьбы
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Расшифровка не сводится к номеру аркана: калькулятор пишет отдельный
						текст под каждую точку в контексте её позиции, не общее значение
						карты. Вот как это звучит для главного предназначения в примере 17
						марта 1994 года: «{introText}» В таком же формате разобрана каждая
						из родовых линий, любовь, деньги и талант, в разделах блока «Полное
						толкование матрицы судьбы» после расчёта.
					</p>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Кармический хвост в матрице судьбы
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Цепочка из трёх точек: M (сумма четвёртой точки и центра), N (сумма
					четвёртой точки и M) и сама четвёртая точка D, которой цепочка
					замыкается. В примере это аркан {m.number} ({m.name}), затем{' '}
					{n.number} ({n.name}), затем {d.number} ({d.name}), повторяющийся
					сценарий, а не разовое событие. Калькулятор строит эту линию для любой
					даты. Нажмите «Кармический хвост» под схемой, чтобы увидеть его точки.
				</p>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Почему цифры могут отличаться от других сайтов
					</h3>
					<p className='mt-3 text-muted-foreground'>
						У расчёта нет единого стандарта. Разные авторы по-разному сводят
						числа больше 22: кто-то вычитает 22, кто-то, как здесь, повторно
						складывает цифры результата. Поэтому на другом сайте цифры в вашей
						матрице вполне могут отличаться. При сравнении проверьте правило
						свёртки и формулы точек. Здесь аркан 8 называется «Справедливость»,
						а 11 «Сила», как в методике матрицы судьбы. В колоде Уэйта их номера
						поменяны местами. Воспринимайте результат как повод для размышления
						о себе, а не как строгий факт.
					</p>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Чем матрица судьбы отличается от Квадрата Пифагора
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Эти два метода часто путают, хотя они устроены по-разному. Матрица
						судьбы даёт несколько чисел от 1 до 22 и связывает их со старшими
						арканами Таро. Именно её считает этот калькулятор: пять базовых
						точек, родовой квадрат, диагонали рода, линии любви, денег и
						таланта. Квадрат Пифагора старше и устроен иначе: это сетка 3×3, в
						которую записывают, сколько раз каждая цифра встречается в дате
						рождения. Арканов Таро в ней нет. Если на другом сайте увидели
						квадрат с частотой цифр, это другой метод, а не другой расчёт того
						же самого.
					</p>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Значение арканов и совместимость
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Что значит каждое число в центре, в хвосте, в любви и деньгах, собрано
					в разделе{' '}
					<Link
						href='/tools/destiny-matrix-calculator/arkany'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						арканы в матрице судьбы
					</Link>
					. Для двоих есть{' '}
					<Link
						href='/tools/destiny-matrix-calculator/sovmestimost'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						расчёт совместимости по датам рождения
					</Link>
					.
				</p>
			</section>

			<ArcanaLinks />

			<p className='text-muted-foreground'>
				Как считается матрица вручную, с формулами всех точек и расчётом на
				другой дате по шагам, разобрано в статье{' '}
				<Link
					href='/blog/kak-rasschitat-matritsu-sudby'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Как рассчитать матрицу судьбы вручную: формула и пример
				</Link>
				.
			</p>
		</ToolGuide>
	)
}
