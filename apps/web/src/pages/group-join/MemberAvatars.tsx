/** 겹쳐 보여 줄 멤버 사진 수. 나머지는 `+N`으로 보입니다. */
const SHOWN_AVATAR_COUNT = 3;

interface MemberAvatar {
  nickname: string;
  profileImageUrl: string | null;
}

interface MemberAvatarsProps {
  members: readonly MemberAvatar[];
  memberCount: number;
  /** 아래 줄 문구. 참여 전에는 `N명의 친구들이 기다리고 있어요`, 참여 뒤에는 `N명의 친구들이 함께 하고 있어요`입니다. */
  caption: string;
}

/** 그룹에 이미 들어와 있는 친구들을 앞에서 3명까지 겹쳐 보여 주고, 문구를 적습니다. 사진이 없는 멤버는 닉네임 첫 글자로 그립니다. */
export function MemberAvatars({ members, memberCount, caption }: MemberAvatarsProps) {
  const shown = members.slice(0, SHOWN_AVATAR_COUNT);
  const restCount = memberCount - shown.length;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* 사진이 8px씩 겹치는 시안이라 음수 간격을 씁니다 */}
      <div aria-hidden className="flex -space-x-2">
        {shown.map(({ nickname, profileImageUrl }, index) =>
          profileImageUrl ? (
            <img
              key={index}
              src={profileImageUrl}
              alt=""
              className="size-8 rounded-full border-[1.5px] border-white object-cover"
            />
          ) : (
            <span
              key={index}
              className="flex size-8 items-center justify-center rounded-full border-[1.5px] border-white bg-salmon-200 text-caption-m-semibold text-salmon-600"
            >
              {Array.from(nickname)[0]}
            </span>
          ),
        )}
        {restCount > 0 ? (
          <span className="flex size-8 items-center justify-center rounded-full border-[1.5px] border-white bg-grey-50 text-caption-m-semibold text-grey-500">
            +{restCount}
          </span>
        ) : null}
      </div>
      <p className="text-caption-m-medium text-salmon-600">{caption}</p>
    </div>
  );
}
