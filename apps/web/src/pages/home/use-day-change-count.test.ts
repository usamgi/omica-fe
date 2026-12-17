import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useDayChangeCount } from './use-day-change-count';

function renderDayChangeCount(initial: string | undefined) {
  return renderHook(({ missionDate }) => useDayChangeCount(missionDate), {
    initialProps: { missionDate: initial },
  });
}

describe('useDayChangeCount', () => {
  it('처음에는 0이고, 같은 날 보드를 다시 받아도 늘지 않는다', () => {
    const { result, rerender } = renderDayChangeCount('2026-12-15');

    rerender({ missionDate: '2026-12-15' });

    expect(result.current).toBe(0);
  });

  it('미션 날짜가 바뀔 때마다 1씩 는다', () => {
    const { result, rerender } = renderDayChangeCount('2026-12-15');

    rerender({ missionDate: '2026-12-16' });
    expect(result.current).toBe(1);

    rerender({ missionDate: '2026-12-17' });
    expect(result.current).toBe(2);
  });

  it('가짜 보드처럼 날짜가 없다가 생기거나 없어지면 늘지 않는다', () => {
    const { result, rerender } = renderDayChangeCount(undefined);

    rerender({ missionDate: '2026-12-15' });
    rerender({ missionDate: undefined });

    expect(result.current).toBe(0);
  });
});
