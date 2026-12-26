'use client'

import Script from 'next/script'
import { YANDEX_METRIKA_ID } from '@/lib/analytics/metrika-id'
import { IS_PREVIEW } from '@/lib/config/env'

// Запись посещений (webvisor) выключена намеренно. Она забирала текст страницы вместе
// с готовым паролем и введёнными токенами, а инструменты обещают, что данные не покидают
// браузер. Проверено 25.12.2026 перехватом запросов. По отдельным страницам не включить:
// счётчик запускается один раз, а переходы внутри сайта идут без перезагрузки.
const YandexMetrika = () => {
	const metrikaId = YANDEX_METRIKA_ID
	const isDevelopment = process.env.NODE_ENV === 'development'

	// Don't load Yandex Metrika in development mode and on preview
	if (isDevelopment || IS_PREVIEW) {
		return null
	}

	return (
		<>
			<Script
				id='yandex-metrika'
				strategy='lazyOnload'
				dangerouslySetInnerHTML={{
					__html: `
						(function(m,e,t,r,i,k,a){
							m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
							m[i].l=1*new Date();
							for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
							k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
						})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}', 'ym');

						ym(${metrikaId}, 'init', {
							ssr:true,
							webvisor:false,
							clickmap:true,
							ecommerce:"dataLayer",
							referrer: document.referrer,
							url: location.href,
							accurateTrackBounce:true,
							trackLinks:true
						});
					`
				}}
			/>
			<noscript>
				<div>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img
						src={`https://mc.yandex.ru/watch/${metrikaId}`}
						style={{ position: 'absolute', left: '-9999px' }}
						alt=''
					/>
				</div>
			</noscript>
		</>
	)
}

export default YandexMetrika
