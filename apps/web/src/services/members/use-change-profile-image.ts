import { useMutation, useQueryClient } from '@tanstack/react-query';

import { uploadToStorage } from '@/services/photos/photo-storage';

import { servCreateProfileImageUploadUrl, servUpdateProfileImage } from './member-services';
import { membersQueries } from './queries';

/** 서버는 확장자만 보고 이름은 키에 쓰지 않습니다. 자른 사진은 늘 JPEG입니다. */
const PROFILE_IMAGE_FILE_NAME = 'profile.jpg';

/** 올릴 사진을 만드는 함수. 사진을 자르다 실패해도 같은 실패 토스트로 알리도록 뮤테이션 안에서 부릅니다. */
type MakePhoto = () => Promise<Blob>;

async function changeProfileImage(makePhoto: MakePhoto) {
  const photo = await makePhoto();
  const { uploadUrl, objectKey } = await servCreateProfileImageUploadUrl({
    fileName: PROFILE_IMAGE_FILE_NAME,
    contentType: photo.type,
    fileSizeBytes: photo.size,
  });
  await uploadToStorage(uploadUrl, photo);

  return servUpdateProfileImage(objectKey);
}

/**
 * @description 사진을 만들고 업로드 주소 받기, 저장소에 올리기, 저장 차례로 보내 프로필 사진을 바꿉니다.
 *
 * @remarks 저장되면 내 정보 캐시의 프로필 사진을 바로 바꿔, 프로필로 돌아가면 다시 읽지 않아도 보입니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useChangeProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeProfileImage,
    onSuccess: ({ profileImageUrl }) => {
      queryClient.setQueryData(
        membersQueries.me().queryKey,
        (info) => info && { ...info, profileImageUrl },
      );
    },
    meta: { fallbackMessage: '사진을 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}
