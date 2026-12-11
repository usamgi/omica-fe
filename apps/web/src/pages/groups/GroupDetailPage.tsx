import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { PhotoCard, ShootCard, WaitingCard } from './DetailPhotoCards';
import { EmptyDay } from './EmptyDay';
import { GroupDetailTopBar } from './GroupDetailTopBar';
import type { GroupMember } from './group-list';
import { buildSlots, describeWord, type MissionDay } from './mission-day';
import { MissionDateTabs } from './MissionDateTabs';
import { MOCK_GROUPS } from './mock/groups';
import { getMockMissionDays, MY_ID } from './mock/mission-days';

/**
 * @description 그룹 상세 화면. 날짜 탭으로 그날의 단어와 멤버 사진을 봅니다.
 *
 * @remarks
 * 그룹 API가 없어서 목 데이터를 씁니다.
 * 명세 N대로 내가 아직 안 올려 잠긴 그룹에서 공유를 누르면 잠겼다고 알립니다. 아무도 안 올린 날은 공유할 사진이 없어 참여한 멤버가 없다고 알립니다.
 * 공유를 누르면 고른 날의 공유하기 화면(ROM-03)으로, 설정 아이콘을 누르면 그룹 내 설정으로 갑니다.
 * @name GroupDetailPage
 */
export function GroupDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const [dayIndex, setDayIndex] = useState(0);
  const { groupId } = useParams();
  const group = MOCK_GROUPS.find(({ id }) => id === groupId);
  // 앞 화면이 있으면 기록을 쌓지 않고 돌아가고, 주소로 상세에 바로 들어왔으면 리스트로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' ? navigate('/groups', { replace: true }) : navigate(-1);

  if (!group) {
    return (
      <main className="flex min-h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} />
        <p className="px-5 pt-10 text-center text-body-s-medium text-grey-500">
          그룹을 찾을 수 없어요
        </p>
      </main>
    );
  }

  const days = getMockMissionDays(group);

  return (
    <main className="flex min-h-full flex-col gap-2 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <GroupDetailTopBar
        name={group.name}
        isFavorite={group.isFavorite}
        onBack={goBack}
        onShare={() => {
          const day = days[dayIndex];
          if (!group.isOpen) showToast('아직 잠긴 그룹이에요', { hasCheck: false });
          else if (day.posts.length === 0) showToast('참여한 멤버가 없어요', { hasCheck: false });
          else transitionNavigate(`/groups/${group.id}/share/${day.date}`);
        }}
        onSettings={() => transitionNavigate(`/groups/${group.id}/settings`)}
      />
      <GroupDetailBody
        days={days}
        members={group.members}
        dayIndex={dayIndex}
        onSelectDay={setDayIndex}
        onShoot={() => transitionNavigate('/camera')}
        onOpenPhoto={(date, photoId) =>
          transitionNavigate(`/groups/${group.id}/photos/${date}/${photoId}`)
        }
      />
    </main>
  );
}

interface GroupDetailBodyProps {
  days: MissionDay[];
  members: GroupMember[];
  dayIndex: number;
  onSelectDay: (index: number) => void;
  onShoot: () => void;
  /** 사진 칸을 누르면 그날 날짜와 사진(올린 멤버) id로 불립니다. */
  onOpenPhoto: (date: string, photoId: string) => void;
}

function GroupDetailBody({
  days,
  members,
  dayIndex,
  onSelectDay,
  onShoot,
  onOpenPhoto,
}: GroupDetailBodyProps) {
  const day = days[dayIndex];
  const slots = buildSlots(day, members, MY_ID, dayIndex === 0);

  return (
    <>
      <MissionDateTabs days={days} selectedIndex={dayIndex} onSelect={onSelectDay} />
      <section className="flex flex-col gap-4 pt-2">
        <div className="flex flex-col gap-1 px-4.5">
          <h2 className="text-display-word text-grey-900">{day.word}</h2>
          <p className="text-caption-m-semibold text-grey-500">{describeWord(day)}</p>
        </div>
        {slots.length === 0 ? (
          <EmptyDay />
        ) : (
          <ul className="grid grid-cols-2 gap-4 px-4">
            {slots.map((slot) => (
              <li key={slot.kind === 'shoot' ? MY_ID : slot.id}>
                {slot.kind === 'shoot' ? <ShootCard onShoot={onShoot} /> : null}
                {slot.kind === 'photo' ? (
                  <PhotoCard
                    name={slot.name}
                    photo={slot.photo}
                    isLocked={slot.isLocked}
                    onOpen={() => onOpenPhoto(day.date, slot.id)}
                  />
                ) : null}
                {slot.kind === 'waiting' ? <WaitingCard name={slot.name} /> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
