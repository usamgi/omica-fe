# pages/camera CLAUDE.md

## 개요

오늘의 단어를 사진 한 장으로 찍는 촬영 화면이다. 헤더에 "{단어}을/를 찍어보세요"가 있고(단어를 읽는 중이거나 없으면 제목 자리를 비운다), 3:4 뷰파인더에 카메라 영상이 나온다. 아래에 촬영 버튼과 전면과 후면 전환 버튼이 있다. 찍으면 카메라가 꺼지고 같은 틀에 찍은 사진이 나오며, 사진 아래쪽에 한마디를 단다. 한마디를 마치면 공유 단계에서 보낼 그룹을 골라 보내고, 보내면 홈으로 돌아가 내 칸에 사진이 내려앉는다.

홈의 촬영하기 칸과 탭 바의 카메라 탭에서 `/camera`로 들어온다. 탭 바 없이 화면 전체를 쓴다.

카메라, 프리뷰, 공유 세 단계가 모두 `/camera` 한 주소 안에서 바뀐다. 이미 올린 오늘 사진을 다른 그룹에도 올리는 화면만 `/camera/add-groups`로 따로 있다. 홈에서 내 사진을 눌러 '그룹 추가'를 고르면 들어온다.

오늘의 단어(`services/missions`)와 내 그룹(`services/rooms`)은 서버에서 읽고, 사진은 `services/photos`로 서버에 보낸다.

---

## 디렉터리 구조

```
camera/
├── CameraPage.tsx            # 화면 조립. 단계에 따라 카메라, 프리뷰, 공유를 고르고 보내면 홈으로 간다
├── CameraHeader.tsx          # 뒤로 가기와 두 색 제목 (공통 TopBar는 제목이 문자열뿐이라 따로 둔다)
├── use-shot.ts               # 찍은 사진과 미리보기 URL. 바꾸거나 화면을 떠날 때 해제한다
├── use-midnight-mission-refresh.ts # 켜 둔 채 한국 시간 자정이 지나면 오늘 미션을 다시 읽는다
├── use-shot-flow.ts          # 사진과 찍을 때의 미션, 한마디, 찍은 뒤의 단계(preview/share)와 다시 찍기
├── camera-title.ts           # 받침에 따라 "을/를 찍어보세요"를 고른다 (순수 함수)
├── viewfinder.ts             # 카메라와 프리뷰가 함께 쓰는 3:4 틀 클래스
├── camera-view/              # 카메라 켜기와 찍기. index.ts로 CameraView만 내보낸다
│   ├── CameraView.tsx        # 뷰파인더, 촬영 버튼, 전환 버튼, 짧은 화면 여백
│   ├── CameraNotice.tsx      # 권한 거부와 실패 안내, 다시 시도
│   ├── use-app-camera.ts     # 앱의 네이티브 카메라 켜고 끄기, 찍기 요청
│   ├── app-camera.ts         # 앱과 주고받는 메시지, 네이티브 카메라가 있는 앱인지
│   ├── use-page-zoom-lock.ts # 앱에서 촬영하는 동안 페이지 확대 막기
│   ├── use-camera.ts         # 스트림 열고 닫기, 방향과 다시 시도마다 상태 다시 세기
│   └── capture-photo.ts      # 가운데 3:4로 잘라 JPEG 만들기 (자르기 계산은 순수 함수)
├── photo-preview/            # 찍은 사진과 한마디. index.ts로 PhotoPreview만 내보낸다
│   ├── PhotoPreview.tsx      # 사진 틀, 키보드가 올라오면 사진 올리기, 헤더 뒤 어둡게 깔기
│   ├── CaptionInput.tsx      # 한 줄 한마디 입력과 체크 버튼. 21자, 완료 키
│   ├── use-caption-keyboard.ts # 한마디를 쓰는 동안 페이지가 밀리지 않게 막고 키보드 높이 읽기
│   └── photo-offset.ts       # 사진을 키보드 위 32로 올릴 거리 (순수 함수)
├── add-groups/               # 이미 올린 사진을 다른 그룹에도 올리는 화면. index.ts로 AddGroupsPage만 내보낸다
│   ├── AddGroupsPage.tsx     # share-step의 틀과 그룹 목록을 다시 쓴다. 이미 보낸 그룹은 막는다
│   └── add-groups-mapper.ts  # 홈 보드에서 내 사진 꺼내기 (순수 함수)
├── share-step/               # 그룹을 골라 보내는 공유 단계. add-groups가 함께 쓰는 조각도 index.ts로 내보낸다
│   ├── ShareStep.tsx         # 찍은 사진과 그룹 선택, 보내기
│   ├── ShareFrame.tsx        # 헤더, 스크롤 영역, 아래 고정 전송 버튼. add-groups와 함께 쓴다
│   ├── ShotSummary.tsx       # 보낼 사진 썸네일과 한마디 칩, 다시 찍기 칩
│   ├── GroupPicker.tsx       # 제목줄과 전체 선택, 즐겨찾기와 다른 그룹 묶음
│   ├── GroupCard.tsx         # 그룹 한 줄. 줄 전체가 선택 버튼이고, 이미 보낸 그룹은 막는다
│   ├── share-group-mapper.ts # 그룹 목록 응답을 두 묶음으로 (순수 함수)
│   ├── use-group-selection.ts # 고른 그룹, 하나 바꾸기, 전체 바꾸기
│   ├── use-sending.ts        # 썸네일과 크기 확인 뒤 한 번만 보내기. 올리는 동안 화면이 사라지면 전송을 끊는다
│   ├── make-thumbnail.ts     # 긴 변 400px JPEG 썸네일, 서버 크기 상한 확인 (크기 계산은 순수 함수)
│   └── group-order.ts        # 즐겨찾기와 다른 그룹 나누기, 보낼 수 있는 그룹 (순수 함수)
└── icons/                    # 촬영에서만 쓰는 아이콘 (촬영 버튼, 전환, 다시 찍기, 체크, 별)
```

