interface NameChipProps {
  name: string;
}

/** 칸 왼쪽 아래의 이름표입니다. */
export function NameChip({ name }: NameChipProps) {
  return (
    <span className="absolute top-42 left-2 rounded-xl bg-white px-2 py-1 text-caption-m-semibold text-grey-900 group-data-zoomed-out/board:hidden">
      {name}
    </span>
  );
}
