import { Widget } from './index'
import {
	Disc3,
	Fingerprint,
	FlipHorizontal2,
	Key,
	Lock,
	QrCode,
	ScanQrCode
} from 'lucide-react'
import { JWTIcon } from '@/components/icons/JWTIcon'

export const securityWidgets: Widget[] = [
	{
		id: 'qr-generator',
		searchVolume: 815073,
		icon: QrCode,
		category: 'security',
		translationKey: 'qrGenerator',
		path: 'qr-generator',
		gradient: 'from-violet-500 to-purple-500',
		title: 'Генератор QR-кодов',
		metaTitle: 'Генератор QR-кодов с логотипом онлайн бесплатно',
		description:
			'Создайте QR-код для ссылки, Wi-Fi или приложения, добавьте логотип в центр и скачайте PNG бесплатно.',
		useCase:
			'Разместите на визитке или упаковке QR-код с логотипом, который ведёт на ваш сайт.',
		recommendedTools: ['qr-scanner', 'utm-builder', 'svg-encoder'],
		difficulty: 'beginner',
		updatedAt: '2026-12-15',
		tags: ['qr', 'qrcode', 'generator', 'logo', 'wifi', 'mobile', 'png'],
		metaDescription:
			'Вставьте ссылку, добавьте логотип в центр QR-кода, настройте цвета и скачайте PNG. Поддерживаются PNG, JPG, WebP и SVG. Без регистрации.'
	},
	{
		id: 'qr-scanner',
		searchVolume: 63151,
		icon: ScanQrCode,
		category: 'security',
		translationKey: 'qrScanner',
		path: 'qr-scanner',
		gradient: 'from-violet-500 to-purple-500',
		title: 'Сканер QR-кодов',
		metaTitle: 'Сканировать QR-код онлайн: с фото или через камеру',
		description:
			'Загрузите фото или скриншот с QR-кодом либо наведите камеру. Сканер распознает ссылку или текст прямо в браузере.',
		useCase:
			'Онлайн-сканер QR-кодов через камеру ноутбука или загруженное фото, без установки приложений',
		recommendedTools: ['qr-generator', 'password-generator', 'uuid-generator'],
		difficulty: 'beginner',
		updatedAt: '2026-12-25',
		tags: ['qr', 'сканер', 'сканировать qr код', 'camera', 'scanner'],
		metaDescription:
			'Сканируйте QR-код с фото, скриншота или через камеру. Картинку можно вставить по Ctrl+V. Распознавание идёт в браузере, на сервер ничего не отправляется.'
	},
	{
		id: 'password-generator',
		searchVolume: 103438,
		icon: Key,
		category: 'security',
		translationKey: 'passwordGenerator',
		path: 'password-generator',
		gradient: 'from-emerald-500 to-teal-600',
		title: 'Генератор паролей',
		metaTitle: 'Генератор паролей онлайн - надёжный и сложный пароль',
		description:
			'Задайте длину и набор символов. Пароль соберётся в браузере, а индикатор сразу покажет, насколько он стойкий к перебору.',
		useCase: 'Придумать надёжный пароль для соцсетей, почты и других аккаунтов',
		recommendedTools: [
			'uuid-generator',
			'base64-encoder',
			'qr-generator',
			'caesar-cipher'
		],
		difficulty: 'beginner',
		updatedAt: '2026-07-28',
		tags: [
			'пароль',
			'генератор паролей',
			'надежный пароль',
			'сложный пароль',
			'password',
			'security'
		],
		metaDescription:
			'Сгенерируйте пароль нужной длины и сложности: буквы, цифры, символы или парольная фраза из случайных слов. Индикатор сразу показывает стойкость. Ничего не отправляется на сервер.'
	},
	{
		id: 'base64-encoder',
		searchVolume: 25350,
		icon: Lock,
		category: 'development',
		translationKey: 'base64Encoder',
		path: 'base64-encoder',
		gradient: 'from-green-500 to-teal-600',
		title: 'Base64 кодировщик',
		metaTitle: 'Base64 онлайн - кодировать и декодировать',
		description: 'Текст, картинку или любой файл в Base64 и обратно',
		recommendedTools: [
			'jwt-decoder',
			'svg-encoder',
			'json-tools',
			'caesar-cipher'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-16',
		tags: ['base64', 'encode', 'decode', 'converter', 'encryption'],
		useCase:
			'Перевести картинку или файл в data URL для CSS/HTML и достать файл обратно из строки Base64',
		metaDescription:
			'Кодируйте текст и файлы в Base64 и раскодируйте обратно. Строку data:image/png;base64 можно вставить целиком: картинка покажется сразу, её можно скачать. Всё считается в браузере.'
	},
	{
		id: 'jwt-decoder',
		// Вордстат 03.08.2026: «jwt» 8949 — головной, но внутри есть шум
		// (tongou jwt 189 — китайские автоматы TOGNOU, jwt secret/keys — чужой
		// интент). Инструментальный срез: jwt decode 458 + jwt decoder 294 +
		// jwt online 178 на латинице против «jwt декодер» всего 43. Ведущая
		// русская форма — глагол: «расшифровка jwt» 115 + «расшифровать jwt» 75.
		// Поэтому в заголовках «расшифровать», а не «декодер».
		searchVolume: 10391,
		icon: JWTIcon,
		category: 'development',
		translationKey: 'jwtDecoder',
		path: 'jwt-decoder',
		gradient: 'from-purple-500 to-pink-600',
		title: 'JWT: расшифровать токен',
		metaTitle: 'Расшифровать JWT токен онлайн - JWT decoder',
		description:
			'Покажет payload, claims, алгоритм и срок действия. Токен не уходит с вашего устройства',
		recommendedTools: ['base64-encoder', 'json-tools', 'uuid-generator'],
		difficulty: 'intermediate',
		updatedAt: '2026-08-03',
		tags: ['jwt', 'json', 'token', 'decoder', 'authentication'],
		useCase: 'Посмотреть, что лежит внутри JWT, когда отлаживаете авторизацию',
		metaDescription:
			'Расшифруйте JWT токен онлайн: payload, claims, алгоритм подписи и срок действия. Работает прямо в браузере, токен никуда не отправляется.'
	},
	{
		id: 'uuid-generator',
		// Не сырое «uuid» (35662): оно на две трети не генераторное — «yandex uuid»
		// 4571, «uuid did» 2498, «www uuid» 2538, «uuid com» 2280, «uuid xiaomi»
		// 1855, «autoteka ru report web uuid» 1234 — люди выясняют, что значит
		// КОНКРЕТНЫЙ увиденный ими ID, а не как сгенерировать новый. Здесь сумма
		// собственно генераторного кластера: «uuid generator» 881 + «генератор
		// uuid» 682 + «guid generator» 594 + «generate uuid» 491 + «генератор
		// guid» 423. По searchVolume сортируется внутренний поиск по сайту, и с
		// 34872 тул задирался в топ мимо инструментов с реально большим спросом.
		searchVolume: 3071,
		icon: Fingerprint,
		category: 'development',
		translationKey: 'uuidGenerator',
		path: 'uuid-generator',
		gradient: 'from-indigo-500 to-blue-600',
		// В H1 вынесены версии: «uuid version» — 4611/мес, самый крупный чистый
		// подкластер после самого «генератор uuid» (702). Раньше H1 был просто
		// «Генератор UUID» и этот спрос не нёс, хотя metaTitle его уже закрывал.
		title: 'Генератор UUID: v4, v7 и v1',
		metaTitle: 'Генератор UUID онлайн - v4, v7 и v1',
		description:
			'Создайте уникальный идентификатор UUID версии v4, v7 или v1 или разберите готовый',
		recommendedTools: [
			'random-number-generator',
			'password-generator',
			'jwt-decoder'
		],
		difficulty: 'beginner',
		updatedAt: '2026-08-03',
		tags: ['uuid', 'guid', 'generator', 'unique', 'identifier'],
		useCase: 'Генерация уникальных идентификаторов для API и баз данных',
		metaDescription:
			'Генератор UUID v4, v7 и v1. Создавайте уникальные идентификаторы UUID и GUID онлайн, без регистрации.'
	},
	{
		id: 'caesar-cipher',
		searchVolume: 18722,
		icon: Disc3,
		category: 'security',
		translationKey: 'caesarCipher',
		path: 'caesar-cipher',
		gradient: 'from-amber-500 to-orange-600',
		title: 'Шифр Цезаря',
		metaTitle: 'Шифр Цезаря онлайн: переводчик и расшифровка без ключа',
		description:
			'Шифрование и расшифровка текста сдвигом по алфавиту: наглядный шифровальный диск и перебор ключей',
		useCase:
			'Разобрать шифр Цезаря на уроке или в квесте: зашифровать записку, расшифровать чужую, подобрать ключ перебором',
		recommendedTools: [
			'atbash-cipher',
			'morse-code-translator',
			'base64-encoder',
			'password-generator'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-25',
		tags: [
			'шифр цезаря',
			'переводчик шифра цезаря',
			'caesar cipher',
			'шифрование',
			'rot13',
			'криптография',
			'сдвиг'
		],
		metaDescription:
			'Вставьте текст и выберите сдвиг: переводчик шифра Цезаря зашифрует или расшифрует его. Русский и английский алфавит. Ключ неизвестен? Покажем все варианты.'
	},
	{
		id: 'atbash-cipher',
		searchVolume: 2951,
		icon: FlipHorizontal2,
		category: 'security',
		translationKey: 'atbashCipher',
		path: 'atbash-cipher',
		gradient: 'from-teal-500 to-cyan-600',
		title: 'Шифр Атбаш',
		metaTitle: 'Шифр Атбаш онлайн - зашифровать и расшифровать текст',
		description:
			'Зеркальная замена букв алфавита без ключа: первая буква меняется с последней, вторая с предпоследней и так далее',
		useCase:
			'Разобрать шифр Атбаш на уроке или в квесте: зашифровать записку зеркальной заменой букв, тем же способом её и расшифровать',
		recommendedTools: [
			'caesar-cipher',
			'morse-code-translator',
			'base64-encoder'
		],
		difficulty: 'beginner',
		updatedAt: '2026-12-07',
		tags: [
			'шифр атбаш',
			'atbash cipher',
			'зеркальный шифр',
			'шифрование',
			'криптография'
		],
		metaDescription:
			'Шифр Атбаш онлайн: зашифруйте и расшифруйте текст зеркальной заменой букв алфавита. Кириллица с Ё и без, латиница. Ключа нет: шифрование и расшифровка одной кнопкой.'
	}
]
