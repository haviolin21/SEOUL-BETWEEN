# SEOUL, BETWEEN 변경 이력

[개발 원칙과 점검표](AGENTS.md) · [실행 방법](README.md#실행) · [기록 방법](#버전-기록-방법) · [이전 작업 22건](#버전-번호를-붙이기-전의-기록)

맨 위의 번호가 가장 최근에 기록한 작품 버전이다. 번호를 누르면 해당 코드 전체가 열린다. 날짜는 한국 시간이며, 공개 여부는 각 항목에 따로 기록한다.

## [v1.0.0](https://github.com/haviolin21/SEOUL-BETWEEN/tree/5eaf41fa4b165d48668cac5a4b6daecfc9b1656d) · 2026-12-14

**첫차가 지나가면** · 네 장소의 건물과 차량 재질을 다듬고 첫차 이미지를 공유 카드로 적용한 공개본. 이번에 버전 기록을 시작하며 정한 기준이다.

- **이유** — 장면마다 다른 충격을 주면서도 전환 뒤에 혼자 걸어갈 수 있는 서울을 남기기 위해서다.
- **체험** — 네 장소와 네 시대, 기록 48편. 장소에 바로 들어가거나 92초 동안 감상한다. 직접 걷기, 달리기, 머무르기, 자유 산책을 지원한다.
- **코드** — [`5eaf41fa`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/5eaf41fa4b165d48668cac5a4b6daecfc9b1656d) · `dist` 트리 `f4afcceff60b3d84e03acdcfc4f4305c5b9798dd`. 문서와 관리 도구를 추가해도 이 체험 파일 묶음은 그대로다.
- **확인** — 기준 커밋에서 Node.js 24로 기존 자동 테스트 68개 통과. Pages 배포 당시 네 장소 선택과 1200×630 [공유 이미지](https://seoul-between.pages.dev/assets/first-train.jpg) 로딩, Workers 첫 화면을 확인했다.
- **공개** — [Pages](https://seoul-between.pages.dev/)와 [Workers](https://seoul-between.yuntaek-ha.workers.dev/) 유지. Pages 연결은 Cloudflare 설정 변경으로, 같은 코드에 공유 주소만 달리 적용했다.
- **미확인** — 이번 기록 정리에서 실물 휴대폰의 장시간 성능과 메신저별 공유 미리보기 캐시는 재검증하지 않았다.

## 버전 번호를 붙이기 전의 기록

2026년 12월 13~14일의 커밋 22개를 여섯 단계로 묶었다. 아래 시간은 각 작업이 Git에 기록된 시각이다. 당시에는 별도 버전 번호를 쓰지 않았다.

**걷는 거리는 줄이고, 풍경을 보는 시간은 늘렸다.** 초기에는 마지막 기록을 보려면 167m를 걸어야 했다. 이후 32m 안에 기록을 배치하고 장소 선택을 열었다. 반면 첫 화면이 너무 빨리 바뀌어 풍경을 충분히 볼 수 없었으므로 네 장면 감상은 40초 → 52초 → 72초 → 92초로 늘렸다. 지금은 감상 속도와 산책 중 자동 전환을 따로 고를 수 있고 32m를 지나서도 계속 걸을 수 있다.

### 1. 잠실의 첫 산책에서 네 장소로

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/13 23:50 | 잠실철교에서 혼자 걷는 작품의 출발점을 문서로 정리했다. 아직 실행 파일은 없다. | [`4fa850c6`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/4fa850c6b0f1af288dbe998e07e82218071ca030) |
| 12/14 00:07 | 잠실철교에서 네 시대를 오가는 1인칭 걷기와 달리기를 구현했다. | [`a0c9e93d`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/a0c9e93dce5af1222b71cab8c33a16adbfa2521f) |
| 12/14 00:27 | 동서울터미널, 어린이대공원, 을지로를 연결하고 48편의 기억을 구성했다. | [`805ee4f8`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/805ee4f88f45b6ed218924ea6987870d14e3d99b) |
| 12/14 00:54 | 사람이 없는 네 장소에 실시간 그림자, 물에 잠긴 거리와 빈 첫차를 더했다. | [`5e10314e`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/5e10314edeb128ce9b130e8558aea129f002962e) |

### 2. 짧은 동선과 장면별 전환

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/14 01:20 | 직접 장소 선택과 당시 40초 감상을 도입했다. 기록 구간을 32m로 줄이고 네 가지 전환을 구분했다. | [`26b93a56`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/26b93a564a9d15ed98fbc152cadaae7394b910d7) |
| 12/14 01:59 | 감상을 52초로 늘리고 첫 전환 전 7초를 확보했다. 네 장소의 재질, 대기광, 반사를 보강했다. | [`403e206f`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/403e206f7e1990cbb52440c00470f4066ef118ee) |
| 12/14 02:06 | Canvas 화면의 버스 창, 상승하는 물과 철교 시야를 맞췄다. | [`1184058c`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/1184058c1cde538219962fc4972e4dbc1132f239) |

### 3. 기다릴 수 있는 속도와 자유 산책

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/14 08:11 | 감상 기본값을 72초로 늘렸다. 산책의 자동 전환 시점을 따로 정하고 현재 장면에 머물 수 있게 했다. | [`12398a05`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/12398a05d9067741d8b2c2127906a8d779b3d448) |
| 12/14 08:27 | 공간음과 사물의 움직임으로 전환을 예고했다. 지나온 표식의 연도를 유지하고 조작부를 숨겼다. | [`d110b488`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/d110b488f02f7a8015d6c0b27aa123d40f0eb532) |
| 12/14 09:11 | 기본 92초 감상으로 네 장면의 전환과 도착 후 풍경을 더 오래 보여 주게 했다. | [`fa2622ae`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/fa2622ae4eaee1c8895aed592c6e9b4487c4811e) |
| 12/14 09:18 | 떠오르는 버스를 따라가는 시선과 접히는 길의 연결을 다듬고 소프트웨어 렌더링 부담을 줄였다. | [`fe927766`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/fe927766e5f450d590274eed04d93f052bc32a9d) |
| 12/14 09:37 | 시대가 달라져도 걷기를 이어 가게 했다. 32m 이후 풍경을 재사용하고 표식 기록을 유지했다. | [`ffb5d1d7`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/ffb5d1d78df58cf00ca9265a767a0275b4e5580e) |

### 4. 시간 이동 뒤에 한 번 더 생기는 일

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/14 10:11 | 전환 뒤 장소별 후속 사건, 길의 질감, 공간감 있는 발소리와 간결한 산책 조작을 추가했다. | [`d38dd707`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/d38dd707a9375174b406b92d06aa0b470d89ebde) |
| 12/14 10:18 | 공원 놀이기구가 겹쳐 보이지 않게 조정하고 조명, 반사, 소등 시점을 맞췄다. | [`52a60850`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/52a60850e2979e47dd32c776a173cb18190d5abb) |

### 5. 잠실철교의 첫차와 한강

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/14 11:10 | 첫차가 한강 위에 멎고 강물이 솟으며 2126년이 발밑까지 밀려오는 연출을 만들었다. | [`41f4b185`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/41f4b185a1f53a3698f49609fefb74ae1074e346) |
| 12/14 11:17 | 바람에 흩날리는 물보라를 겹쳐 표현하고 절정에서도 타워를 화면에 남겼다. | [`c6b388ce`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/c6b388ce1d66a99127c9a94e31b0eccdd49b9a2f) |
| 12/14 11:37 | 물결 전후로 열차와 도시의 위치를 잇고 움직이는 강변의 반사와 보행 시선 복귀를 다듬었다. | [`fc63a7f8`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/fc63a7f85c031d01aa5e6118c2811cc3c1d36255) |
| 12/14 11:58 | 흐르는 구름층, 행성의 폭풍 띠와 기울어진 고리 그림자를 적용했다. | [`71ccd5ce`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/71ccd5ce7351db40acd2a2c6d91ddd887bab7175) |

### 6. 밤 장면 세 곳과 공유 이미지

| 일시 · KST | 변경 | 커밋 |
| --- | --- | --- |
| 12/14 12:22 | 물속 승차장, 불꽃이 번지는 공원, 접히는 인쇄 골목에서도 계속 걸을 수 있게 했다. | [`55414150`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/554141502cdea92aaa25b485dd41d71bdac7cfd5) |
| 12/14 12:28 | 머리 위를 지나가는 버스의 하부를 완성하고 노출된 인쇄소 안쪽에 조명을 넣었다. | [`937cbcee`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/937cbcee401782f95368db4eea474edd5dd2fa5b) |
| 12/14 12:35 | 을지로 곡면 안쪽 지붕의 빈틈을 닫고 먼 조명의 표현을 다듬었다. | [`d0d434e7`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/d0d434e7f56cb44961b7785e2c38d72af4d5026b) |
| 12/14 13:16 | 상점 외벽과 전동차·버스의 재질을 보강하고 ‘첫차가 지나가면’ 공유 카드를 연결했다. | [`5eaf41fa`](https://github.com/haviolin21/SEOUL-BETWEEN/commit/5eaf41fa4b165d48668cac5a4b6daecfc9b1656d) |

작업본 19개에서 미리보기 전용 설정을 제외하고 공개용 파일을 대조했다. 18개는 당시 Git의 `dist` 트리와 일치했다. 마지막 재질 보정 전 중간본은 5개 파일이 달라 독립 버전으로 집계하지 않았다. 복원에는 위 커밋을 사용한다.

## 버전 기록 방법

작품 번호는 이 문서 한 곳에서 관리한다. 번호가 붙은 제목은 당시의 소스 커밋을 가리킨다. Git 태그 생성, GitHub Release 등록, 실제 배포는 별개의 작업이다.

| 변경 범위 | 선택 | v1.0.0에서의 예 |
| --- | --- | --- |
| 오류, 재질, 시선, 타이밍 보정 | `patch` | v1.0.1 · 버스 하부 반사 보정 |
| 기존 체험과 함께 쓸 수 있는 새 기능 | `minor` | v1.1.0 · 감상 순서 직접 편집 기능을 추가한다면 |
| 기존 링크나 이용 흐름의 호환성이 깨지는 개편 | `major` | v2.0.0 · 기존 장면 주소 체계를 호환 없이 변경한다면 |
| 문서, 테스트, 도메인 연결만 변경 | 유지 | 필요한 경우 기존 항목의 확인 또는 공개 기록만 갱신 |

### 다음 작업에서

1. 저장소 루트에서 `npm run versions`로 최근 기준과 이후의 `dist/` 변경을 확인한다. 작업 중에는 비교할 장면, 바꾼 이유와 미확인 사항을 메모한다.
2. 체험 코드를 커밋한 뒤 `npm run versions -- patch`로 다음 항목을 미리 본다. 범위에 따라 `minor`나 `major`를 쓴다. 여러 커밋을 한 항목으로 묶어도 된다.
3. `npm run versions -- patch --write`로 새 항목을 맨 위에 넣는다. 초안의 `[작성 중]` 표시를 지우고 제목과 이유, 변화, 확인 결과, 두 주소의 공개 상태, 남은 일을 실제 내용으로 채우고 이 문서를 커밋한다. 명령은 커밋, 태그, 배포를 실행하지 않는다.
4. 로컬 Git이 없다면 GitHub에서 가장 최근에 `dist/`를 바꾼 커밋을 확인한다. 위 항목의 형식을 복사해 번호와 전체 커밋 링크, 한국 날짜를 바꾸고 같은 내용을 기록한다. 관리 문서만 바꾼 커밋을 작품 기준으로 삼지 않는다.

### 이전 버전을 보고 싶을 때

커밋 링크에서는 그때 바뀐 줄을 확인할 수 있다. 전체 체험은 아래처럼 별도 폴더에서 실행한다. 예시는 잠실의 하늘을 다듬은 직후다. 다른 단계는 위 표의 커밋 값으로 바꾼다.

```sh
git worktree add --detach ../seoul-between-check 71ccd5ce
python3 -m http.server 8081 --directory ../seoul-between-check/dist
```

[이전 체험 열기](http://localhost:8081/#jamsil) · [현재 체험과 비교](http://localhost:8080/#jamsil)

초기 기획 커밋에는 실행할 파일이 없다. 현재 버전은 [실행 안내](README.md#실행)를 따라 별도 터미널에서 연다. 화면 비율과 감상 속도, 시작 장소를 맞춰 비교한다. 공개본을 복구하려면 대상 버전을 먼저 확인한 뒤 해당 변경을 되돌리는 새 커밋을 만들고 두 주소의 상태를 각각 확인한다.
