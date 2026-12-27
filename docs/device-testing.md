# 기기에서 확인하기

PR 본문의 "🧪 직접 확인한 플랫폼"에서 Android와 iOS를 체크하려면 앱 안에서 바뀐 흐름을 직접 띄워 봐야 한다. 이 문서는 로컬 웹 개발 서버를 앱에서 띄워 확인하는 방법과, 그때 걸리는 제약을 적는다. iOS 시뮬레이터 세팅은 [ios-simulator.md](./ios-simulator.md)에 있다.

앱은 `expo-dev-client`가 들어간 개발 빌드다. `apps/mobile/.env.local`의 `EXPO_PUBLIC_WEB_URL` 주소의 웹을 WebView로 띄운다.

## 먼저 알아야 할 것: 로컬 주소는 `localhost`만 허용된다

백엔드의 허용 origin 목록은 CORS와 소셜 로그인의 `redirect` 검사에 함께 쓰인다. 지금은 `http://localhost:5173`과 main 주소(`usamgi-omica.vercel.app`)만 들어 있고, develop 주소는 추가를 요청해 둔 상태다.

| 앱이 띄우는 웹 주소                             | 화면 | 로그인·API |
| ----------------------------------------------- | ---- | ---------- |
| `http://localhost:5173`                         | ✅   | ✅         |
| `http://10.0.2.2:5173` (Android 에뮬레이터)     | ✅   | ❌         |
| `http://<PC의 Wi-Fi IP>:5173` (실기기)          | ✅   | ❌         |
| Vercel PR 미리보기 주소                         | ✅   | ❌         |
| `https://usamgi-omica-dev.vercel.app` (develop) | ✅   | 허용 후 ✅ |
| `https://usamgi-omica.vercel.app` (main)        | ✅   | ✅         |

develop과 main 주소로는 머지된 웹만 볼 수 있다. 개발 중인 변경을 확인하려면 **기기 안의 `localhost:5173`이 PC에 닿게 하는 것**이 핵심이다.

| 기기                       | `localhost:5173`이 PC에 닿는가                    |
| -------------------------- | ------------------------------------------------- |
| iOS 시뮬레이터 (Mac)       | 그대로 닿는다. 시뮬레이터의 `localhost`가 Mac이다 |
| Android 에뮬레이터, USB 폰 | `adb reverse`로 넘기면 닿는다                     |
| 실제 iPhone                | 닿게 할 방법이 없다                               |

## Android

에뮬레이터(Android Studio)와 USB 디버깅을 켠 실기기 모두 같은 방법이다. Windows와 Mac 모두 된다.

### 처음 한 번

1. Android Studio를 설치하고 Android SDK와 에뮬레이터를 하나 만든다. 실기기는 개발자 옵션에서 USB 디버깅을 켜고 연결한다.
2. `apps/mobile/.env.example`을 `apps/mobile/.env.local`로 복사하고 `EXPO_PUBLIC_WEB_URL=http://localhost:5173`으로 둔다. `EXPO_PUBLIC_API_BASE_URL`에는 `apps/web/.env.local`의 `VITE_API_BASE_URL`과 같은 값을 넣는다.
3. 개발 빌드를 기기에 설치한다. 처음에는 `apps/mobile/android/`를 생성하고 Gradle 빌드를 하느라 몇 분 걸린다.

   ```bash
   pnpm mobile:android
   ```

### 매일 개발할 때

1. 웹 개발 서버를 켠다.

   ```bash
   pnpm web
   ```

2. 기기의 `localhost:5173`을 PC로 넘긴다. 기기를 다시 연결하거나 에뮬레이터를 다시 켜면 다시 한다.

   ```bash
   adb reverse tcp:5173 tcp:5173
   ```

3. Metro를 켜고 터미널에서 `a`를 누른다. 설치된 앱이 열린다.

   ```bash
   pnpm mobile
   ```

웹이나 앱 JS를 고치면 바로 반영된다. `.env.local`을 바꿨으면 `pnpm mobile`을 다시 켠다. 네이티브 쪽이 바뀌었으면 `pnpm mobile:android`로 다시 빌드한다. 다시 빌드하는 조건은 [ios-simulator.md](./ios-simulator.md)의 "다시 빌드해야 할 때"와 같다.

## iOS

### Mac: 시뮬레이터

[ios-simulator.md](./ios-simulator.md)대로 띄우면 로그인과 API까지 끝까지 확인할 수 있다.

### 실제 iPhone

`pnpm mobile:ios:device`로 설치할 수 있지만 iPhone의 `localhost`는 PC에 닿지 않는다. 웹 주소를 `http://<PC의 Wi-Fi IP>:5173`으로 두면 화면은 뜨지만 **로그인과 API를 쓰는 화면은 확인할 수 없다.** 개발 중에는 카메라처럼 시뮬레이터에서 안 되는 기능만 확인한다.

develop에 머지된 웹은 `EXPO_PUBLIC_WEB_URL`을 `https://usamgi-omica-dev.vercel.app`으로 두거나 TestFlight `staging` 빌드로 확인한다([ios-release.md](./ios-release.md)).

### Windows

iOS 앱을 빌드할 수 없다. 체크하지 않고, Mac이 있는 팀원에게 확인을 부탁한다.

### iPhone에서 머지 전 변경을 끝까지 확인하려면

백엔드 허용 origin에 확인할 주소를 넣어 달라고 요청한다. PC IP는 Wi-Fi가 바뀌면 달라지므로, 브랜치마다 생기는 Vercel 미리보기 주소를 패턴으로 허용받는 편이 오래 쓸 수 있다. 그러면 `.env.local`을 그 PR의 미리보기 주소로 두고 확인한다.

## PR에 적기

- 이번 PR에서 바뀐 흐름을 실제로 띄워 본 플랫폼만 체크한다. 웹만 바꿨어도 앱 안에서 달라지는 것(WebView 안의 링크, 키보드, Safe Area, 파일 선택)이 있으면 앱에서 확인한다.
- 체크한 플랫폼마다 어디서 확인했는지 한 줄 남긴다.

  ```markdown
  - [x] Android: 에뮬레이터 개발 빌드(adb reverse)에서 연동과 해제 확인
  - [ ] iOS: Windows라 확인하지 못함
  ```