---

## 레이아웃 구조

```
CameraPage <main>                       relative flex-col h-full bg-grey-900, 위 안전 영역
├── CameraHeader                        높이 56, z-2. 프리뷰에서는 제목 전체가 같은 굵기(Medium)의 흰색. 공유 단계에서는 없다
└── CameraView (fragment)               찍기 전. 찍은 뒤에는 PhotoPreview로 바뀐다
    ├── 여백 36 (최소 16)               짧은 화면에서 먼저 줄어든다
    ├── Viewfinder                      좌우 16 여백 폭의 3:4. 모자라면 그때만 줄어든다
    │   ├── <video>                     object-cover, 전면이면 좌우 뒤집기
    │   └── CameraNotice                거부나 실패일 때만
    ├── 남는 높이                       flex-1. 긴 화면의 높이 차이를 흡수한다
    └── Controller
        ├── 여백 32 (최소 12)
        ├── 빈자리 52, 촬영 88, 전환 52 버튼 사이 60. 좁은 화면에서는 간격만 줄인다
        └── 여백 72 (최소 16 또는 아래 안전 영역)

PhotoPreview (display: contents)        찍은 뒤
├── 여백 36 (최소 16)                   카메라와 같은 자리에 사진이 오도록 같은 여백
├── 사진 틀                             VIEWFINDER. 키보드가 올라오면 style.translate로 올린다
│   ├── <img>                           이미 3:4로 잘린 사진
│   └── CaptionInput                    사진 아래변에서 16 위, 가운데. 높이 52
├── 남는 높이                           flex-1
└── 위쪽 어둡게 깔기                    absolute top, z-1, 높이 235. 사진이 올라갔을 때만 보인다

CameraPage <main> (공유 단계)          relative flex-col h-full bg-grey-50, 위 안전 영역
└── ShareStep (fragment)
    ├── TopBar (공통, light)            "전송하기". 뒤로 가면 프리뷰로
    ├── 스크롤 영역                     flex-1 overflow-y-auto, 스크롤바 숨김, 위 24, 사이 24, 아래 160
    │   ├── ShotSummary                 245 × 319 썸네일, 한마디 칩(공통 CaptionChip), 다시 찍기 칩
    │   └── GroupPicker                 좌우 16. 제목줄, 즐겨찾기, 다른 그룹
    └── 아래 고정 버튼                  absolute bottom 감싸개 안에 공통 BottomCta. 그라데이션과 아래 여백은 BottomCta가 그린다. 감싸개는 버튼만 터치를 받고 나머지는 아래 카드로 통과시킨다
```

