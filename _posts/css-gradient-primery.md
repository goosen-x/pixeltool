---
title: 'CSS-градиент: linear, radial и conic на примерах'
excerpt: 'Как сделать CSS-градиент для фона, кнопки и текста. Разбираем linear-gradient, radial-gradient и conic-gradient: направление, цветовые точки, прозрачность и резкие границы.'
coverImage: '/images/blog/css-gradient-primery.png'
date: '2026-12-15T09:00:00.000Z'
category: development
author:
  name: Дмитрий Борисенко
  picture: '/images/avatar.jpeg'
related:
  - css-variables
  - css-shadows
  - kontrast-teksta-i-fona
---

CSS-градиент задаёт переход между цветами прямо в стилях. Для фона кнопки обычно хватает `linear-gradient()`, для круглого свечения пригодится `radial-gradient()`, а для цветового круга или секторов нужна `conic-gradient()`.

Если удобнее подбирать цвета на глаз, можно [собрать CSS-градиент с предпросмотром](/tools/css-gradient-generator). Ниже разберём код, который затем можно поправить в своём проекте.

## Как сделать градиент в CSS

Добавьте блоку класс и задайте `background-image`. Для первого примера достаточно двух цветов:

```html
<div class="gradient-panel">Фон с градиентом</div>
```

```css
.gradient-panel {
  min-height: 12rem;
  padding: 2rem;
  border-radius: 1rem;
  color: #ffffff;
  background-color: #312e81;
  background-image: linear-gradient(to right, #312e81, #115e59);
}
```

Слева будет фиолетовый, справа тёмный бирюзовый, между ними плавный переход. Направление `to right` указывает, куда идёт переход от первого цвета к последнему.

