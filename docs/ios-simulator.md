# iOS 시뮬레이터 개발 가이드

앱(WebView 껍데기)을 Mac의 iOS 시뮬레이터에 띄워 개발한다. 앱은 `expo-dev-client`가 들어간 개발 빌드(development build)라서 Expo Go가 아니라 우리 앱(`com.omica.app`)으로 실행된다. 명령어는 따로 적지 않으면 레포 루트에서 실행한다.

## 스크립트

레포 루트에서 실행한다. 앱이 한 번 설치된 뒤로는 네이티브 쪽이 바뀌지 않는 한 `pnpm mobile`만 켜고 개발한다.

| 스크립트                 | 하는 일                                                                                                                         | 쓰는 때                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `pnpm mobile`            | Metro만 켠다(`expo start`). 빌드하지 않고, 이미 설치된 앱을 연다. 터미널에서 `i`를 누른다                                       | 평소 개발. 앱이 이미 설치되어 있을 때                        |
| `pnpm mobile:ios`        | 내 Mac에서 앱을 빌드해 시뮬레이터에 설치하고 Metro까지 켠다(`expo run:ios`)                                                     | 처음 세팅, 아래 "다시 빌드해야 할 때"                        |
| `pnpm mobile:ios:device` | `mobile:ios`와 같지만 USB로 연결한 실제 iPhone에 설치한다(`expo run:ios --device`)                                              | 카메라처럼 시뮬레이터에서 안 되는 기능 확인. Apple 서명 필요 |
| `pnpm mobile:android`    | Android 에뮬레이터에 빌드·설치·실행한다(`expo run:android`)                                                                     | Android 확인                                                 |
| `pnpm web`               | 앱이 WebView로 띄우는 웹 개발 서버(`http://localhost:5173`)                                                                     | 앱을 실행할 때 항상 함께 켠다                                |
| `pnpm mobile:reset:ios`  | `ios/`를 지우고 `app.json` 기준으로 다시 생성한 뒤 빌드·설치·실행한다. Android는 `mobile:reset:android`, 둘 다는 `mobile:reset` | 네이티브 설정이 바뀌거나 꼬였을 때                           |

## 처음 한 번

### 1. 도구 설치

- Node 22, pnpm (`corepack enable pnpm`)
- Xcode(App Store) 설치 후 한 번 실행해서 iOS 시뮬레이터 런타임을 받는다

```bash
pnpm install
```

### 2. Expo 팀 합류

EAS 빌드를 받거나 올릴 때만 필요하다. `pnpm mobile:ios`로 내 Mac에서 빌드한다면 건너뛰어도 된다. EAS 프로젝트는 Expo 조직 `usamgis-team`에 있다(`@usamgis-team/omica`). 유료 플랜에 따로 가입하지 않고, 계정 Owner가 팀원을 조직에 초대한다.

1. Owner에게 초대받을 이메일을 알려 준다. Owner는 expo.dev의 `usamgis-team` 멤버 설정에서 Developer 역할로 초대한다
2. 초대 메일의 링크로 수락한다. Expo 계정이 없으면 이때 만든다(무료)
3. 로그인한다

```bash
pnpm mobile:eas login
pnpm mobile:eas whoami   # Accounts에 usamgis-team이 보이면 된다
```

### 3. 환경변수

```bash
cp apps/mobile/.env.example apps/mobile/.env.local
```

`EXPO_PUBLIC_WEB_URL=http://localhost:5173` 그대로 두면 된다. 앱이 WebView로 이 주소의 웹을 띄운다.

`EXPO_PUBLIC_API_BASE_URL`에는 `apps/web/.env.local`의 `VITE_API_BASE_URL`과 같은 값을 넣는다. 앱이 토큰 재발급과 로그아웃을 백엔드에 직접 요청할 때 쓴다.

### 4. 개발 빌드 설치

내 Mac의 Xcode로 앱을 빌드하고, 시뮬레이터를 켜서 설치·실행하고, Metro까지 띄운다. 처음에는 `apps/mobile/ios/` 폴더를 생성하고 네이티브 의존성을 받느라 몇 분 걸린다. `ios/`는 `app.json`으로 만드는 결과물이라 손대지 않고 커밋하지 않는다.

```bash
pnpm mobile:ios
```

