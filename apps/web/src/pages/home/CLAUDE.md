# pages/home CLAUDE.md

## 개요

앱을 열면 가장 먼저 보이는 홈 화면이다. 오늘의 키워드로 찍은 친구 사진이 벌집 모양의 프레임 보드 한 장에 모인다. 가운데가 내 칸이고, 친구 사진은 최근에 올린 순서대로 가까운 고리부터 나선으로 놓인다(최대 61칸 = 나 + 친구 60).

내가 오늘 찍기 전에는 친구 사진이 흐린 덮개로 가려진다. 찍으면 내가 공유한 그룹과 겹치는 사진만 덮개가 걷힌다. 프레임 보드는 끌어서 둘러보고 확대와 축소를 한다.

데이터는 서버의 홈 보드(`GET /api/v1/home/board`)와 안 읽은 알림 수에서 온다. 개발 서버에서 주소에 `?mock=before|after|few|empty`를 붙이면 서버를 부르지 않고 `mock/`의 가짜 보드를 그린다. 로그인하지 않고도 모션을 볼 수 있다.

---

## 디렉터리 구조

```
home/
├── HomePage.tsx              # 데이터 고르기. 서버 보드를 읽거나 ?mock=이면 가짜 보드를 넘긴다
├── HomeScreen.tsx            # 화면 조립. 보드, 단어 카드, 그룹 추가 시트, 인트로, 개발 패널
├── HomeFallback.tsx          # 보드를 기다리는 화면과 처음 읽다 실패한 화면
├── home-board-mapper.ts      # 서버 응답을 HomeBoard, TodayMission으로 바꾸기 (순수 함수)
├── HomeTopBar.tsx            # 로고와 알림, 프로필 링크
├── AddRoomSheet.tsx          # 친구 초대 칸을 누르면 뜨는 그룹 추가 바텀시트
├── home-types.ts             # 화면이 아는 데이터 모양 (TodayMission, BoardPhoto, HomeBoard)
├── arrival-message.ts        # "○○님이 방금 '하늘'을 올렸어요" 토스트 문구 (받침에 따라 을/를)
├── shared-groups-message.ts  # "대학 동기방 외 3곳에 올렸어요" 알림 문구
├── photo-detail-path.ts      # 누른 사진의 상세 주소 (순수 함수)
├── use-sent-shot-landing.ts  # 촬영 화면에서 보낸 사진을 보드에 넣고, 보낸 직후 한 번 내려앉게 한다
├── with-sent-shot.ts         # 보낸 사진을 내 칸에 넣고 친구 사진을 연 보드 (순수 함수)
├── board/                    # 프레임 보드. index.ts로 Board, BoardViewport, boardRange만 내보낸다
│   ├── Board.tsx             # 칸 배치와 칸 종류 고르기, 내 칸, 초대 칸, 덮개 물결 지연
│   ├── BoardCards.tsx        # 칸 모양: 빈 칸, 촬영하기, 내 사진, 친구 사진(덮개), 친구 초대
│   ├── BoardGrid.tsx         # 칸 사이 옅은 격자선. 그리는 고리까지만, 바깥 끝은 흐려진다
│   ├── NameChip.tsx          # 칸 왼쪽 아래 이름표
│   ├── BoardViewport.tsx     # 끌기와 확대를 붙이는 화면 틀
│   ├── board-gesture.ts      # 포인터, 휠, 더블클릭 이벤트와 관성, 고무줄, 확대 애니메이션
│   ├── board-physics.ts      # 고리에 맞춘 이동 한계와 가장 작은 배율, 고무줄, 기준점 확대, 관성 감쇠 (순수 함수)
│   ├── board-layout.ts       # 61칸 좌표와 나선 순서, 친구 사진 자리, 초대 칸 규칙, 그리는 고리(boardRange) (순수 함수)
│   ├── add-arrival.ts        # 새 사진을 맨 앞에 넣고 60장을 넘으면 가장 오래된 것을 뺀다
│   └── clover-mask.ts        # 가려진 칸의 클로버 창 CSS 마스크
├── today-word/               # 오늘의 키워드 카드. index.ts로 TodayWord와 TodayWordHandle 타입만 내보낸다
│   ├── TodayWord.tsx         # 펼친 카드와 접힌 칩 두 모양. 카드 아래와 접힌 칩 옆에 전환 버튼
│   ├── BoardModeSwitch.tsx   # 내 그룹/커뮤니티 전환 버튼. 커뮤니티 판이 없어 늘 내 그룹이고, 커뮤니티는 준비 중 토스트
│   ├── use-fold.ts           # 접기와 펼치기 상태, 포커스 이동
│   ├── fold-motion.ts        # 카드가 칩으로 빨려 들어가는 모션과 전환 버튼이 사라지고 튀어나오는 모션 (Web Animations)
│   ├── countdown.ts          # 한국 시간 자정까지 남은 시간 (순수 함수)
│   └── use-countdown.ts      # 1초마다 남은 시간 갱신
├── reaction/                 # 반응 뿅. index.ts로 ReactionLayer만 내보낸다
│   ├── ReactionLayer.tsx     # 프레임 보드 안에 깔리는 층. 떠 있는 뿅을 그리고 누르면 그 사진으로
│   ├── ReactionPop.tsx       # 이모지나 한마디 하나. 튀며 커지고 줄며 사라진다 (Web Animations)
│   ├── use-reaction-loop.ts  # 프레임 보드를 재서 시계에 넘기고, 새 사진이 오면 알린다
│   ├── reaction-loop.ts      # 다음 뿅 시각, 동시 최대, 배율 단계, 새 사진 (React와 DOM을 모르는 시계)
│   ├── reaction-rules.ts     # 배율 단계, 동시 최대, 간격, 종류, 자리 고르기, 한마디 줄임 (순수 함수)
│   └── react-config.ts       # 조정값 REACT_CONFIG (시안 HOM-01p4)
├── intro/                    # 홈 인트로. index.ts로 useIntro와 willPlayIntro를 내보낸다
│   ├── play-intro.ts         # 인트로 타임라인 (data-intro 표시가 붙은 요소를 움직인다)
│   └── use-intro.ts          # 언제 틀지 정한다 (지금은 앱을 연 뒤 첫 진입 한 번)
├── dev/                      # 모션 확인용 개발 패널. 로컬 개발 서버에서만 보인다
├── icons/                    # 홈에서만 쓰는 아이콘 (사람). 클로버는 `shared/icons`로 옮겨졌다(#72)
└── mock/                     # 서버 대신 쓰는 데이터와 사진
```