Функции градиентов возвращают изображение. Поэтому `background-image: linear-gradient(...)` работает, а `background-color: linear-gradient(...)` браузер отбросит. Однотонный фон в примере лежит под градиентом. Подробнее о типах градиентов есть в [руководстве MDN](https://developer.mozilla.org/ru/docs/Web/CSS/Guides/Images/Using_gradients).

| Функция | Как меняется цвет | Пример применения |
| --- | --- | --- |
| `linear-gradient()` | Вдоль прямой | Фон блока или кнопки |
| `radial-gradient()` | От центра наружу | Свечение, блик, виньетка |
| `conic-gradient()` | Вокруг центра | Цветовой круг, секторы |

## Линейный градиент: угол и направление

У `linear-gradient()` сначала указывают направление, затем цвета через запятую. Если направление пропустить, переход пойдёт сверху вниз (`to bottom`).

```css
.banner {
  background-image: linear-gradient(135deg, #7c3aed, #0d9488);
}
```

Здесь переход направлен по диагонали вниз и вправо. Для основных направлений удобно держать под рукой такую таблицу:

| Угол | Направление | Запись словами |
| --- | --- | --- |
| `0deg` | Снизу вверх | `to top` |
| `90deg` | Слева направо | `to right` |
| `180deg` | Сверху вниз | `to bottom` |
| `270deg` | Справа налево | `to left` |

Углы в CSS отсчитываются по часовой стрелке от направления вверх. Запись `to bottom right` тоже направляет градиент вниз и вправо, но на прямоугольном блоке она не всегда эквивалентна `135deg`. Если нужен фиксированный угол, задавайте число. Геометрия направлений описана в [справочнике linear-gradient()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/gradient/linear-gradient).

### Цветовые точки: где начинается переход

Цветовая точка (color stop) состоит из цвета и необязательной позиции. Проценты позволяют сдвинуть переход:

```css
.banner {
  background-image: linear-gradient(
    to right,
    #312e81 0%,
    #312e81 35%,
    #115e59 100%
  );
}
```

Первые 35% ширины останутся однотонными. Затем начнётся переход к бирюзовому. В этом примере проценты идут слева направо, потому что выбрано `to right`; при другом угле они отсчитываются вдоль линии градиента.

Если у двух цветов одна позиция, получится резкая граница:

```css
.split {
  min-height: 10rem;
  background-image: linear-gradient(
    to right,
    #7c3aed 0% 50%,
    #0d9488 50% 100%
  );
}
```

Левая половина фиолетовая, правая бирюзовая. Запись `#7c3aed 0% 50%` задаёт две точки одного цвета и удерживает его на всём этом участке. Правила совпадающих позиций и распределения точек описаны в [CSS Images](https://www.w3.org/TR/css-images-3/#color-stop-syntax).

## Радиальный градиент: круг, эллипс и центр

`radial-gradient()` меняет цвет от центральной точки наружу. Форма по умолчанию эллиптическая; слово `circle` задаёт круг.

```css
.glow {
  min-height: 16rem;
  border-radius: 1rem;
  background-color: #0a0a16;
  background-image: radial-gradient(
    circle at 30% 25%,
    rgb(139 92 246 / 0.8) 0%,
    rgb(139 92 246 / 0) 65%
  );
}
```

Получится фиолетовое свечение ближе к левому верхнему углу. В `at 30% 25%` первое число задаёт положение центра по горизонтали, второе по вертикали. У края свечения непрозрачность снижается до нуля, и виден тёмный `background-color`.

Позиция центра и цветовые точки решают разные задачи. `at 30% 25%` перемещает свечение целиком. Последние `65%` определяют, где оно станет полностью прозрачным.

Размер тоже можно задать явно:

```css
.spot {
  min-height: 16rem;
  background-image: radial-gradient(
    circle 6rem at center,
    #a78bfa 0%,
    #312e81 100%
  );
}
```

Здесь `6rem` задаёт радиус конечного круга, на котором находится точка `100%`. За ним фон остаётся цветом последней точки. Без явного размера действует `farthest-corner`: конечная форма достигает самого дальнего угла блока. Варианты размеров собраны в [справочнике radial-gradient()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/gradient/radial-gradient).

## Конический градиент: цветовой круг и секторы

У `conic-gradient()` цвет меняется при обходе центра по часовой стрелке. По умолчанию отсчёт начинается сверху, а `from` поворачивает начало.

```css
.color-wheel {
  width: 12rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background-image: conic-gradient(
    from 0deg at center,
    #7c3aed 0deg,
    #0891b2 120deg,
    #e11d48 240deg,
    #7c3aed 360deg
  );
}
```

Первый и последний цвет совпадают, поэтому в месте замыкания нет резкого скачка. Круглую форму самому элементу придаёт `border-radius: 50%`. Градиент без этого свойства заполнил бы квадратный блок.

У конического градиента позиции задают углами или процентами полного оборота: `25%` соответствует `90deg`, `100%` соответствует `360deg`. Единицы длины вроде `rem` для его цветовых точек не подходят. Этот синтаксис определён в [CSS Images Level 4](https://www.w3.org/TR/css-images-4/#conic-gradients).

Чтобы получить секторы, задайте цвета с общей границей:

```html
<div class="sectors" aria-hidden="true"></div>
<p>Выполнено 75% задач, осталось 25%.</p>
```

```css
.sectors {
  width: 10rem;
  aspect-ratio: 1;
  border-radius: 50%;
  background-image: conic-gradient(
    #0f766e 0% 75%,
    #e2e8f0 75% 100%
  );
}
```

Бирюзовый займёт три четверти круга. Числа рядом с диаграммой нужны и тем, кто не различает оттенки, и пользователям скринридеров: CSS-фон сам по себе не передаёт значения данных. Об этом ограничении есть раздел в [MDN о conic-gradient()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/gradient/conic-gradient#accessibility).

## Градиент для кнопки в CSS

Кнопке задают тот же `background-image`, что и обычному блоку. Вот пример с тёмными цветами под белую надпись:

```html
<button class="gradient-button" type="button">Сохранить</button>
```

```css
.gradient-button {
  padding: 0.75rem 1.25rem;
  border: 0;
  border-radius: 0.75rem;
  font: inherit;
  color: #ffffff;
  background-color: #312e81;
  background-image: linear-gradient(90deg, #312e81, #115e59);
  cursor: pointer;
}

.gradient-button:focus-visible {
  outline: 0.1875rem solid #7c3aed;
  outline-offset: 0.1875rem;
}
```

Проверяйте читаемость по всей области под надписью. Белые буквы могут хорошо смотреться над фиолетовым краем и теряться над светлым жёлтым в середине. Для обычного текста WCAG AA требует контраста не ниже 4,5:1; для крупного текста порог 3:1. Условия и исключения приведены в [пояснении W3C к критерию контраста](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Практику проверки разобрали в статье [о контрасте текста и фона](/blog/kontrast-teksta-i-fona).

## Как сделать градиентный текст

Для букв фон обрезают по форме текста через `background-clip: text`. Прозрачный цвет букв открывает этот фон:

```html
<h2 class="gradient-text">Цвет в коде</h2>
```

```css
.gradient-text {
  width: fit-content;
  color: #6d28d9;
}

@supports ((background-clip: text) or (-webkit-background-clip: text)) {
  .gradient-text {
    background-image: linear-gradient(90deg, #6d28d9, #0f766e);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
}
```

`width: fit-content` ограничивает ширину блока содержимым: переход распределяется по ширине надписи. В браузере без поддержки обрезки сохранится обычный фиолетовый текст.

Такое оформление я бы оставил для короткого заголовка. В длинном абзаце смена оттенков отвлекает от чтения. Ограничения и примеры есть в [документации background-clip](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background-clip#accessibility).

## Почему градиент не виден

Если фон пропал, сначала проверьте свойство и размеры элемента. Градиент должен быть в `background-image` или `background`, а пустому блоку нужна высота, отступы либо содержимое.

Затем посмотрите правила ниже по CSS. Сокращённая запись сбрасывает фоновые свойства, которые в ней не указаны:

```css
.panel {
  background-image: linear-gradient(90deg, #7c3aed, #0d9488);
  background: #0a0a16; /* Сбрасывает background-image в none */
}
```

Если требовалось поменять только подложку, используйте `background-color: #0a0a16`. Механика сброса описана в [справочнике background](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/background).

Для `conic-gradient()` отдельно проверьте единицы цветовых точек. Запись `red 2rem` сделает значение некорректным. Для линейного градиента длины допустимы.

Когда направление и тип выбраны, остаётся подобрать оттенки и расстояние между точками. В редакторе можно менять эти параметры и сразу видеть результат, затем скопировать CSS в проект.

/tools/css-gradient-generator
