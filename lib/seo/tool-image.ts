import {
	TV_IMAGE_WIDTH,
	TV_IMAGE_HEIGHT,
	tvSizeImage
} from '@/app/tools/(widget)/tv-size/tv-images'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'
import {
	getToolScreenshot,
	toolScreenshotBase
} from '@/lib/constants/tool-screenshots'

export function tvImageSchema(diagonal: number, baseUrl: string) {
	const pageUrl = baseUrl + '/tools/tv-size'
	const image = tvSizeImage(diagonal)
	return {
		'@type': 'ImageObject',
		'@id': `${pageUrl}#televizor-${image.diagonal}-dyuymov`,
		contentUrl: `${baseUrl}${image.src}`,
		url: `${baseUrl}${image.src}`,
		width: TV_IMAGE_WIDTH,
		height: TV_IMAGE_HEIGHT,
		encodingFormat: 'image/webp',
		name: image.alt,
		caption: image.caption,
		description: image.alt,
		inLanguage: 'ru',
		creditText: 'PixelTool',
		creator: { '@type': 'Organization', name: 'PixelTool', url: baseUrl },
		copyrightNotice: 'PixelTool',
		isPartOf: { '@id': `${pageUrl}#webpage` }
	}
}

// В поле screenshot указываем только снимки интерфейса.
export function toolImageSchema(slug: string, baseUrl: string) {
	if (slug === 'tv-size') {
		return {
			image: { ...tvImageSchema(55, baseUrl), representativeOfPage: true }
		}
	}

	const shot = getToolScreenshot(slug)
	const base = toolScreenshotBase(slug)
	if (shot && base) {
		const url = baseUrl + base + '-1200.webp'
		return {
			image: {
				'@type': 'ImageObject',
				contentUrl: url,
				url,
				thumbnailUrl: baseUrl + base + '-800.webp',
				width: 1200,
				height: 675,
				encodingFormat: 'image/webp',
				name: shot.alt,
				caption: shot.caption,
				description: shot.alt,
				representativeOfPage: true
			},
			...(!shot.diagram && { screenshot: url })
		}
	}

	if (!Object.hasOwn(toolDiagrams, slug)) return {}
	const diagram = toolDiagrams[slug as keyof typeof toolDiagrams]
	const url = baseUrl + diagram.src
	return {
		image: {
			'@type': 'ImageObject',
			contentUrl: url,
			url,
			width: diagram.width,
			height: diagram.height,
			encodingFormat: diagram.src.endsWith('.svg')
				? 'image/svg+xml'
				: 'image/png',
			name: diagram.alt,
			description: diagram.alt,
			representativeOfPage: true
		}
	}
}
