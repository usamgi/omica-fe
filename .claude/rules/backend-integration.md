---
paths:
  - 'apps/web/src/services/**'
  - 'apps/web/src/shared/api/**'
---

# 백엔드 API 연동

웹(`apps/web`)이 백엔드를 부르는 코드의 기준이다. 동작의 세부는 각 파일의 주석에 있고, 이 문서는 어디에 무엇을 두는지와 지킬 규칙만 적는다.

## 기준

| 무엇         | 어디                                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| Swagger      | `VITE_API_BASE_URL` 뒤에 `/swagger-ui/index.html`. 토큰을 넣고 직접 불러 실제 응답을 본다.                 |
| 백엔드 레포  | https://github.com/usamgi/backend. API 문서는 `demo/docs/api_doc_v1.md`. 문서와 코드가 다르면 코드가 맞다. |
| 웹 배포 주소 | https://usamgi-omica.vercel.app. 백엔드 CORS에 허용되어 있다.                                              |

백엔드는 자주 바뀐다. 연동을 시작하기 전에 백엔드 레포를 최신으로 받고 Swagger를 다시 연다.

## 백엔드의 약속

- 경로는 모두 `/api/v1` 아래다. `/auth/**`, `GET /invites/{code}`, `GET /missions/today/public` 말고는 `Authorization: Bearer {accessToken}`이 필요하다.
- 성공은 `{ success: true, data, message }`, 실패는 `{ success: false, code, message }`다. 삭제 성공은 `204`라 본문이 없다.
- 분기는 `code`로 한다. `message`는 바뀔 수 있는 사용자용 문구라 로직에 쓰지 않는다.
- 목록은 `{ content, page, size, totalElements, totalPages }`다. 회원, 방, 사진 id는 UUID 문자열이고 나머지 id는 숫자다.
- IP별 요청 제한(60초에 120번)이 있다. 같은 와이파이 사용자들이 나눠 쓰므로 폴링 간격을 넉넉히 잡는다.
- 사진 URL은 1시간짜리 서명 URL이다. 캐시에 오래 두면 이미지가 깨진다.
- 가입 대기 토큰으로 가입 완료 외의 API를 부르면 `403`이다.

## 구조

```
src/shared/api/             공통 클라이언트. 백엔드 주소를 아는 유일한 곳
├─ api-fetch.ts             apiFetch, ApiError, 토큰 재발급
├─ api-error-code.ts        백엔드 에러 코드 union
├─ error-message.ts         getErrorMessage, isRetryableError
├─ mutation-cache.ts        뮤테이션 실패 토스트를 띄우는 한 곳
├─ query-meta.d.ts          useMutation의 meta 타입
└─ query-client.ts          QueryClient와 기본 옵션
src/shared/auth/            토큰 보관함(localStorage), 세션 만료 안내
src/shared/ui/query-fallback/  조회 중과 조회 실패 안내
src/services/{domain}/      도메인마다 네 파일
├─ {domain}-types.ts        요청과 응답 타입(서버 모양 그대로)
├─ {domain}-services.ts     serv 함수. apiFetch를 부르는 유일한 자리
├─ queries.ts               queryKey와 queryOptions
└─ use-{무엇}.ts             화면이 쓰는 useQuery, useMutation 훅
src/pages/{화면}/{무엇}-mapper.ts   서버 모양을 화면 모양으로 바꾸는 순수 함수
```

- 도메인은 Swagger 태그를 따른다(`home`, `invites`, `members`, `missions`, `notices`, `notifications`, `photos`, `rooms`). 한 화면만 쓰는 API도 도메인 폴더에 둔다.
- 폴더는 복수, 파일 접두는 단수다(`photos/photo-services.ts`). `rooms`만 `rooms-services.ts`다.
- `apiFetch`를 거치지 않는 요청은 도메인 폴더에 따로 둔다(`photos/photo-storage.ts`, `home/home-stream.ts`).
- 화면 폴더는 `apiFetch`를 가져오지 않는다. 가져와도 되는 것은 `code`로 실패를 가를 때의 `ApiError`와, 문구와 버튼을 고를 때의 `getErrorMessage`, `isRetryableError`뿐이다.

## 공통 클라이언트

