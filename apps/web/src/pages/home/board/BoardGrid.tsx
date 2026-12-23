import {
  CARD_GAP,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CENTER_Y,
  COLUMN_STEP,
  HALF_ROW,
  ROW_STEP,
} from './board-layout';

const HALF_GAP = CARD_GAP / 2;
/** 내 칸의 가운데 높이. 벌집은 이 높이를 기준으로 위아래가 같습니다. */
const MIDDLE_Y = CENTER_Y + CARD_HEIGHT / 2;

const VERTICAL_FADE =
  'mask-[linear-gradient(transparent,black_64px,black_calc(100%-64px),transparent)]';
const LEFT_EDGE_FADE = 'mask-[linear-gradient(to_right,transparent,black_55%)]';
const RIGHT_EDGE_FADE = 'mask-[linear-gradient(to_left,transparent,black_55%)]';

interface GridLine {
  id: string;
  /** 이 선이 처음 나타나는 고리 */
  ring: number;
  left: number;
  top: number;
  width: number;
  height: number;
  fade: string;
}

/** 열이 가운데에서 `offset`만큼 떨어질 때마다 벌집의 위아래가 반 칸씩 짧아집니다. */
const halfRows = (radius: number, offset: number) => radius - offset / 2;

function verticalLines(radius: number): GridLine[] {
  return Array.from({ length: radius * 2 }, (_, index) => {
    const column = index - radius;
    const farther = Math.max(Math.abs(column), Math.abs(column + 1));
    const half = ROW_STEP * halfRows(radius, farther) + CARD_HEIGHT / 2;

    return {
      id: `column${column}`,
      ring: farther,
      left: CENTER_X + column * COLUMN_STEP + CARD_WIDTH + HALF_GAP,
      top: MIDDLE_Y - half,
      width: 1,
      height: half * 2,
      fade: VERTICAL_FADE,
    };
  });
}

function edgeFade(column: number, radius: number) {
  if (column === -radius) return LEFT_EDGE_FADE;

  return column === radius ? RIGHT_EDGE_FADE : '';
}

function horizontalLines(radius: number): GridLine[] {
  const columns = Array.from({ length: radius * 2 + 1 }, (_, index) => index - radius);

  return columns.flatMap((column) => {
    const cellCount = radius * 2 + 1 - Math.abs(column);
    const firstCellTop = CENTER_Y - ROW_STEP * radius + Math.abs(column) * HALF_ROW;

    return Array.from({ length: cellCount - 1 }, (_, index) => {
      const top = firstCellTop + index * ROW_STEP + CARD_HEIGHT + HALF_GAP;
      const rowsFromMiddle = Math.abs(index - (cellCount - 2) / 2);

      return {
        id: `cell${column}/${top}`,
        ring: Math.max(Math.abs(column), Math.ceil(rowsFromMiddle + Math.abs(column) / 2)),
        left: CENTER_X + column * COLUMN_STEP - HALF_GAP,
        top,
        width: COLUMN_STEP,
        height: 1,
        fade: edgeFade(column, radius),
      };
    });
  });
}

interface BoardGridProps {
  /** 그리는 가장 바깥 고리 */
  radius: number;
  /** 이보다 바깥 고리의 선은 새로 열린 것이라 흐려졌다 나타납니다. */
  settledRadius: number;
}

/** 프레임 보드 뒤의 옅은 격자선입니다. 그리는 고리 안의 칸 사이에만 있고 벌집 바깥쪽 끝은 흐려집니다. */
export function BoardGrid({ radius, settledRadius }: BoardGridProps) {
  return (
    <div aria-hidden>
      {[...verticalLines(radius), ...horizontalLines(radius)].map(({ id, ring, fade, ...box }) => (
        <div
          key={id}
          className={`absolute bg-grey-100 ${fade} ${ring > settledRadius ? 'motion-safe:animate-ring-line' : ''}`}
          style={box}
        />
      ))}
    </div>
  );
}
