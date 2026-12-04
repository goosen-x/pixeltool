/**
 * Sitemap картинок: /sitemap-images.xml.
 *
 * Отдельным файлом и своей сериализацией, а не через images[] в
 * app/sitemap.ts. Next.js ставит <image:image> перед <lastmod>, а Яндекс
 * такой порядок считает ошибкой (см. комментарий в app/sitemap.ts). Здесь
 * <lastmod> нет вовсе: даты страниц живут в основном sitemap, этот файл
 * только сообщает, какие картинки на какой странице стоят.
 *
 * Сюда идут иллюстрации, нарисованные для страницы, а не скриншоты
 * интерфейса и не OG-карточки: в картиночном поиске полезны только они.
 */
import {
	TV_IMAGE_DIAGONALS,
	tvSizeImage
} from '@/app/tools/(widget)/tv-size/tv-images'
import { allToolImages } from '@/lib/constants/tool-images'
import { ZODIAC_SIGNS } from '@/lib/utils/zodiac'

export interface ImageSitemapPage {
	/** Путь страницы от корня сайта, например /tools/tv-size. */
	path: string
	/** Пути картинок от корня. Без подписей: image:caption Google не читает с 2022 года. */
	images: string[]
}

export function imageSitemapPages(): ImageSitemapPage[] {
	const entries = [
		// Картинки расстояния tv-size не входят: на странице из них видна
		// одна, под диагональ из калькулятора (как и в JSON-LD tv-size).
		...TV_IMAGE_DIAGONALS.map(tvSizeImage).map(image => ({
			pagePath: '/tools/tv-size',
			image
		})),
		...allToolImages(ZODIAC_SIGNS)
	]

	const pages = new Map<string, ImageSitemapPage>()
	for (const { pagePath, image } of entries) {
		const page = pages.get(pagePath) ?? { path: pagePath, images: [] }
		page.images.push(image.src)
		pages.set(pagePath, page)
	}
	return [...pages.values()]
}

const escapeXml = (s: string) =>
	s
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;')

export function imageSitemapXml(
	baseUrl: string,
	pages: ImageSitemapPage[] = imageSitemapPages()
): string {
	const urls = pages
		.map(page => {
			const images = page.images
				.map(
					src => `
		<image:image>
			<image:loc>${escapeXml(`${baseUrl}${src}`)}</image:loc>
		</image:image>`
				)
				.join('')
			return `
	<url>
		<loc>${escapeXml(`${baseUrl}${page.path}`)}</loc>${images}
	</url>`
		})
		.join('')

	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}
</urlset>
`
}
