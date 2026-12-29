# 오늘의 미션 카메라

오늘의 키워드에 맞는 사진을 찍고, 그룹 친구들의 같은 주제 사진을 나란히 보는 앱의 프론트엔드.
앱은 React Native(Expo) 안에서 React 웹을 WebView로 띄운다.

## 구조 (pnpm workspace)

```
apps/
  mobile/   Expo (SDK 58, expo-router) + Uniwind(Tailwind v4)
  web/      React + Vite + Tailwind v4
packages/
  shared/   앱·웹 공용 코드 (@mission/shared)
```

## 시작하기

```bash
corepack enable pnpm   # 최초 1회
pnpm install
```

```bash
pnpm mobile                # Expo 개발 서버 (Metro만 켜기)
pnpm mobile:ios            # iOS 시뮬레이터에 빌드·설치·실행
pnpm mobile:ios:device     # USB로 연결한 iPhone에 빌드·설치·실행
pnpm mobile:android        # Android 에뮬레이터에 빌드·설치·실행
pnpm mobile:reset          # 네이티브 설정이 바뀌었을 때 ios/, android/를 새로 만들어 둘 다 실행
pnpm mobile:reset:ios      # iOS만 새로 만들어 실행
pnpm mobile:reset:android  # Android만 새로 만들어 실행
pnpm mobile:install        # 앱에 네이티브 라이브러리 설치. 뒤에 패키지 이름을 붙인다
pnpm mobile:testflight     # iOS staging 빌드를 TestFlight에 올리기 (docs/ios-release.md)
pnpm mobile:apk            # 팀 테스트용 Android APK 빌드 (docs/android-release.md)
pnpm mobile:record         # 최근 앱 빌드를 GitHub Release로 기록하고 Discord로 알리기
pnpm mobile:eas            # 그 밖의 EAS 명령. 뒤에 명령을 붙인다 (예: build:list -p ios)
pnpm web                   # 웹 개발 서버 (http://localhost:5173)
pnpm web:build             # 웹 배포용 빌드
pnpm typecheck             # 전체 타입체크
pnpm lint                  # 전체 ESLint
pnpm format                # Prettier 일괄 적용
pnpm format:check          # Prettier 검사만 하기
pnpm pr                    # 현재 브랜치를 push 하고 PR 열기 (docs/pr-guide.md)
pnpm test                  # 전체 Vitest
```

## 커밋

커밋 메시지는 `타입: 내용` 형식으로 쓴다. 형식이 다르면 훅과 CI가 막는다.

- 타입: `feat`, `fix`, `docs`, `refactor`, `style`, `chore`, `test`
- 괄호 범위(`feat(app):`)는 쓰지 않는다. 앱이나 웹 한쪽만 바꿨다는 것을 드러내야 하면 제목에 적는다

```
feat: 앱 카메라 화면 추가
fix: 웹 로그인 토큰 오류 수정
chore: ESLint 설정 수정
```

GUI(소스트리, VS Code 등)로 커밋하면 훅이 `node`나 `pnpm`을 찾지 못할 수 있다. GUI는 셸 프로필을 읽지 않기 때문이다. husky가 훅마다 먼저 읽는 `~/.config/husky/init.sh`를 각자 한 번 만든다.

```bash
mkdir -p ~/.config/husky
cat > ~/.config/husky/init.sh <<'EOF'
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" >/dev/null 2>&1
EOF
```

## 테스트 (Vitest)

- 테스트 파일은 대상 옆에 `*.test.ts(x)`로 둔다.
- 앱(`apps/mobile`)은 훅·유틸 같은 순수 TS 로직만 테스트한다. `react-native`를 import하는 파일은 Vitest에서 돌지 않는다.

## 스타일링 (Tailwind CSS v4)

두 앱 모두 Tailwind **v4** 를 쓰고, 설정은 CSS 파일에서 한다 (`tailwind.config.js` 없음).

|        | 엔트리 CSS                   | 연결                                                                        |
| ------ | ---------------------------- | --------------------------------------------------------------------------- |
| mobile | `apps/mobile/src/global.css` | `metro.config.js` 의 `withUniwindConfig`, `src/app/_layout.tsx` 에서 import |
| web    | `apps/web/src/index.css`     | `vite.config.ts` 의 `@tailwindcss/vite`, `src/main.tsx` 에서 import         |

- 모바일은 [Uniwind](https://docs.uniwind.dev/) 로 RN 컴포넌트에 `className` 을 붙인다.
- 디자인 토큰(색상 등)은 각 엔트리 CSS 의 `@theme { ... }` 블록에 추가한다.
- `apps/mobile/src/uniwind-types.d.ts` 는 Metro 실행 시 자동 생성된다. 직접 수정하지 말 것.

## 앱 정보

- 앱 이름: 오늘의 미션 카메라 / 딥링크 스킴: `omica://`
- 번들 ID: `com.omica.app` (iOS · Android)
- 네이티브 라이브러리 추가 시 `pnpm mobile:install <패키지>`로 SDK 호환 버전을 설치한다.
- iOS 시뮬레이터 개발 환경은 `docs/ios-simulator.md`
- 앱에서 웹 변경을 확인하는 방법(Android 포함)은 `docs/device-testing.md`
- iOS 배포는 `docs/ios-release.md`
- Android 배포는 `docs/android-release.md`
