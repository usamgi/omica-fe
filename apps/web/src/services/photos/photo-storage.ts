import { ApiError } from '@/shared/api/api-fetch';

/** 사진 한 장(보통 1 MB 안쪽)을 느린 모바일 망에서 올리는 시간을 넉넉히 잡았습니다. */
const UPLOAD_TIMEOUT_MS = 30_000;

/**
 * @description 받은 저장소 주소에 파일을 `PUT`으로 올립니다.
 *
 * @remarks
 * 저장소 주소라 `apiFetch`를 거치지 않고 토큰도 붙이지 않습니다.
 * @throws {ApiError} 연결 실패와 시간 초과는 `NETWORK_ERROR`, 저장소가 거절하면 그 상태와 `UNKNOWN`
 * @public
 */
export async function uploadToStorage(uploadUrl: string, file: Blob) {
  let response: Response;
  try {
    response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
      signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
    });
  } catch {
    throw new ApiError(0, '', { code: 'NETWORK_ERROR' });
  }

  if (!response.ok) throw new ApiError(response.status, '', { code: 'UNKNOWN' });
}