- 경로는 서비스 파일이 `/api/v1`부터 다 적는다. Swagger 경로로 바로 검색되게 하려는 것이다.
- 기준 주소는 `VITE_API_BASE_URL`이다. `VITE_` 값은 번들에 실리므로 비밀 값을 넣지 않는다.
- 로그인 전 요청만 `auth: false`를 준다. 나머지는 토큰을 붙이고 401이면 재발급 후 한 번 다시 보낸다.
- `queryFn`이 받은 `signal`을 넘긴다. 화면을 떠나면 요청이 끊긴다.
- 백엔드 에러는 모두 `apiFetch`에서 `ApiError`가 된다. 서버에 닿지 못하면 `NETWORK_ERROR`, 본문에 코드가 없으면 `UNKNOWN`이다.
- `api-error-code.ts`는 백엔드 `ErrorCode.java`를 기준으로 옮긴다. API 문서보다 코드에 값이 많다. 백엔드를 받을 때마다 비교한다.
- 토큰(`tokenStorage`)은 화면과 서비스가 직접 읽지 않는다. 예외는 `apiFetch`를 거치지 않는 `home-stream.ts`뿐이다.
- 로그인이 끝났을 때의 안내와 이동은 `SessionExpiredRedirect` 한 곳이 한다. 화면이 401을 따로 처리하지 않는다.
- 응답 검증(zod)은 아직 하지 않는다. 서버 모양 때문에 화면이 깨지는 일이 생기면 그때 경계에 더한다.

## 도메인 네 파일

### types

- Swagger DTO에서 쓰는 필드만 손으로 옮긴다. 이름은 `Dto`를 뺀다(`HomeBoardResponseDto` → `HomeBoardResponse`).
- 객체는 `interface`, 정해진 문자열은 union이다. 화면 모양 타입은 두지 않는다.
- 주석은 `null`이 오는 때처럼 서버가 정한 함정에만 단다.

### services

- 함수 이름은 `serv`로 시작한다(`servFetchHomeBoard`, `servCreatePhoto`). 서버 모양을 그대로 돌려주고 상태와 React를 갖지 않는다.
- 주석에 화면이 갈라 처리해야 하는 코드를 `@throws`로 적는다.

```ts
/**
 * @description 오늘 미션 사진을 등록하고 고른 방에 올립니다.
 * @throws {ApiError} `MISSION_NOT_TODAY`는 자정이 지났을 때, `NOT_ROOM_MEMBER`는 그 사이 방을 나갔을 때입니다.
 */
export function servCreatePhoto(body: PhotoCreateRequest) {
  return apiFetch<PhotoCreateResponse>('/api/v1/photos', { method: 'POST', body });
}
```

### queries

- 키는 이 파일에서만 정한다. 첫 칸은 도메인 이름이다(`['rooms', 'list']`, `['photos', 'day', roomId, date]`). 도메인 단위로 무효화하기 쉽다.
- `staleTime`을 바꾸면 왜 그 값인지 주석을 단다. 기본값은 `query-client.ts`에 있다.
- 사진 URL이 담긴 쿼리는 `...PHOTO_URL_CACHE`(`services/photo-url-cache.ts`)를 펼쳐 넣는다. 서명 URL이 만료되기 전에 다시 받게 한다.

### use 훅

- 조회 훅은 `useQuery` 결과를 그대로 돌려주고, 화면 모양이 다르면 `select`를 인자로 받는다(`useHomeBoard(select)`). 화면이 `isPending`, `error`, `refetch`로 직접 그린다.
- 실패해도 화면을 막지 않는 값만 값으로 돌려주고 기본값을 주석에 적는다(`useHasUnreadNotification`은 실패하면 `false`).
- 뮤테이션이 성공하면 영향받는 쿼리를 무효화한다. 사진을 보내면 `['home']`, `['rooms']`, `['photos']`다.
- 낙관적 업데이트는 누르자마자 보여야 하는 동작만 한다(`useRoomFavorite`). 사진 등록은 하지 않는다.
- 훅의 `onError`에서 토스트를 띄우지 않는다. 캐시 되돌리기, 다른 쿼리 다시 읽기만 둔다.
- 화면은 `mutateAsync`와 `try-catch` 대신 `mutate`와 `onSuccess`를 쓴다.

## 매퍼

- `pages/{화면}/` 안의 `{무엇}-mapper.ts`가 서버 모양을 화면 모양으로 바꾼다. 순수 함수이고 테스트를 붙인다.
- 훅의 `select`에서 부른다. 컴포넌트 안에서 바꾸지 않는다.
- 화면은 서버 필드 이름을 모른다. 서버가 바뀌면 매퍼와 types만 고친다. 서버에 맞추려고 화면 타입을 바꾸지 않는다.
- 화면의 가짜 데이터(`pages/{화면}/mock/`)는 화면 하나씩 실제 훅으로 바꾼다. 테스트나 개발 패널이 쓰면 남기고, 아무도 안 쓰면 지운다.

## 상태를 어디에 두는가

| 종류                    | 두는 곳                        |
| ----------------------- | ------------------------------ |
| 서버에서 읽은 값        | TanStack Query 캐시            |
| 화면을 넘는 화면만의 값 | Zustand(`shared/stores`)       |
| 한 화면 안의 값         | 컴포넌트 state                 |
| 토큰                    | `shared/auth/token-storage.ts` |

