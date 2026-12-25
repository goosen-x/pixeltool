import { publicWidgets } from '@/lib/constants/widgets'
import { ToolCard } from '@/components/tools/ToolCard'
import { newestTools } from '@/lib/utils/new-tools'

const NEW_TOOLS = newestTools(publicWidgets, 8)

/**
 * Последние добавленные инструменты. Нужен и людям, и поисковикам: на новую
 * страницу до этого вели только каталог и карта сайта, и робот Google неделями
 * до неё не доходил. Все ссылки лежат в HTML сразу, поэтому здесь обычная
 * сетка, а на телефоне прокрутка вбок средствами CSS, без карусели на JS.
 * Серверный компонент: иначе ради восьми карточек в браузер уезжал бы весь
 * реестр инструментов.
 */
export function NewToolsSection() {
	if (NEW_TOOLS.length === 0) return null

	return (
		<section className='px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
			<div className='mx-auto max-w-7xl'>
				<div className='mb-8 sm:mb-10'>
					<h2 className='mb-2 font-heading text-2xl font-bold sm:text-3xl'>
						Новые инструменты
					</h2>
					<p className='text-sm text-muted-foreground sm:text-base'>
						Появились на сайте за последние недели
					</p>
				</div>

				<ul className='-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4'>
					{NEW_TOOLS.map(widget => (
						<li
							key={widget.id}
							className='w-[80%] shrink-0 snap-start sm:w-auto'
						>
							<ToolCard widget={widget} className='h-full' />
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
