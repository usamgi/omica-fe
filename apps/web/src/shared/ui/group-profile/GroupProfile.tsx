interface GroupProfileProps {
  emoji: string;
  name: string;
  /** `개설일: 2026.11.24`처럼 쓴 개설일. 없으면 줄을 그리지 않습니다. */
  createdDate?: string;
}

/** 그룹 대표 이모지와 이름, 개설일을 가운데 정렬로 보여 줍니다. */
export function GroupProfile({ emoji, name, createdDate }: GroupProfileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full border-2 border-white bg-salmon-200 text-display-word text-salmon-600"
      >
        {emoji}
      </span>
      <p className="text-title-name text-grey-900">{name}</p>
      {createdDate ? <p className="text-caption-m-medium text-grey-400">{createdDate}</p> : null}
    </div>
  );
}
