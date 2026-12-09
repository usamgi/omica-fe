/** 시안의 자리 표시 줄. 문단마다 [너비, 높이]이고, 높이 14는 소제목, 10은 본문 줄입니다. */
const PARAGRAPHS = [
  [
    [149, 14],
    [330, 10],
    [304, 10],
    [320, 10],
    [198, 10],
  ],
  [
    [132, 14],
    [330, 10],
    [314, 10],
    [290, 10],
    [330, 10],
    [231, 10],
  ],
  [
    [165, 10],
    [330, 10],
    [307, 10],
    [323, 10],
    [218, 10],
  ],
] as const;

/**
 * @description 약관 본문 주소가 정해지기 전에 본문 자리에 보여 주는 회색 줄
 *
 * @remarks 줄 사이 14px, 문단 사이 34px(시안의 14 + 6px 빈 칸 + 14)입니다.
 * @name TermBodyPlaceholder
 */
export function TermBodyPlaceholder() {
  return (
    <div className="flex flex-col gap-8.5 px-5 py-6">
      <p className="sr-only">약관 본문을 준비하고 있어요</p>
      {PARAGRAPHS.map((lines, paragraphIndex) => (
        <div key={paragraphIndex} aria-hidden className="flex flex-col gap-3.5">
          {lines.map(([width, height], lineIndex) => (
            <span
              key={lineIndex}
              className="max-w-full rounded-full bg-grey-50"
              style={{ width, height }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
