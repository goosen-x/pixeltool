import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * Репозиторий открыт всему интернету. Проверка ловит то, что чаще всего
 * попадает сюда по недосмотру. Правило целиком записано в CONTRIBUTING.md.
 */
const RULES: [string, RegExp][] = [
	[
		'личная почта',
		/[\w.+-]+@(gmail|yandex|ya|mail|icloud|bk|inbox|list|outlook|hotmail|rambler|proton(mail)?)\.[a-z]+/i
	],
	['путь на своей машине или сервере', /\/(root|Users|home)\/\w/],
	[
		'ключ или токен',
		/-----BEGIN [A-Z ]*PRIVATE KEY-----|\b\d{8,10}:AA[\w-]{30,}|\bgh[opsu]_\w{20,}|github_pat_\w{20,}|glpat-[\w-]{15,}|sk-ant-[\w-]{10,}|\bAKIA[0-9A-Z]{16}\b/
	],
	[
		'числа спроса в комментарии',
		/(\/\/|\/\*|^\s*(\*|#|--)).*(вордстат|спрос|показов|кликов).{0,60}\d{3}/im
	]
]

/** Придуманный адрес из примера в проверке регулярных выражений. */
const INVENTED = 'ivan.petrov+news@mail.ru'

const files = execFileSync('git', ['ls-files', '-z'], {
	encoding: 'utf8',
	maxBuffer: 1e8
})
	.split('\0')
	.filter(
		name =>
			/\.(tsx?|jsx?|mjs|json|md|ya?ml|sh|sql|css|example)$/.test(name) &&
			!/^(_posts|public)\/|-lock\.(yaml|json)$/.test(name)
	)

describe('в открытом репозитории нет личных данных', () => {
	it('список файлов не пустой', () => {
		expect(files.length).toBeGreaterThan(500)
	})

	it.each(RULES)('%s', (_name, rule) => {
		const found = files.flatMap(name => {
			const text = readFileSync(name, 'utf8').replaceAll(INVENTED, '')
			const hit = rule.exec(text)
			return hit ? [`${name}: ${hit[0].trim().slice(0, 80)}`] : []
		})
		expect(found).toEqual([])
	})
})
