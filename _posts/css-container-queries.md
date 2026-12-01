---
title: 'CSS Container Queries: будущее адаптивных компонентов'
excerpt:
  'Разбираемся, как контейнерные запросы делают компоненты по-настоящему
  адаптивными. Строим макеты, которые подстраиваются под размер контейнера, а не
  только под ширину экрана.'
coverImage: '/images/blog/css-container-queries.png'
date: '2024-12-02T10:00:00.000Z'
category: development
author:
  name: Дмитрий Борисенко
  picture: '/images/avatar.jpeg'
ogImage:
  url: '/images/blog/css-container-queries.png'
related:
  - css-clamp-complete-guide
  - css-grid-layout
  - css-flexbox-guide
updated: '2026-11-29'
---

Медиазапрос смотрит на ширину окна браузера. Контейнерный запрос смотрит на
ширину блока, в котором лежит компонент. На практике это значит, что одну и ту же
карточку можно поставить в узкую боковую колонку и в широкую ленту, и в каждом
месте она сама выберет раскладку.

Если от размера экрана должен зависеть только шрифт или отступ, а не раскладка,
контейнерные запросы не нужны. Хватит функции
[`clamp()`](/blog/css-clamp-complete-guide), которая тянет значение между
минимумом и максимумом без единого запроса.

## Как устроены контейнерные запросы

Работает это в два шага. Сначала родителю объявляют `container-type`, и он
становится контейнером. Потом в правиле `@container` описывают, как должны
выглядеть его потомки при той или иной ширине. Без имени запрос проверяет
ближайшего предка-контейнера. С именем (`container-name`) можно обратиться к
конкретному, даже если между ними есть другие контейнеры.

### Базовый синтаксис

```css
/* Define a container */
.card-container {
	container-type: inline-size;
	container-name: card;
}

/* Query the container */
@container (min-width: 400px) {
	.card {
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 1rem;
	}
}

/* Named container query */
@container card (min-width: 400px) {
	.card-title {
		font-size: 1.5rem;
	}
}
```

## Типы контейнеров

Значений у `container-type` три, и в работе почти всегда нужно первое.

### 1. Контейнер inline-size

Запросы проверяют только ширину. Высота контейнера, как и раньше, зависит от
содержимого, поэтому вёрстка почти не меняется.

```css
.container {
	container-type: inline-size;
	/* Queries can check width (inline-size) */
}
```

### 2. Контейнер size

Можно проверять и ширину, и высоту. Плата за это в том, что высота контейнера
перестаёт расти под содержимое: её придётся задать явно, иначе блок схлопнется
в ноль.

```css
.container {
	container-type: size;
	/* Queries can check both width and height */
	/* Note: This may affect layout */
}
```

### 3. Контейнер normal (по умолчанию)

Так ведёт себя любой элемент, пока вы ничего не объявили. По размеру его
запросить нельзя, а по стилям (о них ниже) можно.

```css
.container {
	container-type: normal;
	/* Only style queries allowed, no size queries */
}
```

## Единицы контейнерных запросов

Это аналог `vw` и `vh`, только проценты считаются от контейнера, а не от окна:
`1cqw` равен 1% его ширины. Если подходящего контейнера нет, единицы берут размер
окна. Шрифты всё равно удобнее держать в `rem`, чтобы они масштабировались вместе с
настройками пользователя, а в `cqw` переводить то, что должно тянуться за
шириной контейнера. Перевести исходные пиксели в `rem` помогает
[конвертер px в rem](/tools/px-rem-converter).

```css
.element {
	/* Container query units */
	width: 50cqw; /* 50% of container query width */
	height: 80cqh; /* 80% of container query height */

	/* Logical units */
	padding: 2cqi; /* 2% of container query inline size */
	margin: 1cqb; /* 1% of container query block size */

	/* Smallest/largest dimensions */
	font-size: 5cqmin; /* 5% of container's smaller dimension */
	gap: 2cqmax; /* 2% of container's larger dimension */
}
```

Размер шрифта, который тянется за контейнером, удобно собрать калькулятором:

/tools/css-clamp-calculator

## Практические примеры

### 1. Адаптивная карточка

```css
/* Card that adapts to its container */
.card-wrapper {
	container-type: inline-size;
	container-name: card-container;
}

.card {
	background: white;
	border-radius: 8px;
	padding: 1rem;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Small container: Stacked layout */
@container card-container (max-width: 399px) {
	.card {
		text-align: center;
	}

	.card-image {
		width: 100%;
		height: 200px;
		object-fit: cover;
		border-radius: 8px;
	}

	.card-content {
		margin-top: 1rem;
	}

	.card-title {
		font-size: 1.25rem;
	}
}

/* Medium container: Side-by-side layout */
@container card-container (min-width: 400px) and (max-width: 599px) {
	.card {
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 1rem;
		align-items: start;
	}

	.card-image {
		width: 100%;
		height: 150px;
		object-fit: cover;
		border-radius: 8px;
	}

	.card-title {
		font-size: 1.375rem;
	}
}

/* Large container: Enhanced layout */
@container card-container (min-width: 600px) {
	.card {
		display: grid;
		grid-template-columns: 200px 1fr;
		gap: 1.5rem;
	}

	.card-image {
		width: 100%;
		height: 200px;
		object-fit: cover;
		border-radius: 8px;
	}

	.card-title {
		font-size: 1.75rem;
		margin-bottom: 0.5rem;
	}

	.card-description {
		font-size: 1.125rem;
		line-height: 1.6;
	}

	.card-actions {
		margin-top: 1rem;
		display: flex;
		gap: 1rem;
	}
}
```

