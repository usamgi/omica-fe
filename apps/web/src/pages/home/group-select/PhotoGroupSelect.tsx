import type { RefObject } from 'react';

import type { BoardViewportHandle } from '@/pages/home/board';
import type { BoardPhoto } from '@/pages/home/home-types';
import { inGroup } from '@/pages/home/photo-detail-path';
import type { TodayWordHandle } from '@/pages/home/today-word';
import type { HomeOverlayControl } from '@/pages/home/use-home-overlay';
import { useNotReadyToast } from '@/pages/home/use-not-ready-toast';

import { focusFrame } from './focus-frame';
import { GroupSelect } from './GroupSelect';

/** 내 사진을 다른 그룹에도 올리는 화면으로 갑니다. 가짜 보드의 사진은 서버에 없어 준비 중이라고 알립니다. */
function useAddGroup(leave: HomeOverlayControl['leave']) {
  const showNotReady = useNotReadyToast();

  return (photo: BoardPhoto) => (photo.groups ? showNotReady() : leave('/camera/add-groups'));
}

interface PhotoGroupSelectProps {
  /** 그룹을 고르는 중인 사진. 없으면 아무것도 그리지 않습니다. */
  photo: BoardPhoto | undefined;
  boardRef: RefObject<BoardViewportHandle | null>;
  wordRef: RefObject<TodayWordHandle | null>;
  onOpenPhoto: (photo: BoardPhoto) => void;
  onLeave: HomeOverlayControl['leave'];
  onClosed: () => void;
}

/** 누른 사진을 판에서 키우고 그룹 선택창을 띄웁니다. 그려질 때 `wordRef`로 키워드 카드를 재므로 `HomeHeader`보다 뒤에 그려야 합니다. 앞에 그리면 아직 `wordRef`가 비어 있어 사진이 키워드 카드에 가려집니다. */
export function PhotoGroupSelect({
  photo,
  boardRef,
  wordRef,
  onOpenPhoto,
  onLeave,
  onClosed,
}: PhotoGroupSelectProps) {
  const addGroup = useAddGroup(onLeave);
  if (!photo) return null;

  const zoomIn = (sheetTop: number) => {
    const word = wordRef.current?.measure() ?? { bottom: 0, isFolded: true };
    const frame = focusFrame({ wordBottom: word.bottom, isFolded: word.isFolded, sheetTop });
    boardRef.current?.focusPhoto(photo.id, frame);
  };

  return (
    <GroupSelect
      key={photo.id}
      photo={photo}
      onZoomIn={zoomIn}
      onZoomOut={() => boardRef.current?.releaseFocus()}
      onSelect={(groupId) => onOpenPhoto(inGroup(photo, groupId))}
      onAddGroup={photo.canAddGroup ? () => addGroup(photo) : undefined}
      onClosed={onClosed}
    />
  );
}