USB로 연결한 실제 iPhone에 설치하려면 `pnpm mobile:ios:device`를 쓴다. 이건 Apple 서명이 필요해서, Xcode → Settings → Accounts에 Apple 개발자 팀에 속한 Apple ID를 추가하고 iPhone의 개발자 모드를 켜 둬야 한다.

시뮬레이터 빌드는 Apple 서명이 필요 없어서 Apple 개발자 계정 없이 할 수 있고, EAS 빌드 한도도 쓰지 않는다.

#### Xcode 빌드 없이 받고 싶을 때 (EAS)

팀이 EAS에 올려 둔 최신 시뮬레이터 빌드를 받아 설치한다. 위 "2. Expo 팀 합류"가 되어 있어야 한다. 받는 것은 빌드 한도를 쓰지 않는다.

```bash
pnpm mobile:eas build:run -p ios --profile development-simulator --latest
```

EAS에 새 빌드를 올리는 명령은 아래와 같다. 무료 플랜은 iOS 빌드가 월 15회라 네이티브 쪽이 바뀌었을 때만 올린다.

```bash
pnpm mobile:eas build -p ios --profile development-simulator
```

## 매일 개발할 때

앱이 이미 설치되어 있으면 빌드하지 않는다. 터미널 두 개에서 웹 서버와 Metro만 켠다.

```bash
pnpm web
```

```bash
pnpm mobile
```

`pnpm mobile:ios`로 이미 Metro가 떠 있으면 `pnpm mobile`은 켜지 않아도 된다. Metro 터미널에서 `i`를 누르면 시뮬레이터에서 앱이 열린다. 시뮬레이터에서 앱을 직접 열었다면 런처의 **Development servers**에서 `http://localhost:8081`을 고른다. 목록에 없으면 **Enter URL manually**에 그 주소를 넣는다.

- 웹(`apps/web`)이나 앱 JS(`apps/mobile/src`)를 고치면 바로 반영된다. 다시 빌드하지 않는다
- 개발자 메뉴: 화면의 톱니 버튼 또는 `Ctrl + D`. 단축키가 안 되면 시뮬레이터에서 `⌘ + Shift + K`로 하드웨어 키보드를 켠다

## 다시 빌드해야 할 때

아래가 바뀌었을 때만 `pnpm mobile:reset:ios`를 실행한다. `pnpm mobile:ios`는 이미 있는 `ios/`를 그대로 써서 `app.json`에서 바꾼 권한이나 plugins가 들어가지 않는다. EAS 빌드를 받아 쓰는 팀원이 있으면 바꾼 사람이 EAS에 새 빌드를 올리고 알린다.

- 네이티브 코드가 있는 패키지 추가·업데이트 (`pnpm mobile:install`로 설치한 것)
- `apps/mobile/app.json`의 네이티브 설정 (번들 ID, 권한, plugins, 아이콘·스플래시)
- Expo SDK 업그레이드

## 막힐 때

- **WebView가 빈 화면이거나 접속 오류:** `pnpm web`이 켜져 있는지, `apps/mobile/.env.local`이 있는지 본다. `.env.local`을 바꿨으면 `pnpm mobile`을 다시 켠다
- **`EXPO_PUBLIC_WEB_URL이 없다`, `EXPO_PUBLIC_API_BASE_URL이 없다` 에러:** 위 "3. 환경변수"를 안 했다
- **런처에 개발 서버가 안 보임:** `pnpm mobile`이 켜져 있는지 본다. 그래도 없으면 `http://localhost:8081`을 직접 넣는다
- **`build:run`이 빌드를 못 찾음:** `whoami`의 Accounts에 `usamgis-team`이 있는지 본다. 없으면 초대를 아직 수락하지 않았다
- **`'오늘의 미션 카메라'에서 열겠습니까?` 창:** 열기를 누른다
- **`pod install` 실패, `Unicode Normalization not appropriate for ASCII-8BIT`:** 터미널 언어 설정이 UTF-8이 아니다. `~/.zshrc`에 `export LANG=en_US.UTF-8`을 넣고 터미널을 다시 연 뒤 `pnpm mobile:ios`를 다시 실행한다
- **고친 코드가 반영되지 않거나 모듈을 못 찾는다는 에러:** Metro 캐시를 지우고 다시 켠다. `pnpm mobile --clear`. Watchman을 설치해 썼다면 `watchman watch-del-all`도 한다