---

## 레이아웃 구조

```
HomePage                                서버 보드를 기다리면 HomeLoading, 처음부터 실패하면 HomeError
└── HomeScreen <main ref={mainRef}>     relative h-full overflow-hidden
    ├── BoardViewport                       absolute inset-0, 끌기와 확대를 받는다
    │   └── (board div)                     transform: translate() scale()을 직접 쓴다
    │       └── Board                       1414 × 1864 시안 px
    │           ├── BoardGrid
    │           ├── 빈 칸 (FixedSlot)        사진이 없는 자리마다
    │           ├── 친구 초대 칸 (FixedSlot) 늘 그려 두고 보일 때만 나타난다
    │           ├── 친구 사진 (PhotoSlot)    사진 id로 그린다. 자리가 바뀌면 미끄러진다
    │           └── MySlot                  촬영하기 칸 또는 내 사진
    ├── HomeHeader                          absolute top, z-10
    │   ├── HomeTopBar
    │   └── TodayWord
    │       ├── 접힌 줄                       단어 칩 + 작은 BoardModeSwitch (시간 칩 자리)
    │       └── 펼친 묶음                     카드 + 카드 아래 12px의 BoardModeSwitch (오른쪽 끝)
    ├── ShotFlash                           내려앉을 때마다 (landingCount를 key로 다시 마운트)
    ├── AddRoomSheet                        Scrim + 바텀시트 (fixed)
    └── DevPanel                            import.meta.env.DEV일 때만 lazy로 불러온다
```