### 2. Адаптивная навигация

```css
.nav-container {
	container-type: inline-size;
	container-name: navigation;
}

.nav {
	display: flex;
	align-items: center;
	padding: 1rem;
	background: #2c3e50;
}

.nav-items {
	display: flex;
	list-style: none;
	margin: 0;
	padding: 0;
}

/* Mobile: Hamburger menu */
@container navigation (max-width: 599px) {
	.nav-items {
		display: none;
	}

	.nav-toggle {
		display: block;
		margin-left: auto;
	}

	.nav-items.active {
		display: flex;
		flex-direction: column;
		position: absolute;
		top: 100%;
		left: 0;
		right: 0;
		background: #2c3e50;
		padding: 1rem;
	}
}

/* Desktop: Full navigation */
@container navigation (min-width: 600px) {
	.nav-toggle {
		display: none;
	}

	.nav-items {
		gap: 2rem;
		margin-left: auto;
	}

	.nav-item a {
		color: white;
		text-decoration: none;
		font-size: 1rem;
		transition: opacity 0.3s;
	}

	.nav-item a:hover {
		opacity: 0.8;
	}
}
```

### 3. Гибкая сетка

```css
.grid-container {
	container-type: inline-size;
	container-name: grid;
}

.grid {
	display: grid;
	gap: 1rem;
}

/* Responsive grid based on container width */
@container grid (max-width: 499px) {
	.grid {
		grid-template-columns: 1fr;
	}
}

@container grid (min-width: 500px) and (max-width: 799px) {
	.grid {
		grid-template-columns: repeat(2, 1fr);
	}
}

@container grid (min-width: 800px) and (max-width: 1199px) {
	.grid {
		grid-template-columns: repeat(3, 1fr);
	}
}

@container grid (min-width: 1200px) {
	.grid {
		grid-template-columns: repeat(4, 1fr);
	}
}
```

### 4. Макет статьи

```css
.article-container {
	container-type: inline-size;
	container-name: article;
}

.article {
	padding: 2rem;
}

/* Narrow container: Mobile-optimized */
@container article (max-width: 599px) {
	.article-header {
		text-align: center;
	}

	.article-title {
		font-size: clamp(1.5rem, 5cqw, 2rem);
		line-height: 1.2;
	}

	.article-meta {
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	.article-content {
		font-size: 1rem;
		line-height: 1.7;
	}

	.article-image {
		width: 100%;
		margin: 1rem 0;
	}
}

/* Wide container: Desktop-optimized */
@container article (min-width: 600px) {
	.article-title {
		font-size: clamp(2rem, 4cqw, 3rem);
	}

	.article-meta {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.article-content {
		font-size: 1.125rem;
		line-height: 1.8;
		max-width: 65ch;
		margin: 0 auto;
	}

	.article-image {
		float: left;
		width: 40%;
		margin: 0 2rem 1rem 0;
	}
}
```

## Продвинутые приёмы

### 1. Комбинация с CSS-переменными

Переменные, объявленные на контейнере, удобно считать в контейнерных единицах.
Значение пересчитается само, когда ширина изменится.

```css
.dynamic-container {
	container-type: inline-size;
	--container-padding: clamp(1rem, 3cqw, 3rem);
	--font-scale: clamp(0.875, 0.5cqw, 1.25);
}

@container (min-width: 400px) {
	.dynamic-content {
		padding: var(--container-padding);
		font-size: calc(1rem * var(--font-scale));
	}
}
```

### 2. Контейнерный запрос по соотношению сторон

Для `aspect-ratio` и `orientation` нужен `container-type: size`, ведь без
высоты пропорцию не посчитать. В примере пропорция задана жёстко, поэтому
сработает только первая ветка. Вторая пригодится, если размер контейнера
задаёт сетка или окно.

```css
.aspect-container {
	container-type: size;
	aspect-ratio: 16 / 9;
}

@container (aspect-ratio > 1) {
	.content {
		/* Landscape layout */
		display: grid;
		grid-template-columns: 1fr 1fr;
	}
}

@container (aspect-ratio <= 1) {
	.content {
		/* Portrait layout */
		display: flex;
		flex-direction: column;
	}
}
```

### 3. Вложенные контейнерные запросы

Здесь и пригождаются имена. Безымянный `@container` внутри `.inner-container`
проверил бы ширину внутреннего блока, а с именем `outer` можно спросить про
внешний.

