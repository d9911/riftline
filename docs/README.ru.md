<div align="center">

<img src="../web/icon.svg" width="92" height="92" alt="">

# Riftline

**Каждый удар меняет рельеф.**

Поставь точку, чтобы создать впадину. Ударь рядом и проследи, как кольца изгибаются и между ними появляется гребень.

[English](../README.md) · [한국어](README.ko.md) · [Русский](README.ru.md)

[**Открыть редактор в браузере ↗**](https://den9911.github.io/riftline/)

![JavaScript](https://img.shields.io/badge/JavaScript-175381?style=flat-square&logo=javascript&logoColor=white) ![Python](https://img.shields.io/badge/Python-214272?style=flat-square&logo=python&logoColor=white) ![SVG](https://img.shields.io/badge/SVG-087f83?style=flat-square&logo=svg&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-172b49?style=flat-square&logo=github&logoColor=white)

</div>

[![Редактор в браузере](images/ru.jpg)](https://den9911.github.io/riftline/)

Нажми «Очистить» и поставь две точки рядом с центром. Глубина меняет последний удар, радиус расширяет впадину. Уменьши шаг изолиний, чтобы проявить детали по всей карте. Кнопка «Отменить» возвращает предыдущее состояние. На холсте помещается до 64 точек.

## Галерея Tide

**Tide** · 35 ударов · 91 изолиния · две палитры  
[Ночь SVG](../examples/night.svg) · [День SVG](../examples/day.svg) · [CSV](../examples/tide.csv)

Те же 35 точек. Чем меньше шаг, тем лучше видна мелкая рябь.

| Δ 0.21 | Δ 0.60 |
| :---: | :---: |
| ![0.21](images/close.jpg) | ![0.60](images/wide.jpg) |

<details>
<summary>Другие скриншоты</summary>

![EN · Dark](images/editor.jpg)

![KO · Light](images/ko.jpg)

</details>

## Технологии и навыки

| Задача | Инструменты |
| --- | --- |
| Интерактивное редактирование | HTML, CSS Grid, JavaScript, DOM, Web Storage |
| Расчёт рельефа и изолиний | Marching squares, Float64Array, NumPy, ContourPy |
| Векторный и растровый экспорт | SVG, Canvas 2D, Blob, CSV |
| Локальный рендеринг | Python 3.11+, http.server, Inkscape 1.4, Pillow |
| Тестирование и публикация | unittest, GitHub Pages |

## Запуск редактора

Используй Python 3.11+ в виртуальном окружении. Выполни команды из корня проекта.

```sh
python -m pip install -r studio/requirements.txt
python -m studio.studio
```

[**Открыть редактор ↗**](http://127.0.0.1:8765)

## Экспорт

|  | Riftline |
| --- | --- |
| SVG | Редактируемые линии на прозрачном фоне |
| PNG | Изображение с фоном без потерь · 1600 × 1000 |
| JPEG | Сжатое превью · 1600 × 1000 |
| CSV | Координаты, глубина и радиус каждого удара · `x,y,depth,radius` |

## Повторная генерация из CSV

Для командной строки нужен Inkscape 1.4 в PATH. Обе палитры появятся в `out/`. CSV хранит точки. Чтобы получить те же контуры, сохрани шаг изолиний отдельно.

```sh
python -m studio.render examples/tide.csv --depth 1 --step 0.36
```

[Architecture · EN](architecture.md) · [Tests](../tests/test_studio.py)