하단 탭은 `TabLayout`(`shared/ui`)이 붙인다. 화면 폭은 `App.tsx`가 최대 440px로 고정한다. 시안(402px)보다 넓으면 보드를 키우지 않고 주변을 더 보여 준다.

---

## 패턴과 데이터 흐름

### 데이터

```
useHomeBoard(select: toHomeBoard, toTodayMission) ─▶ HomePage ─▶ HomeScreen(board, mission) ─▶ Board
useHasUnreadNotification ──────────────────────────▶ HomeScreen(hasNewNotification) ─▶ HomeTopBar
개발 서버 + ?mock= ─ pickMockBoard ────────────────▶ HomeScreen (서버를 부르지 않는다)
```

- 화면은 `home-types.ts`의 모양만 안다. 서버 응답은 `home-board-mapper.ts`가 훅의 `select`에서 바꾼다. 서버 필드가 바뀌면 매퍼와 `services/home/home-types.ts`만 고친다.
- 보드가 오기 전에는 `HomeScreen`을 그리지 않는다. 인트로가 처음 그릴 때 보드 칸을 찾아 움직이므로, 빈 화면에서 인트로가 돌면 "튼 것"으로 남는다.
- 오늘 미션(`useTodayMission`)도 올 때까지 `HomeScreen`을 그리지 않는다. 인트로를 틀지는 처음 그릴 때 서버의 "키워드 봄" 기록(`seen`)으로 정한다. 미션을 읽지 못하면(오늘 미션이 없을 때 포함) 본 것으로 쳐서 홈은 그리고 인트로만 뺀다. 캐시의 미션 날짜(`missionDate`)가 보드 날짜보다 앞서면(자정 전에 다른 화면으로 갔다가 자정 뒤 돌아온 경우) 그 기록은 어제 것이라 안 본 것으로 친다. 미션 쿼리는 자정에 홈 밖에서는 다시 읽지 않고 `staleTime`도 10분이라, 날짜로 가르지 않으면 새 날 인트로가 빠진다.
- 처음 읽다 실패했을 때만 `HomeError`를 그린다. 다시 읽기가 실패해도 보던 보드는 그대로 둔다. "다시 시도"는 다시 해 볼 만한 실패(`isRetryableError`)일 때만 보인다.
- 알림 수 조회가 실패하면 점을 끈 채로 두고 알리지 않는다.
- 개발 패널이 바꾼 보드는 화면 안에서만 쓰고(`useDevBoard`) 서버에 보내지 않는다.
- 홈 보드 쿼리는 사진 서명 URL을 담아 20분마다 다시 받고, 떠난 뒤 30분까지만 둔다(`services/home/queries.ts`).
- 친구 사진이 열리는지는 사진마다 `isOpen`이 정한다. "내가 찍었으면 전부 열림"이 아니다.
- 홈(서버 보드)에 있는 동안 `useHomeRealtime`(`services/home`)이 실시간 연결을 연다. 친구가 올리면 새 사진만 받아 보드 캐시 맨 앞에 합치고, `ServerHome`이 도착 토스트(`arrivalMessage`)를 띄운다. 친구가 지우면 보드 전체를 다시 읽어 그 칸이 빠지고 나머지 칸이 미끄러져 채운다. 화면이 안 보이면 연결을 닫는다. 칸은 사진 id로 그려서 새 칸만 밀려 들어온다. 연결이 끊긴 동안은 60초마다 새 사진을 확인하고, 다시 연결되면 끊긴 사이의 삭제까지 반영하려고 보드 전체를 다시 읽는다(이때는 도착 토스트가 없다). `?mock=`일 때는 연결하지 않는다.
- 홈(서버 보드)에 있는 동안 `useMidnightRefresh`가 한국 시간 자정에 바로 홈 보드와 오늘 미션을 다시 읽는다. 받은 보드의 날짜가 아직 어제면(기기 시계가 서버보다 빠름) 1초 간격으로 최대 5번 다시 받는다. 켜 둔 채 자정을 넘겨도 새 단어와 빈 내 칸으로 바뀐다. 새 날 보드가 오면 `useDayChangeCount`가 늘어 단어 카드를 펼친 채 다시 그리고 인트로를 한 번 다시 튼다(2026-12-17 결정). 보낸 사진(`today-shot`)은 보낸 날이 보드의 `missionDate`와 같을 때만 내 칸에 그린다(`isSentShotOfDay`). 자정 뒤 돌아온 홈에 어제 사진이 남지 않는다. 홈에 들어올 때 캐시의 보드가 지난 날 것이면 그리지 않고, 한 번 다시 받는 동안 기다림 화면을 보인다(`useWaitsForToday`). 어제 보드를 먼저 그리면 내려앉기와 날짜가 바뀐 인트로가 겹친다.
- 개발 패널의 새 사진 도착은 화면 모양 보드에 `addArrival`로 넣는다. 화면이 칸을 다시 계산하므로 밀리는 모션은 따로 부르지 않는다.

