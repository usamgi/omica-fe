interface PageIndicatorProps {
  /** 페이지 수 */
  count: number;
  /** 지금 페이지. 0부터 셉니다. */
  current: number;
}

/** 몇 번째 페이지인지 보여 주는 점 줄입니다. 지금 페이지는 Salmon 막대, 나머지는 회색 점입니다. */
export function PageIndicator({ count, current }: PageIndicatorProps) {
  return (
    <div aria-hidden className="flex items-center justify-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-5 bg-salmon-600' : 'w-1.5 bg-grey-200'}`}
        />
      ))}
    </div>
  );
}
