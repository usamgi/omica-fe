@AGENTS.md

## 이 레포에서는

AGENTS.md의 `npx` 명령 대신 pnpm을 쓴다. 패키지 설치는 루트에서 `pnpm mobile:install <패키지>`, 그 밖의 Expo 명령은 `pnpm --filter mobile exec expo <명령>`이다. 린트와 타입체크는 루트에서 `pnpm lint`, `pnpm typecheck`로 돌린다.

## EAS 빌드 (`eas.json`)

| 프로필        | 용도                                                                                    |
| ------------- | --------------------------------------------------------------------------------------- |
| `preview`     | **UT용**. 내부 배포 APK. `pnpm mobile:apk`                                              |
| `staging`     | **TestFlight 팀 테스트용**. 스토어 빌드에 develop 웹을 띄운다. `pnpm mobile:testflight` |
| `production`  | **스토어 실제 배포용**. main 웹을 띄운다. 제출은 `eas submit`과 함께 쓴다               |
| `development` | 개발 클라이언트(dev client)용                                                           |

Android UT는 `preview`, iOS 팀 테스트(TestFlight)는 `staging`을 쓴다. 둘 다 develop 웹을 띄운다. `production`은 앱스토어/플레이스토어 배포 준비가 됐을 때 쓴다. 프로필마다 띄우는 웹 주소는 `eas.json`의 `env.EXPO_PUBLIC_WEB_URL`이다.