`App.tsx`가 모든 화면을 최대 440px 폭으로 고정한다. 시안은 402px 기준이다.

---

## 패턴과 데이터 흐름

### 카메라 켜고 끄기

```
CameraView ─ facing, attempt ─▶ useCamera ─ getUserMedia ─▶ <video>.srcObject
                                    └─ status: starting → ready | denied | unavailable
```

- 권한은 OS 기본 팝업으로 묻는다. 사전 안내 화면은 없다. 거부하면 뷰파인더 안에 안내와 "다시 시도"를 띄운다.
- 방향(`facing`)이나 다시 시도 횟수(`attempt`)가 바뀌면 effect가 이전 트랙을 멈추고 새로 연다. 새 카메라의 영상 크기가 0.4초 동안 바뀌지 않을 때까지 `status`는 `starting`이다. 아이폰 사파리는 영상을 가로로 놓았다가 세로로 고쳐서, `loadedmetadata`에 바로 보여 주면 가운데에 작게 떴다가 커진다.
- 상태는 `sessionKey`(`facing-attempt`)와 함께 저장하고, 지금 키와 다르면 렌더 중에 `starting`으로 계산한다. 그래서 버튼을 새로 그리지 않아도 바꾸는 동안 촬영 버튼이 꺼지고, 누른 버튼의 포커스가 남는다.
- 권한 응답이 화면을 떠난 뒤에 오면 받은 스트림을 바로 멈춘다(`isCancelled`).

### 앱의 네이티브 카메라

```
AppCamera ─ useAppCamera ─ postMessage(camera-open, 자리) ─▶ 앱 NativeCamera (뷰파인더 위에 겹침)
                         ◀─ window 이벤트(ready | denied | unavailable | photo | capture-failed) ─┘
```

- user agent에 `OmicaNativeCamera`가 있는 앱에서만 쓴다. 브라우저와 이전 앱은 웹 카메라(`useCamera`)를 쓴다. 버튼, 안내, 헤더는 두 경우 모두 웹이 그린다.
- 앱의 영상은 WebView 위에 겹쳐진다. 뷰파인더 안에 웹 요소를 올려도 영상에 가려 보이지 않는다. 영상은 페이지 확대를 따라가지 않으므로 촬영하는 동안 `usePageZoomLock`이 확대를 막는다.
- 메시지 타입은 `packages/shared`의 `camera-message.ts`에 있다. 이미 설치된 앱은 바로 바뀌지 않으므로, 메시지를 바꿀 때는 이전 앱에서도 동작하는지 본다.
- 앱도 웹과 같은 크기와 화질의 JPEG를 만든다. 값은 `packages/shared`의 `photo-spec.ts` 한 곳에 있다. 두 손가락 줌은 앱에만 있다.
- `session`은 카메라를 새로 켤 때마다(전환, 다시 시도) 달라져야 한다. 같은 값을 다시 쓰면 이전 카메라가 보낸 소식을 지금 것으로 본다.

### 찍기

- 촬영 버튼은 `status`가 `ready`이고 찍는 중이 아닐 때만 켜진다.
- `capturePhoto`가 화면의 `object-cover`와 같은 가운데 3:4를 잘라 긴 변 1600px 이하 JPEG를 만든다. 전면 카메라면 화면처럼 좌우를 뒤집는다.
- 만든 사진은 `onCapture`로 넘긴다. 보내기 전에는 어디에도 올리지 않는다.

### 프리뷰와 한마디

```
CameraView ─ onCapture(blob) ─▶ useShot.replaceShot ─▶ shot { photo, url } ─▶ PhotoPreview
PhotoPreview ─ onDone(다듬은 한마디) ─▶ caption, step=share ─▶ ShareStep
ShareStep ─ onSent(groupIds) ─▶ today-shot.send(사진, 한마디, 그룹) ─▶ /home
```

