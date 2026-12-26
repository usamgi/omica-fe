import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router';

import { useHasUnreadChat } from '@/services/chat/use-has-unread-chat';
import { photoQueries } from '@/services/photos/queries';
import { roomsQueries } from '@/services/rooms/queries';
import type { RoomMemberResponse, RoomMissionResponse } from '@/services/rooms/rooms-types';
import { useRoomFavorite } from '@/services/rooms/use-room-favorite';
import { useRoomRealtime } from '@/services/rooms/use-room-realtime';
import { useGoBack, useIsFirstScreen } from '@/shared/hooks/use-go-back';
import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { ChatFloatingButton } from './chat';
import { PhotoCard, ShootCard, WaitingCard } from './DetailPhotoCards';
import { EmptyDay } from './EmptyDay';
import { GroupDetailTopBar } from './GroupDetailTopBar';
import { KeywordCarousel } from './KeywordCarousel';
import { buildDaySlots } from './mission-day';
import { isMissingRoom } from './room-error';

/**
 * @description 그룹 상세 화면. 날짜별 키워드를 골라 그날의 멤버 사진을 봅니다.
 *
 * @remarks
 * 그룹 상세(`GET /rooms/{roomId}`)로 제목과 즐겨찾기를(별을 누르면 켜고 끔), 미션 날짜와 멤버로 키워드와 아직 안 올린 친구 칸을, 고른 날의 그룹 사진으로 사진 칸을 그립니다.
 * 명세 N대로 그날 내가 안 올렸으면 친구 사진이 가려지고, 그 날에 공유를 누르면 잠겼다고 알립니다. 아무도 안 올린 날은 참여한 멤버가 없다고 알립니다.
 * 공유를 누르면 고른 날의 공유하기 화면(ROM-03)으로, 설정 아이콘을 누르면 그룹 내 설정으로, 오른쪽 아래 채팅 버튼을 누르면 그룹 채팅으로 갑니다.
 * 고른 날은 주소의 `date`에 두어 사진 상세에서 뒤로 오거나 새로고침해도 그날이 보입니다. 오늘이면 비워 둡니다.
 * 이 그룹 친구가 사진을 올리거나 지우면 실시간으로 키워드, 멤버, 사진을 다시 읽습니다.
 * @name GroupDetailPage
 */
export function GroupDetailPage() {
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isFirstScreen = useIsFirstScreen();
  const { groupId = '' } = useParams();
  const room = useQuery(roomsQueries.detail(groupId));
  const missions = useQuery(roomsQueries.missions(groupId));
  const members = useQuery(roomsQueries.members(groupId));
  const favorite = useRoomFavorite(groupId);
  const hasUnreadChat = useHasUnreadChat(groupId);
  useRoomRealtime(groupId);
  const goBack = useGoBack('/groups');

  const queries = [room, missions, members];
  const error = queries.find((query) => query.error)?.error;

  if (!room.data || !missions.data || !members.data) {
    return (
      <main className="flex min-h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} />
        {isMissingRoom(error) ? (
          <p className="px-5 pt-10 text-center text-body-s-medium text-grey-500">
            그룹을 찾을 수 없어요
          </p>
        ) : (
          <QueryFallback
            subject="그룹"
            isPending={!error}
            error={error}
            onRetry={() => queries.forEach((query) => void query.refetch())}
          />
        )}
      </main>
    );
  }

  const mission =
    missions.data.find(({ missionDate }) => missionDate === searchParams.get('date')) ??
    missions.data[0];

  const selectDay = ({ isToday, missionDate }: RoomMissionResponse) =>
    setSearchParams(isToday ? {} : { date: missionDate }, {
      replace: true,
      state: { isFirstScreen },
    });

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(6rem+env(safe-area-inset-bottom))]">
      <GroupDetailTopBar
        name={room.data.name}
        isFavorite={room.data.isFavorite}
        onToggleFavorite={() => {
          if (!favorite.isPending) favorite.mutate(!room.data.isFavorite);
        }}
        onBack={goBack}
        onShare={() => {
          if (!mission) return;
          if (!mission.uploadedByMe) showToast('아직 잠긴 그룹이에요', { hasError: true });
          else if (mission.participantCount === 0)
            showToast('참여한 멤버가 없어요', { hasError: true });
          else transitionNavigate(`/groups/${groupId}/share/${mission.missionDate}`);
        }}
        onSettings={() => transitionNavigate(`/groups/${groupId}/settings`)}
      />
      {mission ? (
        <>
          <KeywordCarousel
            missions={missions.data}
            selectedDate={mission.missionDate}
            onSelect={selectDay}
          />
          <GroupDay
            roomId={groupId}
            mission={mission}
            members={members.data}
            onShoot={() => transitionNavigate('/camera')}
            onOpenPhoto={(photoId) =>
              transitionNavigate(`/groups/${groupId}/photos/${mission.missionDate}/${photoId}`)
            }
          />
        </>
      ) : (
        <EmptyDay />
      )}
      <ChatFloatingButton
        hasUnread={hasUnreadChat}
        onClick={() => transitionNavigate(`/groups/${groupId}/chat`)}
      />
    </main>
  );
}

interface GroupDayProps {
  roomId: string;
  mission: RoomMissionResponse;
  members: RoomMemberResponse[];
  onShoot: () => void;
  /** 사진 칸을 누르면 그 사진 id로 불립니다. */
  onOpenPhoto: (photoId: string) => void;
}

/** 고른 날의 사진 칸. 그날 사진은 날짜를 고를 때 읽습니다. */
function GroupDay({ roomId, mission, members, onShoot, onOpenPhoto }: GroupDayProps) {
  const day = useQuery(photoQueries.ofDay(roomId, mission.missionDate));
  const slots = day.data
    ? buildDaySlots({ photos: day.data.content, members, isToday: mission.isToday })
    : [];

  return (
    <section aria-label={mission.word}>
      {!day.data ? (
        <QueryFallback
          subject="사진"
          isPending={day.isPending}
          error={day.error}
          onRetry={() => void day.refetch()}
        />
      ) : slots.length === 0 ? (
        <EmptyDay />
      ) : (
        <ul className="grid grid-cols-2 gap-4 px-4">
          {slots.map((slot) => (
            <li key={slot.kind === 'shoot' ? 'shoot' : slot.id}>
              {slot.kind === 'shoot' ? <ShootCard onShoot={onShoot} /> : null}
              {slot.kind === 'photo' ? (
                <PhotoCard
                  name={slot.name}
                  photo={slot.photo}
                  isLocked={slot.isLocked}
                  onOpen={() => onOpenPhoto(slot.id)}
                />
              ) : null}
              {slot.kind === 'waiting' ? <WaitingCard name={slot.name} /> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