```css
.outer-container {
	container-type: inline-size;
	container-name: outer;
}

.inner-container {
	container-type: inline-size;
	container-name: inner;
}

/* Query outer container */
@container outer (min-width: 800px) {
	.outer-content {
		display: grid;
		grid-template-columns: 300px 1fr;
	}
}

/* Query inner container */
@container inner (min-width: 400px) {
	.inner-content {
		columns: 2;
		gap: 2rem;
	}
}
```

### 4. Запросы по стилям

Запросы по стилям (`@container style(...)`) Firefox включил последним, в версии
151 в мае 2026 года, и с тех пор они работают во всех основных браузерах.
Проверять они умеют только пользовательские свойства, обычный `display` или
`color` так спросить нельзя. Мне этого хватает: переменная и есть удобный
переключатель.

Вид компонента меняется через переменную на родителе, без дополнительного
класса:

```css
@container style(--theme: dark) {
	.component {
		background: #1a1a1a;
		color: white;
	}
}

@container style(--layout: compact) {
	.component {
		padding: 0.5rem;
		font-size: 0.875rem;
	}
}
```

## Библиотека компонентов на практике

Ниже кнопки, форма и таблица, каждая со своими порогами. Пороги взяты от
ширины контейнера, поэтому одна и та же форма в модальном окне встанет в
столбик, а на полной странице подписи уйдут влево от полей.

```css
/* Base container setup */
.component-container {
	container-type: inline-size;
}

/* Button component */
@container (max-width: 199px) {
	.btn {
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
	}

	.btn-group {
		flex-direction: column;
		width: 100%;
	}

	.btn-group .btn {
		width: 100%;
	}
}

@container (min-width: 200px) {
	.btn {
		padding: 0.625rem 1.25rem;
		font-size: 1rem;
	}

	.btn-group {
		display: flex;
		gap: 0.5rem;
	}
}

/* Form component */
@container (max-width: 399px) {
	.form-group {
		margin-bottom: 1rem;
	}

	.form-label {
		display: block;
		margin-bottom: 0.25rem;
	}

	.form-input {
		width: 100%;
		padding: 0.5rem;
	}
}

@container (min-width: 400px) {
	.form-group {
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 1rem;
		align-items: center;
		margin-bottom: 1.5rem;
	}

	.form-label {
		text-align: right;
	}

	.form-input {
		padding: 0.625rem;
	}
}

/* Data table component */
.table-container {
	container-type: inline-size;
	overflow-x: auto;
}

@container (max-width: 599px) {
	.data-table {
		font-size: 0.875rem;
	}

	.data-table th,
	.data-table td {
		padding: 0.5rem;
	}

	/* Hide less important columns */
	.data-table .optional {
		display: none;
	}
}

@container (min-width: 600px) {
	.data-table {
		font-size: 1rem;
	}

	.data-table th,
	.data-table td {
		padding: 0.75rem 1rem;
	}

	.data-table .optional {
		display: table-cell;
	}
}
```

## Поддержка браузерами

Запросы по размеру работают в Chrome, Edge, Safari и Firefox с февраля 2023
года (Firefox 110 добрался последним). Писать `@supports` и дублировать
раскладку медиазапросами сейчас незачем, это лишний код, который потом придётся
поддерживать.

Чаще всего спотыкаются на другом. Элемент не может запрашивать сам себя: правила
внутри `@container` действуют только на потомков контейнера.

```css
/* Не сработает: .card спрашивает про собственную ширину */
.card {
	container-type: inline-size;
}
@container (min-width: 400px) {
	.card {
		display: flex;
	}
}

/* Правильно: контейнер снаружи, стили — внутри */
.card-wrapper {
	container-type: inline-size;
}
@container (min-width: 400px) {
	.card {
		display: flex;
	}
}
```

Поэтому под контейнерные запросы почти всегда заводят лишнюю обёртку. Я
считаю это нормальной платой, а не костылём.

Вторая ловушка. Контейнер с `inline-size` перестаёт подстраивать свою ширину под
детей. Внутри блочного потока этого не видно, он и так растянут на всю строку. А
вот флекс-элемент, ячейка `inline-block` или кнопка с `width: fit-content`
после объявления контейнера могут сжаться почти до нуля.

## Что учитывать на практике

Имена контейнерам лучше давать сразу. Через полгода `@container card` прочесть
проще, чем гадать, какой из трёх вложенных предков имелся в виду. Начинать стоит
с `inline-size`: запросов по ширине хватает почти всегда, а `size` требует
явной высоты и ломает блоки, которые росли под текст.

С единицами `cq*` я бы не увлекался. Пара отступов в `cqi` читается нормально,
а когда в них переведена половина свойств, уже не понять, почему элемент
вдруг уменьшился.

И проверяйте компонент там, где он будет жить: в сайдбаре, в модальном окне, в
сетке на три колонки. Ради этого контейнерные запросы и придуманы, а
медиазапросы такой проверки не дают, потому что окно браузера во всех трёх
случаях одно.
