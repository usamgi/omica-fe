interface GroupProfileProps {
  name: string;
  emoji: string;
  /** 개설일. `YYYY-MM-DD`입니다. */
  createdAt: string;
}

/** 그룹 대표 이모지, 이름, 개설일을 가운데 정렬로 보여 줍니다. */
export function GroupProfile({ name, emoji, createdAt }: GroupProfileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full border-2 border-white bg-red-100 text-display-word"
      >
        {emoji}
      </span>
      <h2 className="text-title-name text-grey-1000">{name}</h2>
      <p className="text-caption-m-medium text-grey-400">개설일 {createdAt.replaceAll('-', '.')}</p>
    </div>
  );
}
