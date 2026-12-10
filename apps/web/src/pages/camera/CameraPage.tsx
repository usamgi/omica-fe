import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useTodayShotStore } from '@/shared/stores/today-shot';

import { CameraHeader } from './CameraHeader';
import { CameraView } from './camera-view';
import { MOCK_TODAY_WORD } from './mock/camera';
import { PhotoPreview } from './photo-preview';
import { ShareStep } from './share-step';
import { useShotFlow } from './use-shot-flow';

/**
 * @description 촬영 화면. 카메라로 찍고, 한마디를 달고, 공유할 그룹을 골라 보냅니다.
 *
 * @remarks
 * 탭 바 없이 화면 전체를 씁니다. 단계가 바뀌어도 주소는 그대로입니다. 보내면 사진을 `today-shot` 스토어에 넘기고 홈으로 갑니다.
 * @internal
 * @name CameraPage
 */
export function CameraPage() {
  const navigate = useTransitionNavigate();
  const sendShot = useTodayShotStore((state) => state.send);
  const flow = useShotFlow();
  const { shot, caption } = flow;

  function finishSending(groupIds: string[]) {
    if (!shot) return;

    sendShot(shot.photo, caption, groupIds);
    navigate('/home', 'back');
  }

  if (shot && flow.step === 'share') {
    return (
      <main className="relative flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <ShareStep
          photoUrl={shot.url}
          caption={caption}
          onBack={flow.backToPreview}
          onRetake={flow.retake}
          onSent={finishSending}
        />
      </main>
    );
  }

  return (
    <main className="relative flex h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]">
      <CameraHeader
        word={MOCK_TODAY_WORD}
        isOverPhoto={shot !== null}
        onBack={shot ? flow.retake : () => navigate('/home', 'back')}
      />
      {shot ? (
        <PhotoPreview
          photoUrl={shot.url}
          caption={caption}
          onCaptionChange={flow.setCaption}
          onDone={flow.finishCaption}
        />
      ) : (
        <CameraView onCapture={flow.capture} />
      )}
    </main>
  );
}
