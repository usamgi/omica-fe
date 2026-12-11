import { useQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { GroupListFallback } from '@/pages/camera/share-step/GroupListFallback';
import { buildDaySlots } from '@/pages/groups/mission-day';
import { isMissingRoom } from '@/pages/groups/room-error';
import { photoQueries } from '@/services/photos/queries';
import { roomsQueries } from '@/services/rooms/queries';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { shareCardImage } from './share-image';
import { ShareCard } from './ShareCard';

/**
 * @description 공유하기 화면 (ROM-03). 그룹 상세에서 고른 날의 공유 카드를 보여 주고, 공유하기를 누르면 카드를 이미지로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 그룹 상세와 같은 쿼리(그룹, 미션, 멤버, 그날 사진)를 써서, 상세에서 넘어오면 받아 둔 캐시로 바로 그립니다. 새로고침이나 주소로 바로 들어오면 다시 읽습니다.
 * 그룹 상세처럼 그날 내가 안 올렸거나 아무도 안 올린 날은 공유할 수 없어 찾을 수 없다고 알립니다. 촬영하기 칸은 공유할 사진이 아니어서 카드에 넣지 않습니다.
 * @name GroupSharePage
 */
export function GroupSharePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const { groupId = '', date = '' } = useParams();
  const room = useQuery(roomsQueries.detail(groupId));
  const missions = useQuery(roomsQueries.missions(groupId));
  const members = useQuery(roomsQueries.members(groupId));
  const photos = useQuery(photoQueries.ofDay(groupId, date));
  // 주소로 바로 들어왔으면 그룹 상세로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' ? navigate(`/groups/${groupId}`, { replace: true }) : navigate(-1);

  const queries = [room, missions, members, photos];
  const error = queries.find((query) => query.error)?.error;
  const mission = missions.data?.find((day) => day.missionDate === date);
  const isLoaded = room.data && missions.data && members.data && photos.data;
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
          <GroupListFallback
            isPending={!error}
            error={error}
            onRetry={() => queries.forEach((query) => void query.refetch())}
          />
        )}
      </main>
    );
  }

  const slots = buildDaySlots({
    photos: photos.data.content,
    members: members.data,
    isToday: mission.isToday,
  }).filter((slot) => slot.kind !== 'shoot');

  const share = async () => {
    if (!cardRef.current) return;
    try {
      await shareCardImage(cardRef.current, `omica-${groupId}-${date}.png`);
    } catch (error) {
      // 공유창을 닫은 것은 실패가 아니다
      if (error instanceof DOMException && error.name === 'AbortError') return;
      showToast('이미지를 만들지 못했어요', { hasCheck: false });
    }
  };

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar onBack={goBack} title="공유하기" />
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto pt-6">
        <ShareCard
          ref={cardRef}
          groupName={room.data.name}
          word={mission.word}
          date={date}
          slots={slots}
        />
      </div>
      <BottomCta label="공유하기" onClick={() => void share()} />
    </main>
  );
}
