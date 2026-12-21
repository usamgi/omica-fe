import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTodayShotStore } from './today-shot';

const createObjectURL = vi.fn<(photo: Blob) => string>();
const revokeObjectURL = vi.fn<(url: string) => void>();

beforeEach(() => {
  let count = 0;
  createObjectURL.mockImplementation(() => `blob:sent-${(count += 1)}`);
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
  useTodayShotStore.setState({ sent: null, sendCount: 0, landedCount: 0 });
});

afterEach(() => {
  vi.useRealTimers();
  createObjectURL.mockReset();
  revokeObjectURL.mockReset();
});

describe('useTodayShotStore', () => {
  it('보내면 자기 주소를 만들고, 다시 보내면 이전 주소를 해제한다', () => {
    const { send } = useTodayShotStore.getState();

    send(new Blob(['a']), '하늘', ['group-1'], 0);
    send(new Blob(['b']), '', ['group-2'], 0);

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:sent-1');
    expect(useTodayShotStore.getState().sent).toMatchObject({
      photoUrl: 'blob:sent-2',
      caption: '',
      groupIds: ['group-2'],
    });
  });

  it('보낸 날은 응답을 받은 때가 아니라 보내기를 시작한 때의 한국 시간 날짜다', () => {
    const startedBeforeMidnight = Date.parse('2026-12-15T14:59:59Z');
    vi.useFakeTimers({ now: Date.parse('2026-12-15T15:00:01Z') });

    useTodayShotStore.getState().send(new Blob(['a']), '', ['group-1'], startedBeforeMidnight);

    expect(useTodayShotStore.getState().sent?.dayKey).toBe('2026-12-15');
  });

  it('보낼 때마다 내려앉을 차례가 생기고, 모션을 튼 뒤에는 사라진다', () => {
    const { send, markLanded } = useTodayShotStore.getState();

    send(new Blob(['a']), '', ['group-1'], 0);
    const afterSend = useTodayShotStore.getState();
    expect(afterSend.sendCount).toBeGreaterThan(afterSend.landedCount);

    markLanded();
    const afterLanding = useTodayShotStore.getState();
    expect(afterLanding.sendCount).toBe(afterLanding.landedCount);
  });
});