서버 값을 Zustand에 넣지 않는다. `useEffect`에서 직접 부르지 않고 `useQuery`를 쓴다.

## 실시간

- 친구 사진 실시간은 SSE(`GET /api/v1/home/stream`) 하나다. 라이브러리(`@microsoft/fetch-event-source`)는 `home-stream.ts`에서만 가져오고, 연결은 `usePhotoStream`이 연다. 홈(`useHomeRealtime`)과 그룹(`useRoomRealtime`)이 함께 쓴다.
- 이벤트는 "새 사진이 있다"는 신호로만 쓰고 내용은 다시 읽어 받는다. 홈은 `home/board?since=`로 받아 캐시에 합치고, 그룹은 그 그룹의 쿼리를 무효화한다.
- 사진이 지워지면(`photo-removed`, `DELETED`) 홈은 보드 전체를 다시 읽는다. `since`로는 지운 것을 알 수 없다.

## 사진 올리기

1. `POST /api/v1/photos/upload-url`로 원본과 썸네일의 업로드 주소와 `objectKey`를 받는다. 주소는 10분짜리다.
2. 두 주소에 동시에 `PUT`한다. 저장소 주소라 `apiFetch`를 거치지 않고 `Authorization`을 붙이지 않는다.
3. `POST /api/v1/photos`로 등록한다.

- 세 단계를 뮤테이션 하나(`useSendTodayPhoto`)로 묶는다. 2번이 실패하면 1번부터 다시 한다.
- 크기와 형식(원본 JPEG 2 MiB, 썸네일 512 KiB 이하)은 보내기 전에 브라우저에서 확인한다.

## 에러 처리

| 에러가 난 곳                 | 처리하는 곳                        | 사용자에게                   |
| ---------------------------- | ---------------------------------- | ---------------------------- |
| 조회(`useQuery`)             | 그 화면, `QueryFallback`           | 그 자리의 안내와 "다시 시도" |
| 동작(`useMutation`)          | `MutationCache.onError` 한 곳      | 토스트. 입력은 그대로 둔다.  |
| 401                          | 공통 클라이언트와 로그인 쪽        | 토스트 없음                  |
| 브라우저 API(카메라, canvas) | 그 자리의 `try-catch`              | 상황마다                     |
| 렌더 중 버그                 | 앱 전체 ErrorBoundary는 아직 없다. |                              |

- 문구는 `getErrorMessage` 하나가 정한다. 화면이 꼭 다르게 말해야 하는 코드만 `ERROR_MESSAGES`에 더하고, 나머지는 서버 문구를 쓴다. 5xx와 `UNKNOWN`은 기본 문구라 서버 사정이 새지 않는다.
- 문구는 `-요`체로 쓰고 온점을 찍지 않는다.
- 우리 코드가 미리 막을 수 있는 실패(사진 크기 등)는 에러로 던지지 않고 보내기 전에 화면에서 알린다.
- 동작마다 실패 문구를 바꾸고 싶으면 `meta.fallbackMessage`를, 토스트를 끄려면 `meta.isSilent`를 쓴다.
- 조회 실패는 `data`가 없을 때만 `QueryFallback`으로 바꾼다. 다시 읽기가 실패해도 보던 화면을 지우지 않는다. 빈 상태 분기는 그 뒤에 둔다.
- 화면이 실패를 다르게 그려야 하면 `ApiError`의 `code`로 가른 뒤 나머지를 `QueryFallback`에 넘긴다(`pages/groups/room-error.ts`).
- 조회와 동작에는 `try-catch`를 쓰지 않는다. TanStack Query가 받는다.

## 테스트

- 공통 클라이언트는 `fetch`를 `vi.stubGlobal`로 바꿔 시험한다. MSW는 넣지 않는다.
- 매퍼와 `getErrorMessage`, `isRetryableError`는 순수 함수 테스트다. 응답 예시는 Swagger에서 실제로 받은 값을 줄여 쓴다.
- `serv` 함수는 `apiFetch`를 감싸기만 하면 따로 테스트하지 않는다.

## 새 API를 붙일 때

1. Swagger에서 경로, 요청, 응답, 오류 코드를 확인하고 한 번 불러 본다.
2. 쓰는 필드만 types에 옮긴다.
3. services에 `serv` 함수를 쓰고 갈라야 할 코드를 `@throws`에 적는다.
4. 읽기면 queries에 키를, 쓰기면 무효화할 키를 정한다.
5. use 훅을 쓰고 필요하면 매퍼를 거친다.
6. 로딩, 실패, 빈 상태를 붙이고 가짜 데이터를 걷어 낸다.
