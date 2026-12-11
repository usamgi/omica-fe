import { useRef, type ChangeEvent } from 'react';

import { BottomSheet, BottomSheetAction } from '@/shared/ui/bottom-sheet';

interface ProfilePhotoSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** 앨범이나 카메라로 사진을 골랐을 때. 고르다 취소하면 불리지 않습니다. */
  onPick: (photo: File) => void;
  onResetToDefault: () => void;
}

/**
 * @description 프로필 사진을 앨범, 촬영, 기본 이미지 중 무엇으로 바꿀지 고르는 시트입니다.
 *
 * @remarks
 * 앨범과 촬영은 기기의 사진 고르기와 카메라를 파일 입력으로 엽니다. 누른 손길 안에서 열어야 브라우저가 막지 않아 시트를 닫으며 바로 엽니다.
 * 입력은 시트 밖에 두어 시트가 닫혀도 고른 사진을 받습니다.
 */
export function ProfilePhotoSheet({
  isOpen,
  onClose,
  onPick,
  onResetToDefault,
}: ProfilePhotoSheetProps) {
  const albumInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const openPicker = (input: HTMLInputElement | null) => {
    onClose();
    input?.click();
  };
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.currentTarget.files?.[0];
    // 같은 사진을 다시 골라도 change가 오도록 비운다
    event.currentTarget.value = '';
    if (photo) onPick(photo);
  };

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="프로필 사진을 바꿔요"
        description="고른 사진은 원 안에 맞춰 잘라요"
      >
        <BottomSheetAction onClick={() => openPicker(albumInputRef.current)}>
          앨범에서 선택
        </BottomSheetAction>
        <BottomSheetAction onClick={() => openPicker(cameraInputRef.current)}>
          사진 찍기
        </BottomSheetAction>
        <BottomSheetAction
          onClick={() => {
            onClose();
            onResetToDefault();
          }}
          isDanger
        >
          기본 이미지로 변경
        </BottomSheetAction>
      </BottomSheet>
      <input
        ref={albumInputRef}
        type="file"
        accept="image/*"
        aria-label="앨범에서 고를 사진"
        hidden
        onChange={pick}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        aria-label="찍을 사진"
        hidden
        onChange={pick}
      />
    </>
  );
}
