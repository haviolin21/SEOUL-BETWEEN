# SEOUL, BETWEEN

서울의 시간 사이를 걷는 1인칭 웹 체험입니다.

## Chapter 01 · 잠실철교 — 첫차가 지나가면

오전 5시 17분, 한강 위에서 첫차를 기다립니다. 같은 자리에서 2000년과 2026년, 상상 속의 2050년과 2126년을 오갈 수 있습니다. 잠실철교와 서울의 풍경을 바탕으로 재구성한 가상의 산책로입니다. 실제 동선이나 열차 시각, 도시계획과는 다릅니다.

## 실행

빌드 없이 저장소의 `dist` 디렉터리를 정적 웹 서버로 열면 됩니다.

```sh
python3 -m http.server 8080 --directory dist
```

[로컬 미리보기](http://localhost:8080/)에서 시작하세요. 브라우저의 모듈 로딩을 위해 HTTP를 사용합니다. 카메라와 키보드 입력은 브라우저에서 처리됩니다.

## 조작

| 기능 | 조작 |
| --- | --- |
| 걷기 · 달리기 | WASD 또는 방향키 · Shift |
| 둘러보기 · 정면 보기 | 드래그 · C |
| 자동 산책 | Space 또는 화면 버튼 |
| 시간 이동 | T 또는 하단 연도 |
| 가까운 표식 읽기 | E 또는 기록 읽기 |
| 풍경 저장 | P 또는 카메라 버튼 |
| 소리 · 전체 화면 | M · F |
| 안내 · 처음부터 | H · R |

휴대폰에서는 왼쪽 원을 움직이고 나머지 화면을 드래그합니다. 180m를 걸은 뒤 자동 산책을 다시 선택하면 출발점으로 돌아갑니다.

## 구성

- Three.js의 투영 행렬로 다리, 난간, 열차와 러너를 배치합니다. 근거리 표면은 Canvas 2D로 그립니다.
- WebGL 2 셰이더로 하늘과 물결을 표현합니다. WebGL을 사용할 수 없으면 Canvas로 전환합니다.
- Web Audio API로 바람, 발걸음, 전철과 음악을 합성합니다.
- Node.js 22 이상에서 `npm test`로 좌표와 기록 구성을 확인할 수 있습니다.

## 사용한 자료

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) · MIT. 배포 파일과 라이선스는 [vendor](dist/vendor)에 있습니다.
- [Noto CJK](https://github.com/notofonts/noto-cjk) · SIL Open Font License 1.1. 웹용으로 일부 글자를 추출했습니다.
- Poly Haven의 [Qwantani Sunset Pure Sky](https://polyhaven.com/a/qwantani_sunset_puresky), [Asphalt 02](https://polyhaven.com/a/asphalt_02), [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004)를 웹용으로 변환했습니다. CC0.
