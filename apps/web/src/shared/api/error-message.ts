import type { ApiErrorCode } from './api-error-code';
import { ApiError } from './api-fetch';

/** 원문을 보이지 않을 때 쓰는 문구 */
export const DEFAULT_ERROR_MESSAGE = '문제가 생겼어요. 잠시 후 다시 시도해 주세요';

/** 서버가 거절했을 때와 화면이 요청 전에 막을 때 함께 씁니다. */
export const LAST_SOCIAL_ACCOUNT_MESSAGE = '마지막 남은 로그인 계정은 해제할 수 없어요';

/** 서버 문구 대신 화면이 정한 문구를 쓰는 코드. 화면이 꼭 다르게 말해야 하는 것만 둡니다. 나머지 4xx는 서버 문구를 씁니다. */
const ERROR_MESSAGES: Partial<Record<ApiErrorCode, string>> = {
  NETWORK_ERROR: '연결이 불안정해요. 다시 시도해 주세요',
  RATE_LIMIT_EXCEEDED: '잠시 후 다시 시도해 주세요',
  MISSION_NOT_TODAY: '날짜가 바뀌었어요. 오늘의 키워드로 다시 찍어 주세요',
  PHOTO_ALREADY_SENT: '이미 사진을 보낸 그룹이 있어요',
  NOT_ROOM_MEMBER: '그룹이 바뀌었어요. 다시 골라주세요',
  LAST_SOCIAL_ACCOUNT: LAST_SOCIAL_ACCOUNT_MESSAGE,
};

const TOO_MANY_REQUESTS_STATUS = 429;
const SERVER_ERROR_STATUS = 500;

/**
 * @description 에러를 토스트나 안내에 보일 한 줄 문구로 바꿉니다.
 *
 * @remarks
 * 정해 둔 코드는 그 문구, 서버 오류(5xx)와 코드가 없는 응답(`UNKNOWN`)은 기본 문구, 나머지는 서버가 준 사용자용 문구입니다. `ApiError`가 아닌 에러(`TypeError` 등)도 기본 문구라 영어 원문이 새지 않습니다.
 * @public
 */
export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return DEFAULT_ERROR_MESSAGE;

  const mapped = ERROR_MESSAGES[error.code];
  if (mapped) return mapped;

  const isHidden = error.status >= SERVER_ERROR_STATUS || error.code === 'UNKNOWN';

  return isHidden || !error.message ? DEFAULT_ERROR_MESSAGE : error.message;
}

/**
 * @description 다시 해 보면 될 수도 있는 에러인지 알려 줍니다.
 *
 * @remarks
 * 서버에 닿지 못함, 요청 제한(429), 서버 오류(5xx)만 `true`입니다. 쿼리 재시도와 "다시 시도" 버튼을 보일지에 함께 씁니다.
 * @public
 */
export function isRetryableError(error: unknown) {
  if (!(error instanceof ApiError)) return false;

  return (
    error.code === 'NETWORK_ERROR' ||
    error.status === TOO_MANY_REQUESTS_STATUS ||
    error.status >= SERVER_ERROR_STATUS
  );
}