- 찍은 사진, 찍을 때의 미션, 한마디, 단계는 `useShotFlow`가 갖는다. 보낼 때와 프리뷰 제목은 오늘 미션이 아니라 찍을 때의 미션(`shotMission`)을 쓴다. 오늘 미션을 쓰면 자정 전에 찍은 사진이 다음 날 키워드로 보내진다. 자정이 지난 사진은 서버가 거절하고(`MISSION_NOT_TODAY`), 다시 찍기 전에는 몇 번을 눌러도 같은 안내가 뜬다. 공유에서 뒤로 가면 프리뷰로 돌아오고 사진과 한마디가 남는다(명세 E-5). 주소는 바꾸지 않는다.
- `CameraView`가 사라지면 카메라가 꺼진다. 프리뷰를 띄운 채 `CameraView`를 숨기는 식으로 바꾸지 않는다.
- 프리뷰의 뒤로 가기와 공유의 다시 찍기는 사진과 한마디를 버리고 카메라로 돌아간다. 다시 찍기는 명세 D-1의 글("CAM-02로")이 아니라 흐름 화살표(CAM-01)를 따랐다.
- 한마디는 한글, 영문, 숫자, 이모지를 가리지 않고 빈칸을 포함해 21자다(명세 B-2). 공통 `limitCharacters`(`shared/lib/text-length`)가 눈에 보이는 글자 단위(`Intl.Segmenter`)로 세어 자르므로 이모지도 1자이고, 붙여넣기도 21자까지만 들어간다. 브라우저의 `maxLength`는 이모지를 2자 이상으로 세서 쓰지 않는다. 완료할 때 앞뒤 공백을 지운다. 비어 있어도 체크 버튼과 키보드의 완료가 눌린다.
- 입력은 처음 그려질 때 포커스를 받아 키보드를 올린다(명세 B-1). 아이폰 Safari에서는 사진을 만드는 비동기 작업 뒤라 키보드가 안 올라올 수 있다.
- 키보드가 올라오면 `useCaptionKeyboard`가 가린 높이를 읽고, `photoRaise`로 사진 아래변을 키보드 위 32에 맞춘다. 키보드가 높으면 사진 위변은 화면 밖으로 나간다. 덜 올리면 한마디 입력이 가린다. 이 훅은 브라우저가 입력창을 보이려고 페이지를 밀어 올리는 것도 막는다. iOS는 투명한 입력창을 따라가지 않아서, 키보드가 자리 잡을 때까지 입력창의 글자를 투명하게 둔다. 그동안 `CaptionInput`이 같은 자리에 같은 글자를 대신 보여, 안내 문구가 늦게 나타나지 않는다. 이 시간을 줄이면 화면 전체가 아래로 내려갔다 올라온다. Android에서는 사진을 움직임 없이 바로 올린다. 서서히 올리면 앱 WebView가 입력창이 가려진 줄 알고 화면 전체를 밀어, 튀었다 내려온다.

### 공유 단계

