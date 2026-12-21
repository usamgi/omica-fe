import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { roomsQueries } from '@/services/rooms/queries';
import type { RoomDetailResponse } from '@/services/rooms/rooms-types';

import { RoomFallback } from './RoomFallback';

interface RoomDetailGateProps {
  roomId: string;
  onBack: () => void;
  /** 그룹 상세를 읽은 뒤 그릴 화면 */
  children: (room: RoomDetailResponse) => ReactNode;
}

/**
 * @description 그룹 상세를 읽을 때까지 기다렸다가 화면을 그립니다. 읽는 중이거나 실패하면 `RoomFallback`을 그립니다.
 *
 * @remarks 수정 화면들이 지금 값을 채운 채 시작하도록, 값이 오기 전에는 폼을 그리지 않습니다.
 * @internal
 * @name RoomDetailGate
 */
export function RoomDetailGate({ roomId, onBack, children }: RoomDetailGateProps) {
  const room = useQuery(roomsQueries.detail(roomId));

  if (!room.data) {
    return (
      <RoomFallback
        isPending={room.isPending}
        error={room.error}
        onRetry={() => void room.refetch()}
        onBack={onBack}
      />
    );
  }
  return children(room.data);
}
