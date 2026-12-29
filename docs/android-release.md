# Android 배포 가이드

EAS로 Android 앱을 빌드해서 팀 테스트용 APK로 나눠 주고, 나중에 Google Play에 출시한다. 명령어는 레포 루트에서 실행한다. `pnpm mobile:eas` 뒤에 `eas` 명령을 그대로 붙이면 된다. 지금 체크아웃한 브랜치의 코드로 빌드하므로, 먼저 최신 `develop`인지 확인한다.

## 빌드마다 띄우는 웹

앱은 빌드할 때 정한 주소의 웹을 WebView로 띄운다. 웹만 바꾼 변경은 앱을 다시 빌드하지 않아도 설치된 앱에 반영된다. 네이티브 쪽(`app.json`, `app.config.ts`, 네이티브 라이브러리, 앱 JS)이 바뀌었을 때만 새로 빌드한다.

| 프로필       | 용도             | 파일   | 띄우는 웹                                       |
| ------------ | ---------------- | ------ | ----------------------------------------------- |
| `preview`    | 팀 테스트, UT    | `.apk` | `https://usamgi-omica-dev.vercel.app` (develop) |
| `production` | Google Play 출시 | `.aab` | `https://usamgi-omica.vercel.app` (main)        |

주소는 `apps/mobile/eas.json`의 프로필별 `env.EXPO_PUBLIC_WEB_URL`에 있다. `.env.local`은 EAS 빌드 서버에 올라가지 않으므로 여기서 정한다.

## 처음 한 번