- 촬영 화면에 들어올 때 내 그룹을 미리 읽어(`useMyRooms`), 공유 단계에서는 보통 기다리지 않는다. 받기 전에는 그룹 자리에 안내를 보이고 전송 버튼이 꺼진다. 처음 읽기가 실패하면 안내와, 다시 해 볼 만한 실패일 때만 "다시 시도"를 보인다.
- 오늘 이미 보낸 그룹(`uploadedToday`)은 흐리게 "이미 보냈어요"로 보이고 고를 수 없다. 서버가 그룹마다 하루 한 장만 받고, 하나라도 이미 보낸 곳이면 모두 거절한다(`PHOTO_ALREADY_SENT`, 2026-12-26 백엔드 확인). 다시 보내려면 그 그룹에서 사진을 지운다. 지우면 그룹 목록을 다시 읽어 고를 수 있게 된다.
- 그룹을 받으면 보낼 수 있는 그룹 중 맨 위(즐겨찾기 먼저) 하나를 골라 둔다(명세 D). 골라 둔 그룹이 다시 읽은 목록에서 막히면 다음 그룹으로 넘기지 않고 선택을 비운다. 넘기면 고르지 않은 그룹에 사진이 간다. `useGroupSelection`이 목록을 처음 받았을 때 한 번만 정하므로, 목록이 늦게 와도 골라진다. 프리뷰에 다녀오면 처음 선택으로 다시 시작한다.
- 그룹 순서는 서버가 정한다(방금 만들거나 들어온 그룹, 즐겨찾기, 많이 공유한 순, 오늘 올린 인원 순). 화면은 즐겨찾기와 다른 그룹으로 나누기만 하고 다시 정렬하지 않는다. 즐겨찾기가 없으면 나눌 것이 없어 '다른 그룹' 제목 없이 목록만 보인다. 카드 전체가 버튼(`aria-pressed`)이다.
- 선택이 0개면 공통 `BottomCta`가 비활성이다. 보내는 중에는 `isLoading`으로 글자 대신 스피너를 보이고, 다시 찍기와 그룹 선택을 막는다. 그룹 선택은 목록을 감싼 `<fieldset disabled>`가 한꺼번에 끈다. 막지 않으면 보내는 중에 바꾼 선택이 화면에만 보이고 실제로는 누른 순간의 그룹으로 보낸다.
- 전송 버튼을 누르면 `useSending`이 썸네일을 만들어 서버 상한(원본 2 MiB, 썸네일 512 KiB) 안인지 본다. 만들지 못하거나 넘으면 보내지 않고 "다시 찍어 주세요" 토스트를 띄운다. 오늘 미션 id를 아직 못 읽었으면 전송 버튼이 꺼진다.
- 보내기는 `useSendTodayPhoto` 뮤테이션 하나다. 업로드 주소를 받고, 원본과 썸네일을 저장소에 동시에 `PUT`하고, 사진을 등록한다. 실패 토스트는 `MutationCache`가 띄우고, 공유 단계는 고른 그룹과 한마디를 둔 채 버튼을 다시 켠다. 자정이 지났거나 그 사이 방을 나갔거나 다른 기기에서 이미 보내 실패하면 뮤테이션이 오늘 미션이나 그룹 목록을 다시 읽는다.
- 사진을 올리는 동안 뒤로 가면 전송을 끊고(`AbortSignal`) 프리뷰로 돌아간다. 사진과 한마디는 남고 실패 토스트는 뜨지 않는다. 브라우저 뒤로 가기로 화면이 사라져도 `useSending`의 정리 함수가 똑같이 끊는다. 등록 요청이 나간 뒤에는 서버가 이미 받았을 수 있어 뒤로 가기를 막는다. `add-groups`는 요청이 등록 하나뿐이라 보내는 내내 막는다.
- 등록되면 뮤테이션이 홈 보드와 그룹 목록을 다시 읽고, 화면은 `today-shot` 스토어(`shared/stores`)에 사진과 한마디, 고른 그룹을 넘기고 `/home`으로 간다. 홈은 보낸 뒤 처음 그려질 때 한 번만 내 사진을 내려앉히고 친구 사진을 연다(`pages/home`의 `useSentShotLanding`).

### 짧은 화면

명세는 "높이 차이는 뷰파인더와 컨트롤러 사이 여백이 흡수"뿐이다. 시안(874)보다 짧으면 여백(`SHRINK_FIRST`)이 먼저 최소값까지 줄고, 그래도 모자랄 때만 뷰파인더가 3:4를 지킨 채 줄어든다. 뷰파인더 폭은 `[container-type:size]`와 `min(100cqw, 75cqh)`로 정한다.

### 모션

- 뒤로 버튼은 `/home`을 새로 열지 않고 들어오기 전 화면으로 돌아간다(`useGoBack`). 보낸 뒤에는 촬영의 방문 기록을 홈으로 바꿔 끼운다. `navigate('/home')`으로 가면 기록에 촬영이 남아, 홈에서 휴대폰의 뒤로 가기를 눌렀을 때 촬영이 다시 나온다.
- 홈과 촬영 사이 이동은 화면 전환(`useTransitionNavigate`, `startScreenTransition`)으로 한다. 브라우저 화면 전환(View Transitions)이 이전 화면을 붙잡아 두어, 들어올 때는 촬영 화면이 홈 위로 오른쪽 24px에서 밀려 들어오며 나타나고, 뒤로 갈 때는 촬영 화면이 오른쪽으로 밀려나며 홈이 드러난다. 값은 디자이너 프로토타입과 같고 `styles/tokens/effects.css`에 있다. 그냥 `navigate`로 이동하면 효과가 없다.
- 카메라 영상은 준비되면 덮고 있던 어두운 막(`VideoCover`)이 걷히며 서서히 나타난다. 전환할 때는 막이 바로 덮는다. 영상의 투명도로 숨기지 않는다.
- 전환 버튼을 누를 때마다 아이콘이 같은 방향으로 반 바퀴 돈다. 방향은 누른 횟수(`flipCount`)의 홀짝으로 정한다.
- 움직임은 `motion-safe:`와 `motion-reduce:`로 움직임 줄이기 설정을 따른다.

