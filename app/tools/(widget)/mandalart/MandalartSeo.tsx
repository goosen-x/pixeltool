import Link from 'next/link'
export function MandalartSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как составить план достижения цели
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Переключитесь на «Мой план». В центре запишите результат, который
					сможете проверить. Например, «Провести первый урок для десяти
					учеников». Добавьте срок, если хотите видеть, сколько дней осталось.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Вокруг цели разместите направления работы. Для первого урока это могут
					быть программа, съёмка и набор группы. Откройте «Съёмку» и запишите
					конкретное действие, например «Снять минутное видео и проверить звук в
					наушниках».
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как устроен метод 64 квадратов
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Мандаларт (Mandalart) состоит из девяти таблиц 3×3. Восемь направлений
					из центрального блока становятся заголовками восьми соседних блоков. В
					каждом есть место для восьми шагов. Вместе они образуют карту 9×9.
				</p>
				<p className='mt-3 text-muted-foreground'>
					В режиме «Вся карта 9×9» легко заметить пробелы. Если для съёмки есть
					подробный план, а для набора учеников пока нет ни одного шага, начните
					с приглашения первому участнику.
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как пользоваться картой на бумаге
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для еженедельного обзора подойдёт лист А4. Если будете делать пометки
					на стене, выберите А3 или плакат из девяти листов. Когда изменится
					один блок, достаточно заново распечатать только его страницу.
				</p>
				<p className='mt-3'>
					В блоге разобрали,{' '}
					<Link
						className='cursor-pointer font-medium text-primary hover:underline'
						href='/blog/mandalart-plan-dostizheniya-tseli'
					>
						как поставить цель и выбрать первые шаги
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
