import { useState } from 'react';

import type { MissionResponse } from '@/services/missions/mission-types';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';

import { useShot } from './use-shot';

/** 찍은 뒤의 단계. 한마디를 다는 프리뷰와 그룹을 고르는 공유입니다. */
export type ShotStep = 'preview' | 'share';

/**
 * @description 찍은 사진과 그 사진의 미션, 한마디, 찍은 뒤의 단계를 함께 다룹니다.
 *
 * @remarks
 * 사진의 미션은 찍을 때의 것(아직 못 받았으면 처음 받은 것)이고, 다시 찍기 전에는 `todayMission`이 바뀌어도 그대로입니다. 따라 바꾸면 자정 전에 찍은 사진이 다음 날 키워드로 보내집니다. 다시 찍으면 사진, 미션, 한마디를 버리고, 공유에서 프리뷰로 돌아가면 그대로 둡니다.
 * @param todayMission 지금 오늘 미션. 아직 못 읽었으면 `undefined`입니다.
 * @returns 사진 `shot`, 사진의 미션 `shotMission`(없으면 `null`), 한마디 `caption`, 단계 `step`과 단계를 바꾸는 함수들
 * @internal
 */
export function useShotFlow(todayMission: MissionResponse | undefined) {
  const { shot, replaceShot } = useShot();
  const [shotMission, setShotMission] = useState<MissionResponse | null>(null);
  const [caption, setCaption] = useState('');
  const [step, setStep] = useState<ShotStep>('preview');
  if (shot && !shotMission && todayMission) setShotMission(todayMission);

  function retake() {
    startScreenTransition('back', () => {
      replaceShot(null);
      setShotMission(null);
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
    shotMission,
    caption,
    step,
    capture: replaceShot,
    setCaption,
    retake,
    finishCaption,
    backToPreview: () => startScreenTransition('back', () => setStep('preview')),
  };
}