1. [expo.dev](https://expo.dev)의 팀 계정에 초대받고, 로그인한다.

   ```bash
   pnpm mobile:eas login
   ```

2. 푸시용 Firebase 설정 파일을 EAS에 올린다. 파일은 커밋하지 않으므로 팀원에게 받아 `apps/mobile/`에 둔 뒤 `apps/mobile`에서 실행한다. 이미 올라가 있으면 건너뛴다(`pnpm mobile:eas env:list`).

   ```bash
   npx eas-cli@latest env:set --name GOOGLE_SERVICES_JSON --type file --value ./google-services.json --visibility secret --environment development --environment preview --environment production
   npx eas-cli@latest env:set --name GOOGLE_SERVICE_INFO_PLIST --type file --value ./GoogleService-Info.plist --visibility secret --environment development --environment preview --environment production
   ```

   > 올리지 않아도 빌드는 성공한다. 대신 Firebase가 빠진 앱이 나와 푸시를 받지 못한다. `app.config.ts`가 파일이 없으면 Firebase 설정을 빼기 때문이다.

3. 서명 키(keystore)는 첫 빌드 때 EAS가 만들어 EAS 서버에 보관한다. 키를 새로 만들지 않는다. 키가 바뀌면 이미 설치된 앱 위에 덮어 설치할 수 없고, 카카오·구글 로그인에 등록한 키 지문도 다시 등록해야 한다.

## 팀 테스트용 APK 만들기

```bash
pnpm mobile:apk
```

빌드는 EAS 서버에서 10~20분쯤 걸린다. 끝나면 터미널과 [expo.dev](https://expo.dev) → omica 프로젝트 → **Builds**의 빌드 페이지에 설치 링크와 QR 코드가 나온다.

테스터는 Android 폰에서 링크를 열거나 QR을 찍어 APK를 받고, "출처를 알 수 없는 앱 설치"를 허용하면 설치된다. Google Play를 거치지 않으므로 심사가 없고, 링크를 받은 사람은 누구나 설치할 수 있다.

새 빌드는 기존 앱 위에 덮어 설치된다. 로그인은 유지된다.

## Google Play에 출시하기

아직 하지 않았다. 출시할 때 아래를 먼저 준비한다.

1. [Google Play Console](https://play.google.com/console)에 개발자 계정을 만들고(한 번 결제), 패키지 이름 `com.omica.app`(`app.json`의 `android.package`)으로 앱을 만든다.
2. `apps/mobile/eas.json`의 `production`에 `"android": { "autoIncrement": true }`를 넣는다. 지금은 iOS만 자동으로 올리고 있어, 그대로 두면 두 번째 업로드부터 같은 `versionCode`라 Play가 거절한다.
3. `production` 빌드를 만든다.

   ```bash
   pnpm mobile:eas build -p android --profile production
   ```

4. 첫 업로드는 Play Console에서 `.aab`를 직접 올린다. Google API로는 첫 업로드를 할 수 없다.
5. 두 번째부터는 `eas submit`으로 올릴 수 있다. Google Cloud의 서비스 계정 키(JSON)를 만들어 Play Console에 권한을 주고, `eas.json`의 `submit.production.android`에 경로를 적는다. 키 파일은 커밋하지 않는다.
6. Play는 업로드할 때 앱 서명 키를 Google 것으로 바꾼다. Play Console → **앱 무결성**의 **앱 서명 키 인증서** SHA-1을 카카오와 구글 로그인 설정에도 추가한다(아래 "막힐 때").

## 배포 기록 남기기

빌드가 끝나면 무엇을 배포했는지 기록한다.

```bash
pnpm mobile:record -p android -m "스플래시 셔터 모션 추가"
```

- 가장 최근에 끝난 Android 빌드를 [GitHub Release](https://github.com/usamgi/omica-fe/releases)로 남긴다. 프로필, 띄우는 웹, 커밋이 함께 적히고, 같은 프로필의 앞 기록이 있으면 그 뒤로 머지된 PR 목록도 붙는다. 올라가면 Discord에도 알린다.
- 빌드할 때 `-m "설명"`을 붙였으면 그 설명을 쓰므로 여기서는 생략해도 된다.
- 끝에 `--dry-run`을 붙이면 만들지 않고 내용만 보여 준다.
- 레포가 공개라 Release도 누구나 본다. APK 설치 링크는 적지 않고 팀 채널에 따로 보낸다.
- Discord 알림은 빌드한 커밋에 있는 워크플로로 동작한다. 알림이 생기기 전 커밋의 빌드는 기록만 남고 알림은 가지 않는다.

## 새 버전 낼 때

- 사용자에게 보이는 버전(`1.0.0`)을 바꾸려면 `apps/mobile/app.json`의 `version`을 올린다
- 팀 테스트는 "팀 테스트용 APK 만들기"부터 다시 한다

## 상황별

| 상황                       | 명령어                                                           |
| -------------------------- | ---------------------------------------------------------------- |
| 빌드 목록 보기             | `pnpm mobile:eas build:list -p android`                          |
| 서명 키와 SHA-1 지문 보기  | `pnpm mobile:eas credentials -p android`                         |
| 등록된 EAS 환경변수 보기   | `pnpm mobile:eas env:list`                                       |
| PC에 연결한 폰에 개발 빌드 | `pnpm mobile:android` ([device-testing.md](./device-testing.md)) |

## 막힐 때

- **카카오 로그인이 키 해시 오류로 실패함:** [카카오 개발자 콘솔](https://developers.kakao.com) → 앱 → 플랫폼 → Android에 서명 키의 키 해시가 없다. `pnpm mobile:eas credentials -p android`의 SHA-1을 키 해시로 바꿔 등록한다. 개발 빌드, EAS 빌드, Play 서명 키는 키가 서로 달라 각각 등록해야 한다.
- **구글 로그인이 `DEVELOPER_ERROR`로 실패함:** Google Cloud 콘솔의 Android OAuth 클라이언트에 지금 서명 키의 SHA-1과 패키지 이름이 없다. 위와 같은 SHA-1을 등록한다.
- **푸시가 오지 않음:** 빌드 전에 Firebase 설정 파일을 EAS에 올렸는지 본다(`pnpm mobile:eas env:list`). 올린 뒤에는 다시 빌드해야 한다. Android 13 이상은 로그인 직후 알림 권한을 허용해야 한다.
- **APK가 설치되지 않음:** 같은 패키지를 다른 키로 서명한 앱(예: PC에서 설치한 개발 빌드)이 폰에 있다. 그 앱을 지우고 설치한다.
