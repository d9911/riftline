<div align="center">

<img src="../web/icon.svg" width="92" height="92" alt="">

# Riftline

**한 번의 터치로 빛나는 등고선을 그려 보세요.**

점을 찍으면 지면이 움푹 들어갑니다. 가까이에 점을 하나 더 찍으면 두 원이 휘어지며 그 사이에 능선이 생깁니다.

[English](../README.md) · [한국어](README.ko.md) · [Русский](README.ru.md)

[**브라우저에서 편집기 열기 ↗**](https://den9911.github.io/riftline/)

![JavaScript](https://img.shields.io/badge/JavaScript-175381?style=flat-square&logo=javascript&logoColor=white) ![Python](https://img.shields.io/badge/Python-214272?style=flat-square&logo=python&logoColor=white) ![SVG](https://img.shields.io/badge/SVG-087f83?style=flat-square&logo=svg&logoColor=white) ![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-172b49?style=flat-square&logo=github&logoColor=white)

</div>

[![브라우저 편집기](images/ko.jpg)](https://den9911.github.io/riftline/)

지우기를 누르고 중앙에 점 두 개를 가까이 찍으세요. 깊이를 높이면 마지막 지점이 더 깊어지고 반경을 키우면 더 넓어집니다. 등고선 간격을 줄이면 지도 전체에 더 많은 선이 나타납니다. 실행 취소로 이전 상태로 돌아갈 수 있습니다. 점은 최대 64개까지 추가할 수 있습니다.

## Tide 갤러리

**Tide** · 충격점 35개 · 등고선 91개 · 두 가지 색상  
[밤 SVG](../examples/night.svg) · [낮 SVG](../examples/day.svg) · [CSV](../examples/tide.csv)

같은 35개 지점에서 간격을 줄이면 작은 물결까지 보입니다.

| Δ 0.21 | Δ 0.60 |
| :---: | :---: |
| ![0.21](images/close.jpg) | ![0.60](images/wide.jpg) |

<details>
<summary>추가 화면</summary>

![EN · Dark](images/editor.jpg)

![RU · Dark](images/ru.jpg)

</details>

## 기술과 구현

| 기능 | 도구 |
| --- | --- |
| 대화형 편집 | HTML, CSS Grid, JavaScript, DOM, Web Storage |
| 지형 계산 및 등고선 추출 | Marching squares, Float64Array, NumPy, ContourPy |
| 벡터 및 래스터 내보내기 | SVG, Canvas 2D, Blob, CSV |
| 로컬 렌더링 | Python 3.11+, http.server, Inkscape 1.4, Pillow |
| 테스트 및 배포 | unittest, GitHub Pages |

## 로컬 편집기 실행

Python 3.11 이상과 가상 환경을 사용하세요. 프로젝트 루트에서 다음 명령을 실행하세요.

```sh
python -m pip install -r studio/requirements.txt
python -m studio.studio
```

[**편집기 열기 ↗**](http://127.0.0.1:8765)

## 내보내기

|  | Riftline |
| --- | --- |
| SVG | 투명 배경의 편집 가능한 선 |
| PNG | 배경을 포함한 무손실 이미지 · 1600 × 1000 |
| JPEG | 압축 미리보기 · 1600 × 1000 |
| CSV | 각 점의 좌표, 깊이, 반경 · `x,y,depth,radius` |

## CSV로 다시 그리기

명령줄에서 렌더링하려면 Inkscape 1.4를 PATH에 추가하세요. 두 가지 색상의 결과가 `out/`에 저장됩니다. CSV에는 점 정보만 저장되므로 같은 등고선을 다시 그리려면 간격을 따로 기록하세요.

```sh
python -m studio.render examples/tide.csv --depth 1 --step 0.36
```

[Architecture · EN](architecture.md) · [Tests](../tests/test_studio.py)
