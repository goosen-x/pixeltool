import { inchesWord } from '@/lib/utils/screen-size'

/**
 * Диагонали, у которых есть своя страница. Отдельно от tv-size-pages.ts:
 * ссылки на них ставит клиентский блок общей страницы, и тексты всех шести
 * страниц не должны ехать за ними в бандл.
 */
export const TV_PAGE_DIAGONALS = [32, 43, 50, 55, 65, 75] as const

/** 32 → 32-dyuyma, 55 → 55-dyuymov. */
export const tvPageSlug = (diagonal: number) =>
	`${diagonal}-${inchesWord(diagonal) === 'дюйма' ? 'dyuyma' : 'dyuymov'}`
