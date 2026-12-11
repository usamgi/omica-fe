import { useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { buildSlots } from '@/pages/groups/mission-day';
import { MOCK_GROUPS } from '@/pages/groups/mock/groups';
import { getMockMissionDays, MY_ID } from '@/pages/groups/mock/mission-days';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { shareCardImage } from './share-image';
import { ShareCard } from './ShareCard';

/**
 * @description 공유하기 화면 (ROM-03). 그룹 상세에서 고른 날의 공유 카드를 보여 주고, 공유하기를 누르면 카드를 이미지로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 그룹 API가 없어서 그룹 상세와 같은 목 데이터를 씁니다. 촬영하기 칸은 공유할 사진이 아니어서 카드에 넣지 않습니다.
 * @name GroupSharePage
 */
export function GroupSharePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const { groupId, date } = useParams();
  const group = MOCK_GROUPS.find(({ id }) => id === groupId);
  const days = group ? getMockMissionDays(group) : [];
  const dayIndex = days.findIndex((day) => day.date === date);
  // 주소로 바로 들어왔으면 그룹 상세로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' && group
      ? navigate(`/groups/${group.id}`, { replace: true })
      : navigate(-1);

  if (!group || dayIndex < 0) {
    return (
      <main className="flex min-h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} title="공유하기" />
        <p className="px-5 pt-10 text-center text-body-s-medium text-grey-500">
          공유할 사진을 찾을 수 없어요
        </p>
      </main>
    );
  }

  const day = days[dayIndex];
  const slots = buildSlots(day, group.members, MY_ID, dayIndex === 0).filter(
    (slot) => slot.kind !== 'shoot',
  );

  const share = async () => {
    if (!cardRef.current) return;
    try {
      await shareCardImage(cardRef.current, `omica-${group.id}-${day.date}.png`);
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
          groupName={group.name}
          word={day.word}
          date={day.date}
          slots={slots}
        />
      </div>
      <BottomCta label="공유하기" onClick={() => void share()} />
    </main>
  );
}
