import type { GroupSummary } from '@/pages/groups/group-list';
import type { MissionDay } from '@/pages/groups/mission-day';
import jiho from '@/pages/home/mock/photos/jiho.jpg';
import jimin from '@/pages/home/mock/photos/jimin.jpg';
import me from '@/pages/home/mock/photos/me.jpg';
import minji from '@/pages/home/mock/photos/minji.jpg';
import sua from '@/pages/home/mock/photos/sua.jpg';

/** 목 데이터에서 나를 가리키는 멤버 id */
export const MY_ID = 'me';

/** 오늘 미션은 그룹 리스트의 목과 어긋나지 않게 그룹에서 만듭니다. */
function makeToday(group: GroupSummary): MissionDay {
  const friendPosts = group.members.flatMap((member) =>
    member.photo ? [{ memberId: member.id, photo: member.photo }] : [],
  );
  return {
    date: '2026-11-26',
    word: '하늘',
    posts: group.isOpen ? [{ memberId: MY_ID, photo: me }, ...friendPosts] : friendPosts,
  };
}

/**
 * @description 그룹 API가 없어서 쓰는 미션 날짜 목록입니다. 오늘이 맨 앞입니다.
 *
 * @remarks 지난 날의 사진은 홈 목 사진을 빌려 쓰고, 붕어빵 날은 아무도 안 올린 경우를 보여 줍니다.
 */
export function getMockMissionDays(group: GroupSummary): MissionDay[] {
  const [first, second, third] = group.members;
  return [
    makeToday(group),
    { date: '2026-11-25', word: '붕어빵', posts: [] },
    {
      date: '2026-11-24',
      word: '가위바위보',
      posts: [
        { memberId: MY_ID, photo: me },
        { memberId: first.id, photo: jimin },
        { memberId: second.id, photo: minji },
        { memberId: third.id, photo: sua },
      ],
    },
    { date: '2026-11-23', word: '노랑', posts: [{ memberId: first.id, photo: jiho }] },
  ];
}
