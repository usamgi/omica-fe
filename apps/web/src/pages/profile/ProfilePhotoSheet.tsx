import { useRef, type ChangeEvent } from 'react';

import { BottomSheet, BottomSheetAction } from '@/shared/ui/bottom-sheet';

interface ProfilePhotoSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** 앨범이나 카메라로 사진을 골랐을 때. 고르다 취소하면 불리지 않습니다. */
  onPick: (photo: File) => void;
  onResetToDefault: () => void;
  /** 기기 카메라를 열 수 없는 데스크톱 브라우저에서만 넘깁니다. 있으면 "사진 찍기"가 파일 입력 대신 이것을 부릅니다. */
  onTakePhotoWithWebcam?: () => void;
}

/**
 * @description 프로필 사진을 앨범, 촬영, 기본 이미지 중 무엇으로 바꿀지 고르는 시트입니다.
 *
 * @remarks
 * 앨범과 촬영은 기기의 사진 고르기와 카메라를 파일 입력으로 엽니다. 누른 손길 안에서 열어야 브라우저가 막지 않아 바로 엽니다.
 * 시트는 사진을 고른 뒤에 닫습니다. iOS는 앨범 버튼 옆에 사진 보관함, 사진 찍기, 파일 선택 메뉴를 띄우는데, 먼저 닫으면 그 메뉴만 빈 화면에 남습니다. 고르다 취소하면 시트가 그대로 남아 다시 고를 수 있습니다. 데스크톱 브라우저는 `capture`를 무시하므로 "사진 찍기"는 `onTakePhotoWithWebcam`으로 웹캠 촬영 화면을 엽니다.
 */
export function ProfilePhotoSheet({
  isOpen,
  onClose,
  onPick,
  onResetToDefault,
  onTakePhotoWithWebcam,
}: ProfilePhotoSheetProps) {
  const albumInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const openPicker = (input: HTMLInputElement | null) => input?.click();
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.currentTarget.files?.[0];
    // 같은 사진을 다시 골라도 change가 오도록 비운다
    event.currentTarget.value = '';
    if (!photo) return;
    onClose();
    onPick(photo);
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
        <BottomSheetAction
          onClick={() => {
            if (!onTakePhotoWithWebcam) {
              openPicker(cameraInputRef.current);
              return;
            }
            onClose();
            onTakePhotoWithWebcam();
          }}
        >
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
