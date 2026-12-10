import type { Ref } from 'react';

import type { BlockedUser } from '@/pages/settings/settings-types';

interface BlockedUserCardProps {
  user: BlockedUser;
  /** 차단을 푸는 중이면 `true`. 카드가 왼쪽으로 흐려지며 사라집니다. */
  isLeaving: boolean;
  onUnblock: (user: BlockedUser) => void;
  ref?: Ref<HTMLLIElement>;
}

/** 차단한 사람 한 장입니다. 시안의 row/Blocked User입니다. */
export function BlockedUserCard({ user, isLeaving, onUnblock, ref }: BlockedUserCardProps) {
  return (
    <li
      ref={ref}
      className={`flex items-center gap-3 rounded-3xl border border-grey-100 bg-white p-4 transition-[opacity,translate] duration-200 ease-[ease] ${isLeaving ? '-translate-x-3 opacity-0' : ''}`}
    >
      <Avatar user={user} />
      <span className="min-w-0 flex-1 truncate text-body-l-semibold text-grey-900">
        {user.nickname}
      </span>
      <button
        type="button"
        aria-label={`${user.nickname}님 차단 해제`}
        onClick={() => onUnblock(user)}
        className="h-9 shrink-0 rounded-full border border-grey-200 bg-white px-3.5 text-body-s-semibold text-grey-1000"
      >
        해제
      </button>
    </li>
  );
}

/** 40px 프로필입니다. 사진이 없으면 닉네임 첫 글자를 보여 줍니다(시안의 Avatar Type=Initial). */
function Avatar({ user }: { user: BlockedUser }) {
  const frame = 'size-10 shrink-0 rounded-full border-[1.5px] border-white';

  if (user.avatarUrl) {
    return <img src={user.avatarUrl} alt="" className={`${frame} object-cover`} />;
  }
  return (
    <span
      aria-hidden
      className={`${frame} flex items-center justify-center bg-red-100 text-body-l-semibold text-salmon-600`}
    >
      {Array.from(user.nickname)[0]}
    </span>
  );
}
