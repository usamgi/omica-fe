import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { CameraHeader } from './CameraHeader';
import { CameraView } from './camera-view';
import { MOCK_TODAY_WORD } from './mock/camera';

/** 프리뷰 화면이 아직 없어 찍은 뒤 띄우는 안내입니다. 2단계에서 프리뷰로 바꿉니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 촬영 화면
 *
 * @remarks
 * 탭 바 없이 화면 전체를 씁니다. 서버가 붙기 전에는 오늘의 단어를 가짜 값으로 씁니다.
 * @internal
 * @name CameraPage
 */
export function CameraPage() {
  const navigate = useTransitionNavigate();
  const showToast = useToast();

  return (
    <main className="flex h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]">
      <CameraHeader word={MOCK_TODAY_WORD} onBack={() => navigate('/home', 'back')} />
      <CameraView onCapture={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })} />
    </main>
  );
}