### 프레임 보드의 움직임

- 끄는 동안 React 상태를 바꾸지 않는다. `board-gesture.ts`가 보드 요소의 `transform`에 바로 쓴다.
- 계산은 모두 시안 화면(402px) 기준 좌표로 하고, 그릴 때만 `폭 ÷ 402`를 곱한다. 좁은 폰에서도 시안과 같은 구성이 보인다.
- 손가락으로 6px 넘게 끄는 동안 보드 틀에 `data-dragging`이 붙고 손을 떼면 바로 떨어진다. 하단 탭 바(`shared/ui/tab-layout`)가 `body:has([data-dragging])`로 이 표시를 보고 그동안만 바로 숨는다(`invisible`). 두 손가락으로 확대만 할 때와 휠, 관성에는 숨지 않는다(Figma HOM-01 ⑨ "판을 끌 때만 숨기고 멈추면 바로 보여요"). 끌다가 두 손가락으로 바꾸면 손가락을 다 뗄 때까지 숨은 채로 둔다.
- 빈 칸과 격자선은 마지막 친구 사진이 있는 고리까지만 그린다(`boardRange`, 친구가 없으면 초대 칸이 있는 첫 고리). 이동 한계와 가장 작은 배율도 이 고리에서 나온다. 보드 요소의 크기(1414 × 1864)와 칸 좌표는 고리 수와 상관없이 같다.
- 이동 한계는 육각형이다. 좌우로 갈수록 상하로 갈 수 있는 거리가 줄고, 끄는 중에는 한계 밖으로 최대 24px까지만 따라온다. 가장 작은 배율은 그리는 고리가 단어 카드와 탭 바 사이에 다 들어오는 배율(0.4~1배)이다.
- 새 사진으로 새 고리가 열리면 가장 작은 배율로 줄이고 새 사진 쪽 끝으로 옮긴다. 손가락이 닿아 있으면 보던 자리를 그대로 둔다. 새 칸과 선이 나타나는 모션은 처음 그릴 때와 고리가 줄 때는 틀지 않는다.
- 끌기가 시작되면(6px) 단어 카드를 접는다. `BoardViewport`의 `onDragStart`에서 `TodayWord`의 `ref`로 접는다. 포커스는 카드 안에 있을 때만 칩으로 옮긴다.
- 배율이 0.6배보다 작아지면 보드 틀에 `data-zoomed-out`이 붙는다. 이름 칩은 `group-data-zoomed-out/board:hidden`으로 숨는다.
- 칸 버튼의 클릭은 브라우저 기본 클릭을 쓴다. 끌기 뒤나 움직이던 보드를 멈추는 탭에서는 `board-gesture.ts`가 클릭을 막는다.
- 촬영하기 칸처럼 끌면 안 되는 요소에는 `data-no-drag`를 붙인다.
- 홈을 떠날 때 보던 자리와 배율을 모듈에 남기고, 다시 들어오면 그 자리에서 시작한다(`canRestoreView`). 사진 상세에서 돌아와도 보던 곳 그대로다. 사진을 보내고 돌아온 홈만 내 칸이 내려앉는 처음 자리에서 시작한다. 앱을 새로 열면 처음 자리다.

