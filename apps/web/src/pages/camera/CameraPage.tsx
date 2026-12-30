import { useNavigate } from 'react-router';

import { useTodayMission } from '@/services/missions/use-today-mission';
import { useMyRooms } from '@/services/rooms/use-my-rooms';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useStatusBarStyle } from '@/shared/lib/use-status-bar-style';
import { useTodayShotStore } from '@/shared/stores/today-shot';

import { CameraHeader } from './CameraHeader';
import { CameraView } from './camera-view';
import { PhotoPreview } from './photo-preview';
import { ShareStep, toGroupSections } from './share-step';
import { useMidnightMissionRefresh } from './use-midnight-mission-refresh';
import { useShotFlow } from './use-shot-flow';

/**
 * @description 촬영 화면. 카메라로 찍고, 한마디를 달고, 공유할 그룹을 골라 보냅니다.
 *
 * @remarks
 * 들어오면 공유 단계에서 쓸 내 그룹을 미리 읽고(저장된 목록이 오래됐으면 새로 읽습니다), 오늘의 단어를 기다리지 않고 카메라를 켭니다. 단계가 바뀌어도 주소는 그대로입니다. 보내면 사진을 `today-shot` 스토어에 넘기고, 뒤로 가기로 다시 들어오지 않게 촬영의 기록을 홈으로 바꿔 끼웁니다.
 * @internal
 * @name CameraPage
 */
export function CameraPage() {
  const navigate = useNavigate();
  const goBack = useGoBack('/home', { hasTransition: true });
  const sendShot = useTodayShotStore((state) => state.send);
  const { data: mission } = useTodayMission();
  const flow = useShotFlow(mission);
  const { shot, shotMission, caption } = flow;
  const isShareStep = shot !== null && flow.step === 'share';

  useMidnightMissionRefresh();
  useMyRooms(toGroupSections);
  useStatusBarStyle(isShareStep ? 'dark' : 'light');

  function finishSending(groupIds: string[], sentAt: number) {
    if (!shot) return;

    sendShot(shot.photo, caption, groupIds, sentAt);
    startScreenTransition('back', () => void navigate('/home', { replace: true }));
  }

  if (isShareStep) {
    return (
      <main className="relative flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <ShareStep
          shot={shot}
          caption={caption}
          dailyMissionId={shotMission?.dailyMissionId ?? null}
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
        word={(shot ? shotMission : mission)?.word ?? null}
        isOverPhoto={shot !== null}
        onBack={shot ? flow.retake : goBack}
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
