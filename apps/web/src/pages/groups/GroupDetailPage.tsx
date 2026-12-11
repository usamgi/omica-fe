import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { GroupListFallback } from '@/pages/camera/share-step/GroupListFallback';
import { photoQueries } from '@/services/photos/queries';
import { roomsQueries } from '@/services/rooms/queries';
import type { RoomMemberResponse, RoomMissionResponse } from '@/services/rooms/rooms-types';
import { useRoomFavorite } from '@/services/rooms/use-room-favorite';
import { ApiError } from '@/shared/api/api-fetch';
import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { PhotoCard, ShootCard, WaitingCard } from './DetailPhotoCards';
import { EmptyDay } from './EmptyDay';
import { GroupDetailTopBar } from './GroupDetailTopBar';
import { buildDaySlots, describeWord } from './mission-day';
import { MissionDateTabs } from './MissionDateTabs';

const NOT_FOUND_STATUS = 404;

/** 그룹이 없거나 내가 멤버가 아니라 다시 해 봐도 소용없는 실패인지 봅니다. */
function isMissingRoom(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.code === 'NOT_ROOM_MEMBER' || error.status === NOT_FOUND_STATUS)
  );
}

/**
 * @description 그룹 상세 화면. 날짜 탭으로 그날의 단어와 멤버 사진을 봅니다.
 *
 * @remarks
 * 그룹 상세(`GET /rooms/{roomId}`)로 제목과 즐겨찾기를(별을 누르면 켜고 끔), 미션 날짜와 멤버로 탭과 아직 안 올린 친구 칸을, 고른 날의 그룹 사진으로 사진 칸을 그립니다.
 * 명세 N대로 그날 내가 안 올렸으면 친구 사진이 가려지고, 그 날에 공유를 누르면 잠겼다고 알립니다. 아무도 안 올린 날은 참여한 멤버가 없다고 알립니다.
 * 공유를 누르면 고른 날의 공유하기 화면(ROM-03)으로, 설정 아이콘을 누르면 그룹 내 설정으로 갑니다.
 * @name GroupDetailPage
 */
export function GroupDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const [dayIndex, setDayIndex] = useState(0);
  const { groupId = '' } = useParams();
  const room = useQuery(roomsQueries.detail(groupId));
  const missions = useQuery(roomsQueries.missions(groupId));
  const members = useQuery(roomsQueries.members(groupId));
  const favorite = useRoomFavorite(groupId);
  // 앞 화면이 있으면 기록을 쌓지 않고 돌아가고, 주소로 상세에 바로 들어왔으면 리스트로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' ? navigate('/groups', { replace: true }) : navigate(-1);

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
          <GroupListFallback
            isPending={!error}
            error={error}
            onRetry={() => queries.forEach((query) => void query.refetch())}
          />
        )}
      </main>
    );
  }

  const mission = missions.data[dayIndex];

  return (
    <main className="flex min-h-full flex-col gap-2 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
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
          <MissionDateTabs
            missions={missions.data}
            selectedIndex={dayIndex}
            onSelect={setDayIndex}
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

/** 고른 날의 단어와 사진 칸. 그날 사진은 날짜를 고를 때 읽습니다. */
function GroupDay({ roomId, mission, members, onShoot, onOpenPhoto }: GroupDayProps) {
  const day = useQuery(photoQueries.ofDay(roomId, mission.missionDate));
  const slots = day.data
    ? buildDaySlots({ photos: day.data.content, members, isToday: mission.isToday })
    : [];

  return (
    <section className="flex flex-col gap-4 pt-2">
      <div className="flex flex-col gap-1 px-4.5">
        <h2 className="text-display-word text-grey-900">{mission.word}</h2>
        <p className="text-caption-m-semibold text-grey-500">{describeWord(mission)}</p>
      </div>
      {!day.data ? (
        <GroupListFallback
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
