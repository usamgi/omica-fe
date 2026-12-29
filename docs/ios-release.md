# iOS 배포 가이드

EAS로 iOS 앱을 빌드해서 TestFlight에 올리고 App Store에 배포한다. 명령어는 레포 루트에서 실행한다. `pnpm mobile:eas` 뒤에 `eas` 명령을 그대로 붙이면 된다. 지금 체크아웃한 브랜치의 코드로 빌드하므로, 먼저 최신 `develop`인지 확인한다.

## 빌드마다 띄우는 웹

앱은 빌드할 때 정한 주소의 웹을 WebView로 띄운다. 웹은 앱과 따로 배포되므로, 웹이 배포되면 이미 설치된 앱의 화면도 바로 바뀐다. 그래서 팀 테스트와 출시가 다른 웹을 띄운다.

| 프로필       | 용도                 | 띄우는 웹                                       | 웹이 바뀌는 때                       |
| ------------ | -------------------- | ----------------------------------------------- | ------------------------------------ |
| `staging`    | TestFlight 팀 테스트 | `https://usamgi-omica-dev.vercel.app` (develop) | 기능 PR이 develop에 머지될 때        |
| `production` | App Store 출시       | `https://usamgi-omica.vercel.app` (main)        | develop을 올린 PR이 main에 머지될 때 |

- 주소는 `apps/mobile/eas.json`의 프로필별 `env.EXPO_PUBLIC_WEB_URL`에 있다. `.env.local`은 EAS 빌드 서버에 올라가지 않으므로 여기서 정한다.
- 웹만 바꾼 변경은 앱을 다시 빌드하지 않아도 테스터에게 반영된다. 네이티브 쪽(`app.json`, 네이티브 라이브러리, 앱 JS)이 바뀌었을 때만 새로 빌드한다.
- main 머지는 출시된 앱의 화면을 바로 바꾼다. develop 주소에서 TestFlight로 확인한 뒤 main으로 올린다.

## 처음 한 번

