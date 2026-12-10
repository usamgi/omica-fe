import { useState } from 'react';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { CameraHeader } from './CameraHeader';
import { CameraView } from './camera-view';
import { MOCK_TODAY_WORD } from './mock/camera';
import { PhotoPreview } from './photo-preview';
import { useShot } from './use-shot';

/** 공유 화면이 아직 없어 한마디를 마친 뒤 띄우는 안내입니다. 3단계에서 공유 화면으로 바꿉니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 촬영 화면. 카메라로 찍고, 찍은 사진에 한마디를 답니다.
 *
 * @remarks
 * 탭 바 없이 화면 전체를 씁니다. 찍으면 카메라가 꺼지고 프리뷰가 나오며, 뒤로 가기를 누르면 사진과 한마디를 버리고 카메라로 돌아갑니다. 서버가 붙기 전에는 오늘의 단어를 가짜 값으로 씁니다.
 * @internal
 * @name CameraPage
 */
export function CameraPage() {
  const navigate = useTransitionNavigate();
  const showToast = useToast();
  const { shot, replaceShot } = useShot();
  const [caption, setCaption] = useState('');

  function retake() {
    replaceShot(null);
    setCaption('');
  }

  function finishCaption(trimmed: string) {
    setCaption(trimmed);
    showToast(NOT_READY_MESSAGE, { hasCheck: false });
  }

  return (
    <main className="relative flex h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]">
      <CameraHeader
        word={MOCK_TODAY_WORD}
        isOverPhoto={shot !== null}
        onBack={shot ? retake : () => navigate('/home', 'back')}
      />
      {shot ? (
        <PhotoPreview
          photoUrl={shot.url}
          caption={caption}
          onCaptionChange={setCaption}
          onDone={finishCaption}
        />
      ) : (
        <CameraView onCapture={replaceShot} />
      )}
    </main>
  );
}
