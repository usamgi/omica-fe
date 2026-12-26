/** 날짜와 그날 키워드. 지나가면 스크롤 칸 위(잠금 배너가 있으면 그 아래)에 붙습니다. */
export function DateDivider({ title, hasBanner }: { title: string; hasBanner: boolean }) {
  return (
    <h2
      className={`pointer-events-none sticky z-10 flex justify-center py-2 ${hasBanner ? 'top-18.5' : 'top-0'}`}
    >
      <span className="rounded-full bg-grey-100 px-2.5 py-1 text-caption-m-medium text-grey-500">
        {title}
      </span>
    </h2>
  );
}

/** 들어왔을 때 읽은 메시지와 안 읽은 첫 메시지 사이의 선. `data-read-line`으로 처음 보일 자리를 찾습니다. */
export function ReadLine() {
  return (
    <p
      data-read-line
      className="flex items-center gap-2 px-2.5 py-3 text-caption-m-medium text-grey-400 before:h-px before:flex-1 before:bg-grey-400 after:h-px after:flex-1 after:bg-grey-400"
    >
      여기까지 읽었어요
    </p>
  );
}
