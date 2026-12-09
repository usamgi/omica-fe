import { BottomSheet, BottomSheetAction } from '@/shared/ui/bottom-sheet';

export type ProfilePhotoAction = 'album' | 'camera' | 'default';

interface ProfilePhotoSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (action: ProfilePhotoAction) => void;
}

/** 프로필 사진을 앨범, 촬영, 기본 이미지 중 무엇으로 바꿀지 고르는 시트입니다. */
export function ProfilePhotoSheet({ isOpen, onClose, onSelect }: ProfilePhotoSheetProps) {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="프로필 사진을 바꿔요"
      description="고른 사진은 원 안에 맞춰 잘라요"
    >
      <BottomSheetAction onClick={() => onSelect('album')}>앨범에서 선택</BottomSheetAction>
      <BottomSheetAction onClick={() => onSelect('camera')}>사진 찍기</BottomSheetAction>
      <BottomSheetAction onClick={() => onSelect('default')} isDanger>
        기본 이미지로 변경
      </BottomSheetAction>
    </BottomSheet>
  );
}