1. Apple 개발자 팀에 초대받는다. [Apple Developer Program](https://developer.apple.com/programs/) 유료 가입은 계정 소유자가 한 번만 하고, 팀원은 따로 가입하지 않는다. 소유자가 [App Store Connect](https://appstoreconnect.apple.com) → **사용자 및 액세스**에서 팀원의 Apple ID를 초대하고, 팀원은 초대 메일에서 수락한다. EAS가 인증서와 프로비저닝 프로필을 만들려면 관리자 역할이 필요하다.
2. [App Store Connect](https://appstoreconnect.apple.com) → **앱** → **+** → **신규 앱**으로 앱을 만든다. 번들 ID는 `com.omica.app`(`app.json`의 `ios.bundleIdentifier`)을 고른다. 목록에 없으면 첫 `eas build`가 Apple 계정에 등록해 준 뒤 다시 고른다.
3. 아래 값을 찾아 `apps/mobile/eas.json`의 `submit.production.ios`에 채운다.

```json
"submit": {
  "production": {
    "ios": {
      "appleId": "dev@example.com",
      "ascAppId": "1234567890",
      "appleTeamId": "AB12CD34EF"
    }
  }
}
```

| 키            | 값                                                | 찾는 곳                                                                                               |
| ------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `appleId`     | 개발자 계정에 로그인하는 Apple ID 이메일          | 가입한 계정                                                                                           |
| `ascAppId`    | 앱의 Apple ID (숫자 10자리 안팎, 문자열로 적는다) | App Store Connect → 앱 → **앱 정보** → 일반 정보의 **Apple ID**                                       |
| `appleTeamId` | 팀 ID (영문·숫자 10자리)                          | [developer.apple.com/account](https://developer.apple.com/account) → **멤버십 세부 사항** → **팀 ID** |

> 세 값을 모르는 동안은 `submit.production`을 `{}`로 둔다. 빈 문자열(`""`)을 넣으면 eas.json 검사에 걸려서 Android 빌드까지 막힌다. `{}`여도 `eas submit`이 실행 중에 물어본다.

4. 빌드 번호 시작값을 정한다. `cli.appVersionSource`가 `remote`라 빌드 번호는 EAS 서버가 관리하고 `production` 빌드마다 자동으로 1씩 올린다.

```bash
pnpm mobile:eas build:version:set -p ios
```

## TestFlight에 올리기

팀 테스트는 `staging`으로 빌드한다. 처음에는 Apple 로그인 후 배포 인증서와 프로비저닝 프로필을 EAS가 만들어 준다. 빌드한 뒤 App Store Connect에 올리는 것까지 한 번에 한다. `staging` 제출 설정은 `production`을 그대로 쓴다.

```bash
pnpm mobile:testflight
```

빌드는 끝났는데 업로드만 실패했으면 마지막 빌드를 다시 올린다.

```bash
pnpm mobile:eas submit -p ios --profile staging --latest
```

업로드 후 Apple 처리에 10~30분쯤 걸린다. 끝나면 App Store Connect → 앱 → **TestFlight**에서 테스터를 추가한다.

- 내부 테스터: App Store Connect에 등록된 팀원. 심사 없이 바로 설치된다
- 외부 테스터: 이메일이나 공개 링크로 초대. 첫 빌드는 베타 심사를 거친다

테스터는 iPhone에 TestFlight 앱을 설치하고 초대를 수락하면 된다.

## App Store에 배포하기

출시할 빌드는 `production`으로 따로 만든다. `staging` 빌드는 develop 웹을 띄우므로 심사에 내지 않는다.

```bash
pnpm mobile:eas build -p ios --profile production --auto-submit
```

1. App Store Connect → 앱 → **배포** 탭에서 새 버전을 만들고 스크린샷, 설명, 개인정보처리방침 URL을 채운다.
2. **빌드** 항목에서 방금 올린 `production` 빌드를 고른다. 빌드 번호는 `pnpm mobile:eas build:list -p ios`의 프로필로 구분한다.
3. **심사에 추가** → **심사를 위해 제출**. 승인되면 수동 또는 자동으로 출시된다.

`eas submit`은 빌드를 올리기만 하고 심사 제출은 하지 않는다. 심사는 App Store Connect에서 직접 낸다.

## 배포 기록 남기기

TestFlight 업로드까지 끝나면 무엇을 배포했는지 기록한다.

```bash
pnpm mobile:record -p ios -m "스플래시 셔터 모션 추가"
```

- 가장 최근에 끝난 iOS 빌드를 [GitHub Release](https://github.com/usamgi/omica-fe/releases)로 남긴다. 프로필, 띄우는 웹, 커밋이 함께 적히고, 같은 프로필의 앞 기록이 있으면 그 뒤로 머지된 PR 목록도 붙는다. 올라가면 Discord에도 알린다.
- 빌드할 때 `-m "설명"`을 붙였으면 그 설명을 쓰므로 여기서는 생략해도 된다.
- 끝에 `--dry-run`을 붙이면 만들지 않고 내용만 보여 준다.
- 레포가 공개라 Release도 누구나 본다. 비밀 값이나 테스터 정보를 적지 않는다.
- Discord 알림은 빌드한 커밋에 있는 워크플로로 동작한다. 알림이 생기기 전 커밋의 빌드는 기록만 남고 알림은 가지 않는다.

## 새 버전 낼 때

- 빌드 번호(`buildNumber`)는 자동으로 올라가니 건드리지 않는다
- 사용자에게 보이는 버전(`1.0.0`)을 바꾸려면 `apps/mobile/app.json`의 `version`을 올린다
- 그다음 위의 "TestFlight에 올리기"부터 다시 한다. 출시할 때는 "App Store에 배포하기"의 `production` 빌드를 만든다

## 상황별

| 상황                                 | 명령어                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------- |
| 실기기 테스트용 빌드에 기기 등록     | `pnpm mobile:eas device:create` 후 `pnpm mobile:eas build -p ios --profile development` |
| Mac 시뮬레이터용 빌드                | `pnpm mobile:eas build -p ios --profile development-simulator`                          |
| 인증서·프로비저닝 프로필 확인/재발급 | `pnpm mobile:eas credentials -p ios`                                                    |
| 현재 빌드 번호 확인                  | `pnpm mobile:eas build:version:get -p ios`                                              |
| 빌드 목록 보기                       | `pnpm mobile:eas build:list -p ios`                                                     |

## 막힐 때

- **`eas.json is not valid ... is not allowed to be empty`:** `submit.production.ios`에 빈 문자열이 있다. 값을 채우거나 `{}`로 되돌린다.
- **새로 등록한 기기에 설치가 안 됨:** Apple이 기기 등록을 처리하는 데 최대 24~72시간이 걸릴 수 있다. 등록 후 빌드를 새로 해야 한다.
- **수출 규정(암호화) 질문이 뜸:** `app.json`의 `ios.config.usesNonExemptEncryption: false`로 이미 건너뛰게 해 뒀다. 암호화 기능을 추가하면 다시 확인한다.