### 사진 상세로 들어가기

- 열린 카드, 가려진 카드, 내 카드, 뿅 모두 `/groups/{그룹}/photos/{missionDate}/{photoId}`로 들어간다(`photoDetailPath`). 가려진 사진은 상세의 잠긴 화면이 맞는다.
- 친구 카드는 서버가 고른 대표 그룹(`roomId`, 내가 오늘 올린 그룹 먼저), 내 카드는 오늘 올린 그룹 중 첫 그룹, 뿅은 그 반응이 달린 그룹이다.
- 상세는 `useTransitionNavigate`의 `rise`로 연다. 24px 아래, 0.98배에서 떠오른다(디자이너 프로토타입).
- 가짜 보드(`?mock=`)에는 그룹과 날짜가 없어 들어가지 않고 "아직 준비 중이에요" 토스트를 띄운다.

### 칸 그리기

- 친구 사진은 칸 번호가 아니라 사진 id로 그린다(`PhotoSlot`). 그래야 새 사진이 와서 칸이 밀릴 때 같은 카드가 새 자리로 미끄러진다.
- 덮개가 걷히는 지연은 내 칸에서의 거리로 정한다(`revealDelay`). `isOpen`이 바뀐 카드만 걷힌다.

### 모션

- 한 요소의 모션은 Tailwind 클래스와 `styles/tokens/effects.css`의 `--animate-*` 토큰으로 만든다.
- 여러 요소가 한 타임라인으로 움직이는 인트로와 단어 카드 접기는 Web Animations API로 만든다. 움직일 요소에 `data-intro` 표시를 붙인다.
- 인트로에서 단어 카드는 3:4(폭의 4/3 높이)까지 펼쳐졌다가 제자리로 돌아온다(디자이너 프로토타입 12/10).
- 카드 아래 전환 버튼(`data-intro="mode-switch"`)은 인트로 동안 숨어 있다가 카드가 제자리로 돌아온 뒤 튀어나온다. 카드가 3:4로 커지는 동안 보이면 카드에 밀려 내려간다.
- 인트로는 늘 펼친 카드의 3:4 장면부터 보여야 한다. 그래서 인트로를 트는 진입(`willPlayIntro`)이면 친구가 없어도 단어 카드를 펼친 채 시작하고, 인트로가 끝나도 펼친 채 둔다. 인트로를 틀지 않는 진입은 친구가 없으면 칩으로 접힌 채 시작한다.
- 단어 카드의 접기 버튼은 꺾쇠만 있고 글자가 없다. 이름은 `aria-label="접기"`로 준다.
- 반복 모션과 이동 모션은 `motion-safe:`와 `motion-reduce:`로 움직임 줄이기 설정을 따른다.

### 찍은 직후 연출

