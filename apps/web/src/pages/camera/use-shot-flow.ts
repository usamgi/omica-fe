import { useState } from 'react';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';

import { useShot } from './use-shot';

/** 찍은 뒤의 단계. 한마디를 다는 프리뷰와 그룹을 고르는 공유입니다. */
export type ShotStep = 'preview' | 'share';

/**
 * @description 찍은 사진, 한마디, 찍은 뒤의 단계를 함께 다룹니다.
 *
 * @remarks
 * 다시 찍으면 사진과 한마디를 버리고 프리뷰 단계로 되돌립니다. 공유에서 프리뷰로 돌아가도 사진과 한마디는 남습니다. 프리뷰와 공유 사이는 홈과 촬영 사이와 같은 화면 전환으로 오갑니다.
 * @returns 사진 `shot`, 한마디 `caption`, 단계 `step`과 단계를 바꾸는 함수들
 * @internal
 */
export function useShotFlow() {
  const { shot, replaceShot } = useShot();
  const [caption, setCaption] = useState('');
  const [step, setStep] = useState<ShotStep>('preview');

  function retake() {
    startScreenTransition('back', () => {
      replaceShot(null);
      setCaption('');
      setStep('preview');
    });
  }

  function finishCaption(trimmed: string) {
    startScreenTransition('forward', () => {
      setCaption(trimmed);
      setStep('share');
    });
  }

  return {
    shot,
    caption,
    step,
    capture: replaceShot,
    setCaption,
    retake,
    finishCaption,
    backToPreview: () => startScreenTransition('back', () => setStep('preview')),
  };
}
