import { useQueryClient } from '@tanstack/react-query';

import { photoQueries } from '@/services/photos/queries';
import { ApiError } from '@/shared/api/api-fetch';
import { getErrorMessage } from '@/shared/api/error-message';
import { toDayKey } from '@/shared/lib/date';
import { useToast } from '@/shared/ui/toast';

import { DELETED_PHOTO_MESSAGE, groupPhotoPath } from './notification-target';

const NOT_FOUND_STATUS = 404;

/**
 * @description 그룹 사진 상세를 여는 함수를 돌려줍니다. 사진을 읽어 올린 날짜를 알아낸 뒤 `go`로 그 주소에 갑니다.
 *
 * @remarks 사진이 지워졌으면 "삭제된 사진이에요"를, 그 밖의 실패는 에러 문구를 토스트로 띄우고 이동하지 않습니다.
 * @param go 주소로 이동하는 함수. 알림 화면은 전환 효과가 있는 이동을, 푸시는 그냥 이동을 넘깁니다.
 * @internal
 */
export function useOpenGroupPhoto(go: (path: string) => void) {
  const queryClient = useQueryClient();
  const showToast = useToast();

  return (roomId: string, photoId: string) => {
    queryClient
      .fetchQuery(photoQueries.detail(roomId, photoId))
      .then((photo) => go(groupPhotoPath(roomId, toDayKey(new Date(photo.uploadedAt)), photoId)))
      .catch((error: unknown) =>
        showToast(
          error instanceof ApiError && error.status === NOT_FOUND_STATUS
            ? DELETED_PHOTO_MESSAGE
            : getErrorMessage(error),
          { hasCheck: false },
        ),
      );
  };
}
