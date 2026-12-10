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
  createObjectURL.mockReset();
  revokeObjectURL.mockReset();
});

describe('useTodayShotStore', () => {
  it('보내면 자기 주소를 만들고, 다시 보내면 이전 주소를 해제한다', () => {
    const { send } = useTodayShotStore.getState();

    send(new Blob(['a']), '하늘', ['group-1']);
    send(new Blob(['b']), '', ['group-2']);

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:sent-1');
    expect(useTodayShotStore.getState().sent).toEqual({
      photoUrl: 'blob:sent-2',
      caption: '',
      groupIds: ['group-2'],
    });
  });

  it('보낼 때마다 내려앉을 차례가 생기고, 모션을 튼 뒤에는 사라진다', () => {
    const { send, markLanded } = useTodayShotStore.getState();

    send(new Blob(['a']), '', ['group-1']);
    const afterSend = useTodayShotStore.getState();
    expect(afterSend.sendCount).toBeGreaterThan(afterSend.landedCount);

    markLanded();
    const afterLanding = useTodayShotStore.getState();
    expect(afterLanding.sendCount).toBe(afterLanding.landedCount);
  });
});
