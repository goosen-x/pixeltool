import { execFile } from 'child_process'
import { promisify } from 'util'
import { readFileSync } from 'fs'
import { join } from 'path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { dev } from '@/lib/config/env'
import {
	CandidatesTable,
	type Candidate
} from '@/components/dev/CandidatesTable'

const execFileAsync = promisify(execFile)

/**
 * Страница внутренняя и на проде отдаёт 404 (флаг dev ниже), но поисковикам
 * закрываем её и явно: вдруг dev-сборка окажется на публичном адресе.
 */
export const metadata: Metadata = {
	robots: {
		index: false,
		follow: false,
		nocache: true,
		googleBot: { index: false, follow: false }
	}
}

// Сам список лежит вне репозитория, адрес «хост:путь» задаёт переменная.
// Локальная копия нужна на случай, когда ssh недоступен: она может устареть.
const [REMOTE_HOST = '', REMOTE_PATH = ''] = (
	process.env.CANDIDATES_SOURCE ?? ''
).split(':')
const LOCAL_FALLBACK_PATH = join(process.cwd(), 'docs/seo/candidates.tsv')

function parseTsv(raw: string): Candidate[] {
	const lines = raw.split('\n').filter(line => line.trim().length > 0)
	const [, ...rows] = lines // первая строка — заголовок, пропускаем

	return rows.map(line => {
		const [
			name,
			volume,
			category,
			status,
			source,
			comment,
			yandex,
			google,
			serpPhrase
		] = line.split('\t')
		return {
			name: name ?? '',
			volume: Number(volume) || 0,
			category: category ?? '',
			status: status ?? '',
			source: source ?? '',
			comment: comment ?? '',
			yandex: (yandex ?? '').trim(),
			google: (google ?? '').trim(),
			serpPhrase: (serpPhrase ?? '').trim()
		}
	})
}

async function loadTsv(): Promise<{ raw: string; stale: boolean }> {
	try {
		if (!REMOTE_HOST || !REMOTE_PATH) throw new Error('нет CANDIDATES_SOURCE')
		const { stdout } = await execFileAsync(
			'ssh',
			[REMOTE_HOST, `cat ${REMOTE_PATH}`],
			{ timeout: 5000 }
		)
		return { raw: stdout, stale: false }
	} catch {
		// Сервер недоступен или не задан: берём локальный снимок, если он есть,
		// и явно помечаем его как потенциально устаревший.
		return { raw: readFileSync(LOCAL_FALLBACK_PATH, 'utf-8'), stale: true }
	}
}

/**
 * Внутренняя страница, только для локальной разработки: доступна там, где
 * запущен `pnpm dev`. На проде флаг dev выключен, страница отдаёт 404.
 */
export default async function DevCandidatesPage() {
	if (!dev) notFound()

	let candidates: Candidate[]
	let stale = false
	try {
		const result = await loadTsv()
		candidates = parseTsv(result.raw)
		stale = result.stale
	} catch {
		notFound()
	}

	return (
		<main className='mx-auto max-w-7xl px-4 py-8 sm:px-6'>
			<h1 className='text-2xl font-bold tracking-tight'>
				Кандидаты на новые тулы
			</h1>
			<p className='mt-1 text-sm text-muted-foreground'>
				{candidates.length} позиций. Только локальная разработка, страницы нет
				в проде.
			</p>
			{stale && (
				<p className='mt-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-400'>
					Показан локальный снимок, он может быть устаревшим: сервер недоступен
					или не задан в CANDIDATES_SOURCE.
				</p>
			)}
			<CandidatesTable candidates={candidates} />
		</main>
	)
}