- 화면이 하얗게 번쩍이는 `ShotFlash`와 내 사진이 내려앉는 모션은 `landingCount`(개발 패널의 `shotCount` + 촬영 화면에서 보낸 직후 1)가 늘 때만 튼다. 둘 다 `landingCount`를 `key`로 다시 마운트해서 찍을 때마다 한 번씩 돈다.
- "처음엔 내 사진이 없었는지"로 판단하지 않는다. 촬영 화면에서 돌아오면 홈이 새로 마운트되어 그 조건으로는 한 번도 돌지 않고, 개발 패널에서 결과 상태만 바꿀 때도 연출이 돌아 깜빡인다.
- 개발 패널에서는 촬영하기 버튼만 `onShot`을 부른다. "오늘 N명", "전체", "처음부터"는 상태만 바꾼다.
- 촬영 화면에서 보내면 사진은 서버에 등록되고 홈 보드를 다시 읽는다. 보낸 직후의 연출을 위해 `today-shot` 스토어(`shared/stores`)에도 보낸 사진이 남는다. `useSentShotLanding`이 그 사진을 내 칸에 넣고(`withSentShot`), 보낸 뒤 처음 그려진 홈에서만 `landingCount`를 1 올려 내려앉는 모션과 `ShotFlash`를 한 번 튼다. 이때 친구 사진은 첫 프레임에 모두 닫아 두었다가 다음 프레임에 서버의 `isOpen`으로 돌려, 서버가 연 사진만 덮개가 걷힌다.
- 모션을 튼 뒤에는 스토어의 `markLanded`로 남긴다. 다시 홈에 들어와도 반복되지 않는다.
- 보내고 돌아온 홈에서는 인트로를 틀지 않는다(`useIntro`의 `isSkipped`). 디자이너 프로토타입처럼 촬영 화면이 걷히면 떠 있던 홈 위에서 바로 번쩍이고 내 사진이 내려앉는다. 인트로는 그날 키워드를 아직 안 본 진입(서버 `seen`이 `false`)과, 켜 둔 채 자정이 지나 단어가 바뀔 때만 돈다. 끝까지 틀었거나 보내고 돌아와 건너뛰면 `PATCH /missions/today/seen`으로 봤다고 남긴다(`useMarkTodayMissionSeen`). 그래서 같은 날 앱을 다시 열거나 다른 기기에서 들어와도 다시 돌지 않는다. `?mock=`은 서버 기록이 없어 앱을 연 뒤 첫 진입에 한 번 돈다.
- 보낸 뒤에도 친구 사진을 화면에서 열어 주지 않는다. 열림은 서버의 `isOpen`만 따르고, 보낸 뒤 다시 읽은 홈 보드가 내가 공유한 그룹의 사진을 연다. 화면에서 열면 고르지 않은 그룹의 사진까지 드러난다.

### 반응 뿅

- 친구 사진에 달린 이모지와 한마디(서버 `previews` → `BoardPhoto.reactions`)를 판 위로 하나씩 띄운다. 규칙과 숫자는 `reaction/react-config.ts`의 `REACT_CONFIG`에 모았다(Figma HOM-01p4).
- 층은 `Board` 안에 프레임 보드와 같은 크기로 깔려 끌고 확대하면 카드와 함께 움직인다. 끄는 동안 React 상태를 바꾸지 않으려고, 차례마다 층의 화면 위 자리(`getBoundingClientRect`)로 배율과 보이는 카드를 잰다. 탭 바와 펼친 단어 카드는 `data-intro` 표시로(탭 바는 끄는 동안 숨어도 그 자리를 빼고 잰다. 숨은 사이에 뜬 뿅이 돌아온 탭 바에 가려지지 않게 하려는 것이다), 판을 덮는 것(위쪽 칩, 단어 카드, 접힌 칩)은 `data-board-cover` 표시로 찾는다.
- 보이는 카드의 25%(최소 1)까지 동시에 뜨고, 0.6배 미만은 없음, 0.85배 미만은 이모지만이다. 배율이 바뀐 것은 늦어도 0.5초 안에 알아채 안 되는 것을 지운다.
- 자리는 프로토타입처럼 영역 안을 1px 간격으로 모두 보고, 일부라도 보이며(보이는 넓이 − 덮인 넓이 > 0) 어느 카드의 이름 칩도 가리지 않는 자리 중에서 고른다. 한마디 차례면 모든 카드에서 한마디를 먼저 찾는다.
- 새 친구 사진이 맨 앞에 오면 떠 있던 것을 지우고 0.55초 뒤 그 카드에 먼저 띄운다. 내 사진을 막 올리고 들어온 홈은 2.8초 뒤 시작한다.
- 뿅을 누르면 그 카드를 누른 것과 같고, 그룹만 그 반응이 달린 그룹으로 들어간다.
- 촬영 후에는 내 카드에도 띄운다(서버 `myPhoto.previews`, 2026-12-12 백엔드 반영). 내 칸을 보낸 사진으로 바꿔 그릴 때도(`withSentShot`) 서버가 준 내 반응은 남긴다. 반응 층에 넘길 때 내 카드는 맨 뒤에 둔다. 맨 앞 카드로 새 친구 사진을 알아보기 때문이다.
- 잠깐 떴다 사라지는 장식이라 스크린 리더와 Tab에서는 뺀다(`aria-hidden`, `tabIndex={-1}`). 같은 사진은 카드 버튼으로 연다.
- `?mock=`의 가짜 보드에는 네 장에 세 장꼴로 가짜 반응이 있다.

