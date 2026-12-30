import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-fetch';

import { servCreatePhoto, servCreateUploadUrl } from './photo-services';
import { uploadToStorage } from './photo-storage';

/** 서버는 확장자만 보고 이름은 키에 쓰지 않습니다. 찍은 사진은 늘 JPEG입니다. */
const PHOTO_FILE_NAME = 'photo.jpg';
const PHOTO_CONTENT_TYPE = 'image/jpeg';

/** 오늘 사진 보내기에 넘기는 값 */
export interface SendTodayPhotoInput {
  /** 찍은 JPEG 원본 */
  photo: Blob;
  /** 원본으로 만든 JPEG 썸네일 */
  thumbnail: Blob;
  dailyMissionId: number;
  roomIds: string[];
  caption: string;
  /** 저장소에 다 올리기 전까지 보내기를 끊는 신호. 등록 요청은 서버에 이미 닿았을 수 있어 끊지 않습니다. */
  signal: AbortSignal;
  /** 등록 요청을 보내기 직전에 불립니다. 이때부터는 `signal`로 취소할 수 없습니다. */
  onRegister: () => void;
}

async function sendTodayPhoto({
  photo,
  thumbnail,
  dailyMissionId,
  roomIds,
  caption,
  signal,
  onRegister,
}: SendTodayPhotoInput) {
  const targets = await servCreateUploadUrl(
    {
      fileName: PHOTO_FILE_NAME,
      contentType: PHOTO_CONTENT_TYPE,
      fileSizeBytes: photo.size,
      thumbnailSizeBytes: thumbnail.size,
    },
    signal,
  );

  await Promise.all([
    uploadToStorage(targets.original.uploadUrl, photo, signal),
    uploadToStorage(targets.thumbnail.uploadUrl, thumbnail, signal),
  ]);

  signal.throwIfAborted();
  onRegister();

  return servCreatePhoto({
    dailyMissionId,
    originalObjectKey: targets.original.objectKey,
    thumbnailObjectKey: targets.thumbnail.objectKey,
    roomIds,
    caption,
  });
}

/**
 * @description 오늘 사진을 업로드 주소 받기, 저장소에 올리기, 등록 차례로 보냅니다.
 *
 * @remarks
 * 성공하면 홈 보드, 그룹 목록, 그룹 사진(잠긴 사진이 열리도록)을 다시 읽습니다. 그 사이 방을 나갔거나 다른 기기에서 보내 실패하면 그룹 목록을 다시 읽어 다음 시도가 맞는 그룹으로 가게 하고, 자정이 지나 실패하면 다시 찍을 때 새 키워드가 보이도록 오늘 미션을 다시 읽습니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useSendTodayPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendTodayPhoto,
    meta: { fallbackMessage: '보내지 못했어요. 다시 시도해 주세요' },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      void queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
    onError: (error) => {
      if (!(error instanceof ApiError)) return;

      if (error.code === 'MISSION_NOT_TODAY') {
        void queryClient.invalidateQueries({ queryKey: ['missions'] });
      }
      if (error.code === 'NOT_ROOM_MEMBER' || error.code === 'PHOTO_ALREADY_SENT') {
        void queryClient.invalidateQueries({ queryKey: ['rooms'] });
      }
    },
  });
}
