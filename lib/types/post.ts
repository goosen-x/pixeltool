import { type Author } from './author'

export type Post = {
	slug: string
	title: string
	date: string
	/** Дата последней правки текста (YYYY-MM-DD), если статью переписывали после выхода */
	updated?: string
	coverImage: string
	author: Author
	excerpt: string
	ogImage: {
		url: string
	}
	content: string
	preview?: boolean
	/**
	 * Статья про демо-тул (Widget['demo']) — не публикуется на прод (не в
	 * листинге /blog, не в sitemap, noindex), доступна по прямой ссылке с
	 * плашкой. Снимать вместе с demo у тула, когда он утверждён финально.
	 */
	demo?: boolean
	/**
	 * Рубрика блога — ключ из widgetCategories (finance, math, development…).
	 * По ней фильтруется листинг /blog.
	 */
	category?: string
	/** Слаги связанных статей — задаются вручную во frontmatter */
	related?: string[]
}

// Legacy support - mapped from database types
export type LegacyPost = Post
