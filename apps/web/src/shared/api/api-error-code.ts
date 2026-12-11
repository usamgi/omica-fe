/** 백엔드 `ErrorCode.java`의 코드. 2026-12-11 기준 32개이고, 백엔드를 받을 때마다 비교합니다. */
export type BackendErrorCode =
  | 'INVALID_INPUT_FORMAT'
  | 'INVALID_INPUT_VALUE'
  | 'MISSING_PARAMETER'
  | 'PAYLOAD_TOO_LARGE'
  | 'AUTHENTICATION_REQUIRED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_TOKEN'
  | 'FORBIDDEN'
  | 'RESOURCE_NOT_FOUND'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'RESOURCE_ALREADY_EXISTS'
  | 'ROOM_FULL'
  | 'TERMS_REQUIRED'
  | 'NICKNAME_INVALID'
  | 'MISSION_NOT_TODAY'
  | 'SOCIAL_LINK_FAILED'
  | 'CALENDAR_OUT_OF_RANGE'
  | 'REJOIN_BLOCKED'
  | 'PHOTO_LOCKED'
  | 'NOT_ROOM_MEMBER'
  | 'BEFORE_JOINED'
  | 'SHARE_LOCKED'
  | 'BLOCKED_MEMBER'
  | 'INVITE_INVALID'
  | 'PHOTO_DELETED'
  | 'SOCIAL_ALREADY_LINKED'
  | 'LAST_SOCIAL_ACCOUNT'
  | 'ALREADY_JOINED'
  | 'REACTION_LIMIT_EXCEEDED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'DEPENDENCY_UNAVAILABLE'
  | 'INTERNAL_SERVER_ERROR';

/**
 * @description 실패를 가르는 코드
 *
 * @remarks
 * 백엔드 코드에 둘을 더했습니다. `NETWORK_ERROR`는 서버에 닿지 못했거나 시간이 지났을 때, `UNKNOWN`은 응답 본문에 코드가 없을 때(게이트웨이의 HTML 오류 등)입니다. 서버가 목록에 없는 새 코드를 보내도 값은 그대로 담깁니다.
 * @public
 */
export type ApiErrorCode = BackendErrorCode | 'NETWORK_ERROR' | 'UNKNOWN';