### 순수 함수와 테스트

헤더 문구(`camera-title`), 자르기 계산(`centerCrop`), 사진을 올릴 거리(`photoRaise`), 그룹 나누기(`splitGroups`, `sendableIds`, `toGroupSections`), 썸네일 크기와 상한(`thumbnailSize`, `fitsUploadLimit`)은 순수 함수로 떼어 옆에 테스트를 둔다. 카메라 상태와 버튼 동작은 `CameraView.test.tsx`가 `getUserMedia`를 바꿔 끼워 확인하고, 한마디의 글자 수와 완료는 `CaptionInput.test.tsx`가, 그룹 선택, 보내는 중 막기, 보내기 실패와 썸네일 실패는 `ShareStep.test.tsx`가, 보내기 차례와 다시 읽기는 `services/photos`의 테스트가 확인한다. 썸네일 그리기(`createImageBitmap`, canvas)는 jsdom에 없어 기기에서 본다.

---

## 금지 사항

> 코드 작성 규칙 전체는 루트 [CLAUDE.md](../../../../../CLAUDE.md)와 `.claude/rules/`에 있다. 아래는 촬영에서 특히 지킬 것이다.

- 카메라 트랙을 멈추지 않고 화면을 떠나지 않는다. 카메라 표시등이 켜진 채로 남고 다음 진입에서 장치를 못 잡는다.
- 방향을 바꿀 때 `CameraView`나 버튼을 `key`로 새로 그리지 않는다. 누른 버튼의 포커스가 사라진다. 바꾸는 동안의 촬영 금지는 `useCamera`의 `sessionKey`가 맡는다.
- `loadedmetadata` 전에 촬영 버튼을 켜지 않는다. 영상 크기가 0이라 사진이 만들어지지 않는다.
- 뷰파인더 비율과 `capture-photo.ts`의 `PHOTO_ASPECT`를 따로 바꾸지 않는다. 찍힌 사진이 화면과 다른 영역이 된다.
- 전면 카메라의 좌우 뒤집기를 화면과 사진 중 한쪽만 바꾸지 않는다.
- 앨범 버튼을 만들지 않는다. 12/06 회의에서 갤러리 업로드를 하지 않기로 했다.
- 미리보기 URL을 effect에서 만들거나 해제하지 않는다. 개발 모드에서 보이는 중인 URL이 지워진다. `useShot`의 `replaceShot`이 맡는다.
- 사진을 올리는 거리를 상태로 들지 않는다. layout effect에서 상태를 바꾸게 되어 린트가 막는다. 사진 요소의 `style.translate`에 바로 쓴다.
- 보낸 사진을 홈에 넘길 때 `useShot`의 미리보기 URL을 넘기지 않는다. 촬영 화면이 사라지며 해제되어 홈에서 빈 그림이 된다. `today-shot` 스토어에 Blob을 넘기면 스토어가 따로 URL을 만든다.
- 등록 요청이 나간 뒤에 뒤로 가기를 열어 두지 않고, 보내는 중에 다시 찍기를 열어 두지 않는다. 브라우저 뒤로 가기는 막을 수 없어서, `useSending`이 화면이 사라진 뒤에는 `onSent`를 부르지 않는다. 이 처리를 빼면 보내기가 끝난 뒤 사라진 화면에서 홈으로 이동한다.
- 홈의 파일을 import하지 않는다. 화면 폴더끼리는 서로 기대지 않는다. 받침 조사 함수가 홈과 따로 있고, 오늘의 단어를 홈 보드가 아닌 `missions`에서 따로 읽는 이유다.
- `margin` 클래스, hex 색, 정수 px의 임의 값을 쓰지 않는다. `gap`, `padding`, 색 토큰, 스케일 단계를 쓴다.
