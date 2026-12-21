import { describe, expect, it } from 'vitest'
import { minifyCss } from '@/lib/css-minifier'

const min = (css: string, opts = {}) => minifyCss(css, opts).minified

describe('базовое сжатие', () => {
	it('убирает комментарии, пробелы и последнюю точку с запятой', () => {
		expect(min('/* шапка */\n.a {\n  color: red;\n  margin: 0 auto;\n}\n')).toBe(
			'.a{color:red;margin:0 auto}'
		)
	})

	it('сохраняет /*! лицензионные */ комментарии', () => {
		expect(min('/*! MIT */ .a { color: red }')).toBe('/*! MIT */ .a{color:red}')
	})

	it('сжимает комбинаторы, но не пробел-потомок перед псевдоклассом', () => {
		expect(min('.a > .b + .c ~ .d { color: red }')).toBe('.a>.b+.c~.d{color:red}')
		expect(min('.nav :hover { color: red }')).toBe('.nav :hover{color:red}')
	})

	it('убирает пустые селекторы, сохраняя at-правила', () => {
		expect(min('.a{} @media (min-width: 1px) { .b {} } .c{color:red}')).toBe(
			'@media (min-width:1px){}.c{color:red}'
		)
	})
})

describe('медиазапросы и at-правила', () => {
	it('оставляет пробел перед скобкой после and', () => {
		expect(
			min('@media screen and (max-width: 768px) { .a { gap: 10px; } }')
		).toBe('@media screen and (max-width:768px){.a{gap:10px}}')
	})

	it('оставляет пробел после not в @supports', () => {
		expect(min('@supports not (display: grid) { .a { float: left } }')).toBe(
			'@supports not (display:grid){.a{float:left}}'
		)
	})

	it('сохраняет точку с запятой у @import', () => {
		expect(min('@import url("a.css");\n.a{color:red}')).toBe(
			'@import url("a.css");.a{color:red}'
		)
	})

	it('не трогает 0% в ключевых кадрах', () => {
		expect(
			min('@keyframes f { 0% { opacity: 0 } 100% { opacity: 1 } }')
		).toBe('@keyframes f{0%{opacity:0}100%{opacity:1}}')
	})
})

describe('строки и url', () => {
	it('не меняет содержимое строк', () => {
		expect(min('.a::before { content: "a  /* b */  ;}  #ffffff"; }')).toBe(
			'.a::before{content:"a  /* b */  ;}  #ffffff"}'
		)
	})

	it('не меняет url без кавычек', () => {
		expect(min('.a { background: url( img/0.50px.png ) }')).toBe(
			'.a{background:url(img/0.50px.png)}'
		)
	})
})

describe('цвета', () => {
	it('сокращает 6- и 8-значный hex, не ломая неповторяющийся', () => {
		expect(min('.a{color:#FFFFFF;background:#aabbccdd;border-color:#aabbcd}')).toBe(
			'.a{color:#fff;background:#abcd;border-color:#aabbcd}'
		)
	})

	it('переводит rgb() в hex', () => {
		expect(min('.a{color:rgb(255, 0, 0);background:rgb(0 0 0)}')).toBe(
			'.a{color:#f00;background:#000}'
		)
	})

	it('отключается переключателем', () => {
		expect(min('.a{color:#ffffff}', { colors: false })).toBe('.a{color:#ffffff}')
	})
})

describe('числа и единицы', () => {
	it('убирает единицы у нуля и лишние нули', () => {
		expect(min('.a{margin:0px 0.50em 1.0px -0.5rem;transition:opacity 0.3s}')).toBe(
			'.a{margin:0 .5em 1px -.5rem;transition:opacity .3s}'
		)
	})

	it('не трогает 10.5 и время 0s', () => {
		expect(min('.a{transition:all 10.5s 0s}')).toBe('.a{transition:all 10.5s 0s}')
	})

	it('не убирает единицы внутри calc() и у flex', () => {
		expect(min('.a{width:calc(100% - 0px);flex:1 1 0px}')).toBe(
			'.a{width:calc(100% - 0px);flex:1 1 0px}'
		)
	})

	it('не трогает unicode-range и CSS-переменные', () => {
		expect(min('@font-face{unicode-range:U+0025-00FF}:root{--gap: 0px}')).toBe(
			'@font-face{unicode-range:U+0025-00FF}:root{--gap:0px}'
		)
	})
})

describe('сокращённые свойства', () => {
	it('сворачивает четыре значения margin/padding', () => {
		expect(min('.a{margin:0 0 0 0;padding:10px 20px 10px 20px;inset:1px 2px 3px 2px}')).toBe(
			'.a{margin:0;padding:10px 20px;inset:1px 2px 3px}'
		)
	})
})

describe('режим «переносы строк»', () => {
	it('ставит каждое правило на свою строку', () => {
		expect(min('.a { color: red }\n\n.b { color: blue }', { lineBreaks: true })).toBe(
			'.a{color:red}\n.b{color:blue}'
		)
	})
})

describe('предупреждения', () => {
	it('сообщает о незакрытой скобке', () => {
		const { warnings } = minifyCss('.a { color: red')
		expect(warnings.join(' ')).toMatch(/Не хватает закрывающей скобки/)
	})

	it('сообщает, если после сжатия ничего не осталось', () => {
		const { minified, warnings } = minifyCss('/* только комментарий */ .a {}')
		expect(minified).toBe('')
		expect(warnings.join(' ')).toMatch(/ничего не осталось/)
	})

	it('считает экономию', () => {
		const r = minifyCss('.a {\n    color: #ffffff;\n}\n')
		expect(r.minified).toBe('.a{color:#fff}')
		expect(r.minifiedSize).toBe(14)
		expect(r.savings).toBe(Math.round(((r.originalSize - 14) / r.originalSize) * 100))
	})
})

describe('современный CSS', () => {
	it('понимает вложенные правила и container-запросы', () => {
		expect(min('.a { color: red; &:hover { color: blue; } }')).toBe(
			'.a{color:red;&:hover{color:blue}}'
		)
		expect(
			min('@container card (min-width: 400px) { .t { font-size: 1.50rem } }')
		).toBe('@container card (min-width:400px){.t{font-size:1.5rem}}')
		expect(min('@layer base, components;')).toBe('@layer base,components;')
	})
})


describe('сохранение поведения CSS при сжатии', () => {
	it('сохраняет пустой слой после лицензионного комментария', () => {
		expect(min('/*! MIT */ @layer first {}')).toBe('/*! MIT */ @layer first{}')
	})

	it('сохраняет пустой слой, который задаёт порядок каскада', () => {
		expect(
			min('@layer first {} @layer second {.a{color:blue}} @layer first {.a{color:red}}')
		).toBe('@layer first{}@layer second{.a{color:blue}}@layer first{.a{color:red}}')
	})

	it('сохраняет пустые ключевые кадры, отменяющие прежнюю анимацию', () => {
		expect(min('@keyframes fade {from{opacity:0}to{opacity:1}} @keyframes fade {}')).toBe(
			'@keyframes fade{from{opacity:0}to{opacity:1}}@keyframes fade{}'
		)
	})

	it.each([
		['round(0px, 1px)', 'round(0px,1px)'],
		['mod(0px, 1px)', 'mod(0px,1px)'],
		['rem(0px, 1px)', 'rem(0px,1px)'],
		['var(--width, 0px)', 'var(--width,0px)']
	])('сохраняет тип нулевого значения в %s', (value, expected) => {
		expect(min(`.a {width: ${value}}`)).toBe(`.a{width:${expected}}`)
	})
})
