import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

/** Проверка для выкладки (scripts/deploy-container.sh): приложение отвечает, база доступна, версия та самая */
export async function GET() {
	let db = 'ok'
	try {
		await (await getDb()).query('SELECT 1')
	} catch {
		db = 'unavailable'
	}
	const ok = db === 'ok'
	return NextResponse.json(
		{ ok, db, release: process.env.RELEASE_TAG ?? null },
		{ status: ok ? 200 : 503 }
	)
}
