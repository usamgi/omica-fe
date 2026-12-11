/**
 * @description 사진 서명 URL이 담긴 쿼리에 함께 두는 다시 읽기 간격과 보관 시간
 *
 * @remarks
 * 보고 있는 동안 20분마다 다시 받고 떠난 뒤 30분까지만 두어, 캐시의 주소는 많아야 50분 된 것이라 서명 URL의 최소 수명(1시간) 안에 듭니다. `gcTime`은 받은 때가 아니라 떠난 때부터 세서 혼자서는 데이터 나이를 막지 못하므로 둘을 함께 둡니다.
 * @public
 */
export const PHOTO_URL_CACHE = {
  refetchInterval: 20 * 60_000,
  gcTime: 30 * 60_000,
} as const;