### 순수 함수와 테스트

배치(`board-layout`), 물리(`board-physics`), 새 사진(`add-arrival`), 반응 뿅 규칙(`reaction-rules`)과 시계(`reaction-loop`), 보낸 사진 넣기(`with-sent-shot`), 서버 응답 바꾸기(`home-board-mapper`), 문구, 남은 시간은 순수 함수로 떼어 옆에 테스트를 둔다. 기다림, 실패, 성공, `?mock=` 갈래는 `HomePage.test.tsx`가 훅을 바꿔 끼워 확인한다. 끌기와 탭 구분은 `BoardViewport.test.tsx`가 화면 동작으로 확인한다.

---

## 금지 사항

> 코드 작성 규칙 전체는 루트 [CLAUDE.md](../../../../../CLAUDE.md)와 `.claude/rules/`에 있다. 아래는 홈에서 특히 지킬 것이다.

- 끄는 동안 `useState`로 보드 위치를 바꾸지 않는다. 매 프레임 61칸을 다시 그린다.
- 친구 사진을 칸 번호(`index`)로 `key`를 주지 않는다. 밀리는 모션이 깨진다.
- 칸 순서(`buildBoardSlots`)를 바꾸지 않는다. 고리 안의 순서와 둘째 고리가 오른쪽에서 시작하는 것은 시안 HOM-01p8을 따른 것이고, 새 사진이 밀리는 방향이 여기서 정해진다.
- 시안 좌표(150×200 칸, 402px 화면)를 폰 폭에 맞춰 다시 계산하지 않는다. 폭 비율은 그릴 때 한 번만 곱한다.
- 가려진 칸의 흐림을 `backdrop-filter`로 만들지 않는다. 덮개의 투명도가 전환되는 동안 브라우저가 흐림을 그리지 않아, 찍는 순간 사진이 선명해진다. 흐린 사진 복사본에 `filter`를 건다.
- Web Animations에 넘길 곡선을 CSS 토큰에서 읽지 않는다. Tailwind는 클래스로 쓰지 않은 `--ease-*` 토큰을 내보내지 않아 빈 값이 되고, 애니메이션이 에러를 던져 홈이 그려지지 않는다.
- 아직 없는 화면(사진 상세, 그룹 만들기)으로 이동하지 않는다. 앱 WebView에서 빠져나올 길이 없다. 화면이 생기기 전에는 토스트로 대신한다.
- `margin` 클래스, hex 색, 정수 px의 임의 값을 쓰지 않는다. `gap`, `padding`, 색 토큰, 스케일 단계를 쓴다.
- `dev/` 폴더(개발용 확인 패널)를 정적으로 import하지 않는다. `import.meta.env.DEV` 조건 안에서 `lazy`로 불러와야 운영 번들에서 빠진다.
