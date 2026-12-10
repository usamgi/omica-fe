interface MemberAvatarsProps {
  /** 앞에서부터 겹쳐 그릴 멤버 사진. 나머지 인원은 `+N`으로 보입니다. */
  avatars: readonly string[];
  memberCount: number;
}

/** 그룹에 이미 들어와 있는 친구들의 사진을 겹쳐 보여 주고, 기다리는 인원을 적습니다. */
export function MemberAvatars({ avatars, memberCount }: MemberAvatarsProps) {
  const restCount = memberCount - avatars.length;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* 사진이 8px씩 겹치는 시안이라 음수 간격을 씁니다 */}
      <div aria-hidden className="flex -space-x-2">
        {avatars.map((src, index) => (
          <img
            key={index}
            src={src}
            alt=""
            className="size-8 rounded-full border-[1.5px] border-white object-cover"
          />
        ))}
        {restCount > 0 ? (
          <span className="flex size-8 items-center justify-center rounded-full border-[1.5px] border-white bg-grey-50 text-caption-m-semibold text-grey-500">
            +{restCount}
          </span>
        ) : null}
      </div>
      <p className="text-caption-m-medium text-salmon-600">
        {memberCount}명의 친구들이 기다리고 있어요
      </p>
    </div>
  );
}
