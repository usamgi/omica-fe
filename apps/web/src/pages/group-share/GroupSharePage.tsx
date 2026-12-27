import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useParams } from 'react-router';

import { isMissingRoom } from '@/pages/groups/room-error';
import { photoQueries } from '@/services/photos/queries';
import { roomsQueries } from '@/services/rooms/queries';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { toSharePhotos } from './share-card';
import { AppUpdateRequiredError, shareCardImage } from './share-image';
import { ShareFrameCarousel } from './ShareFrameCarousel';

/**
 * @description 공유하기 화면 (ROM-03). 그룹 상세에서 고른 날의 사진을 프레임 3종에 담아 보여 주고, 공유하기를 누르면 지금 보이는 프레임을 이미지로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 그룹 상세와 같은 쿼리(그룹, 미션, 그날 사진)를 써서, 상세에서 넘어오면 받아 둔 캐시로 바로 그립니다. 새로고침이나 주소로 바로 들어오면 다시 읽습니다.
 * 그룹 상세처럼 그날 내가 안 올렸거나 아무도 안 올린 날은 공유할 수 없어 찾을 수 없다고 알립니다. 프레임에는 그날 사진을 올린 사람만 나옵니다.
 * @name GroupSharePage
 */
export function GroupSharePage() {
  const showToast = useToast();
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const { groupId = '', date = '' } = useParams();
  const room = useQuery(roomsQueries.detail(groupId));
  const missions = useQuery(roomsQueries.missions(groupId));
  const photos = useQuery(photoQueries.ofDay(groupId, date));
  const goBack = useGoBack(`/groups/${groupId}`);

  const queries = [room, missions, photos];
  const error = queries.find((query) => query.error)?.error;
  const mission = missions.data?.find((day) => day.missionDate === date);
  const isLoaded = room.data && missions.data && photos.data;
  const canShare = mission?.uploadedByMe && mission.participantCount > 0;

  if (!isLoaded || !mission || !canShare) {
    const isNotFound = isMissingRoom(error) || (missions.data && !canShare);
    return (
      <main className="flex min-h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} title="공유하기" />
        {isNotFound ? (
          <p className="px-5 pt-10 text-center text-body-s-medium text-grey-500">
            공유할 사진을 찾을 수 없어요
          </p>
        ) : (
          <QueryFallback
            subject="사진"
            isPending={!error}
            error={error}
            onRetry={() => queries.forEach((query) => void query.refetch())}
          />
        )}
      </main>
    );
  }

  const share = async () => {
    if (!frameRef.current) return;
    try {
      await shareCardImage(frameRef.current, `omica-${groupId}-${date}.png`);
    } catch (error) {
      // 공유창을 닫은 것은 실패가 아니다
      if (error instanceof DOMException && error.name === 'AbortError') return;
      const message =
        error instanceof AppUpdateRequiredError
          ? '앱을 업데이트하면 공유할 수 있어요'
          : '이미지를 공유하지 못했어요';
      showToast(message, { hasCheck: false });
    }
  };

  return (
    <main className="relative flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar onBack={goBack} title="공유하기" />
      <ShareFrameCarousel
        content={{
          groupName: room.data.name,
          word: mission.word,
          date,
          photos: toSharePhotos(photos.data.content),
        }}
        index={frameIndex}
        onIndexChange={setFrameIndex}
        frameRef={frameRef}
      />
      <div className="absolute inset-x-0 bottom-0">
        <BottomCta label="공유하기" onClick={() => void share()} />
      </div>
    </main>
  );
}
