import { imageSitemapXml } from '@/lib/seo/image-sitemap'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'

// Содержимое меняется только с кодом, поэтому файл собирается при билде.
export const dynamic = 'force-static'

/** Sitemap картинок, подробности в lib/seo/image-sitemap.ts. */
export function GET() {
	return new Response(imageSitemapXml(BASE_URL), {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' }
	})
}
