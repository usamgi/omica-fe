# 공식 문서와 참고 자료

이 레포의 스택은 학습 데이터보다 새롭다. API가 기억과 다르면 기억이 틀린 것이다. 코드를 쓰기 전에 아래 문서에서 확인한다. 버전은 `apps/web/package.json`과 `apps/mobile/package.json`이 기준이고, 이 표와 다르면 표를 고친다.

## 웹 (`apps/web`)

| 기술               | 문서                                                   | 이 레포에서 볼 것                                                                            |
| ------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| React 19           | https://react.dev                                      | `use`, `useEffectEvent`, effect를 쓰지 않아도 되는 경우(You Might Not Need an Effect)        |
| Vite 8             | https://vite.dev                                       | 환경 변수(`import.meta.env`, `VITE_` 접두), 정적 자산 import                                 |
| React Router 8     | https://reactrouter.com                                | 이 레포는 `Routes`와 `Route`를 `App.tsx`에 모은다. `useNavigate`, `useSearchParams`          |
| TypeScript 6       | https://www.typescriptlang.org/docs                    | `verbatimModuleSyntax`가 켜져 있다. 타입은 `import type`                                     |
| Tailwind CSS 4     | https://tailwindcss.com/docs                           | 설정은 `tailwind.config`가 아니라 CSS의 `@theme`이다(`apps/web/src/index.css`)               |
| TanStack Query 5   | https://tanstack.com/query/latest/docs/framework/react | `queryOptions`, `select`, `MutationCache`, 무효화. 레포의 쓰는 법은 `backend-integration.md` |
| Zustand 5          | https://zustand.docs.pmnd.rs                           | 화면을 넘는 화면만의 값(`shared/stores`)                                                     |
| fetch-event-source | https://github.com/Azure/fetch-event-source            | 홈 실시간 SSE. `services/home/home-stream.ts`에서만 쓴다.                                    |

## 백엔드

| 무엇            | 어디                                              |
| --------------- | ------------------------------------------------- |
| Swagger         | `VITE_API_BASE_URL` 뒤에 `/swagger-ui/index.html` |
| API 문서와 코드 | https://github.com/usamgi/backend                 |
| 연동 규칙       | `.claude/rules/backend-integration.md`            |

## 브라우저 API (촬영)

| 무엇                 | 문서                                                                     |
| -------------------- | ------------------------------------------------------------------------ |
| 카메라 켜기          | https://developer.mozilla.org/docs/Web/API/MediaDevices/getUserMedia     |
| 한 장 잡기와 줄이기  | https://developer.mozilla.org/docs/Web/API/HTMLCanvasElement/toBlob      |
| 미리보기 URL         | https://developer.mozilla.org/docs/Web/API/URL/createObjectURL_static    |
| 모션 줄이기 설정     | https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion |
| 키보드, 포커스, ARIA | https://www.w3.org/WAI/ARIA/apg/patterns/                                |

## 앱 (`apps/mobile`)

웹뷰 셸과 카메라 권한을 만질 때만 본다. 작업 전에 `apps/mobile/AGENTS.md`를 먼저 따른다.

| 기술                 | 문서                                                                                       | 이 레포에서 볼 것                          |
| -------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------ |
| Expo SDK 58          | https://docs.expo.dev/versions/v58.0.0/                                                    | 문서 색인은 https://docs.expo.dev/llms.txt |
| Expo Router          | https://docs.expo.dev/router/introduction/                                                 | 라우트는 `apps/mobile/src/app/`            |
| react-native-webview | https://github.com/react-native-webview/react-native-webview/blob/master/docs/Reference.md | 미디어 권한, 인라인 재생                   |
| Expo SecureStore     | https://docs.expo.dev/versions/v58.0.0/sdk/securestore/                                    | 리프레시 토큰 보관                         |
| Uniwind              | https://docs.uniwind.dev                                                                   | RN 컴포넌트의 `className`                  |

## 디자인

| 무엇       | 어디                                 | 쓰는 법                                                                                |
| ---------- | ------------------------------------ | -------------------------------------------------------------------------------------- |
| 시안       | `CLAUDE.md`의 Figma 링크             | 화면을 시작할 때 Dev 모드 프레임 링크를 받는다.                                        |
| 프로토타입 | https://omica-home-policy.vercel.app | 디자이너가 만든 프로토타입이다. 생김새는 Figma를, 동작과 인터랙션, 모션은 여기를 본다. |
| 회의 결정  | 팀 회의 기록                         | 시안과 다르면 회의 결정이 앞선다.                                                      |

프로토타입은 바뀔 수 있으니 동작과 모션을 만들기 전에 다시 열어 확인하고, 읽은 값은 PR 본문에 적는다. 사이트의 코드를 그대로 가져오지 않고 값과 느낌만 옮긴다.
