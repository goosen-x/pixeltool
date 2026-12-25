'use client'

import dynamic from 'next/dynamic'

/**
 * Картинка страницы 404 отдельным чанком. Next кладёт not-found корневого
 * лейаута в каждую страницу сайта, и без dynamic эти 44 КБ путей качали все.
 */
export const NotFoundImageLazy = dynamic(() =>
	import('./NotFoundImage').then(m => m.NotFoundImage)
)
