import { useMutation } from '@tanstack/react-query';

import { servCreateReport } from './report-services';

/**
 * @description 사진이나 댓글, 채팅 메시지를 신고합니다.
 *
 * @remarks 사진 상세는 실패를 사진 위 토스트로 알리므로 화면 아래 공통 토스트는 띄우지 않습니다(`isSilent`). 부르는 화면이 `onError`로 알립니다.
 * @public
 */
export function useReport() {
  return useMutation({ mutationFn: servCreateReport, meta: { isSilent: true } });
}
