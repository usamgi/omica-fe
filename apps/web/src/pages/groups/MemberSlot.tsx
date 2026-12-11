import type { GroupMember } from './group-list';

interface MemberSlotProps {
  member: GroupMember;
  /** 내가 아직 안 올린 그룹이면 친구 사진을 흐리게 가립니다. */
  isLocked: boolean;
}

const SLOT = 'h-20.5 w-15.5 shrink-0 overflow-hidden rounded-2xl';

/** 그룹 카드의 멤버 한 칸. 올렸으면 사진, 안 올렸으면 이름 첫 글자를 보여 줍니다. */
export function MemberSlot({ member, isLocked }: MemberSlotProps) {
  if (!member.photo) {
    return (
      <span
        className={`flex items-center justify-center bg-grey-50 text-caption-m-semibold text-grey-400 ${SLOT}`}
      >
        {member.name.charAt(0)}
      </span>
    );
  }

  return (
    <span className={`relative ${SLOT}`}>
      <img
        src={member.photo}
        alt=""
        className={`size-full object-cover ${isLocked ? 'scale-125 blur-100' : ''}`}
      />
      {isLocked ? <span className="absolute inset-0 bg-grey-opacity-100" /> : null}
    </span>
  );
}
