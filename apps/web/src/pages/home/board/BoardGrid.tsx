import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  CARD_GAP,
  CARD_HEIGHT,
  CARD_WIDTH,
  COLUMN_COUNT,
  COLUMN_STEP,
  HALF_ROW,
  ROW_STEP,
} from './board-layout';

/** 격자선 굵기. 칸 사이 간격(8)의 가운데에 한 줄만 보이게 합니다. */
const LINE_WIDTH = 1;
const HALF_GAP = CARD_GAP / 2;

interface GridLine {
  x: number;
  y: number;
  width: number;
  height: number;
}

function buildGridLines() {
  const lines: GridLine[] = [];

  for (let column = 0; column < COLUMN_COUNT; column += 1) {
    const left = column * COLUMN_STEP;
    if (column > 0)
      lines.push({ x: left - HALF_GAP, y: 0, width: LINE_WIDTH, height: BOARD_HEIGHT });

    const x = Math.max(0, left - HALF_GAP);
    const width = Math.min(BOARD_WIDTH, left + CARD_WIDTH + HALF_GAP) - x;
    const isShifted = column % 2 === 1;
    const firstY = isShifted ? HALF_ROW - HALF_GAP : CARD_HEIGHT + HALF_GAP;

    for (let y = firstY; y < BOARD_HEIGHT; y += ROW_STEP) {
      lines.push({ x, y, width, height: LINE_WIDTH });
    }
  }

  return lines;
}

const GRID_LINES = buildGridLines();

/** 프레임 보드 뒤의 옅은 격자선입니다. 세로선은 열 사이, 가로선은 칸 사이 간격의 가운데에 있습니다. */
export function BoardGrid() {
  return (
    <svg
      className="absolute inset-0 text-grey-100"
      width={BOARD_WIDTH}
      height={BOARD_HEIGHT}
      fill="currentColor"
      aria-hidden
    >
      {GRID_LINES.map(({ x, y, width, height }) => (
        <rect key={`${x}-${y}-${width}`} x={x} y={y} width={width} height={height} />
      ))}
    </svg>
  );
}
