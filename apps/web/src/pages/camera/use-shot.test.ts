import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useShot } from './use-shot';

const createObjectURL = vi.fn<(photo: Blob) => string>();
const revokeObjectURL = vi.fn<(url: string) => void>();

beforeEach(() => {
  let count = 0;
  createObjectURL.mockImplementation(() => `blob:shot-${(count += 1)}`);
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
});

afterEach(() => {
  createObjectURL.mockReset();
  revokeObjectURL.mockReset();
});

describe('useShot', () => {
  it('새 사진으로 바꾸면 이전 주소를 해제하고, 비우면 남은 주소도 해제한다', () => {
    const { result } = renderHook(() => useShot());

    act(() => result.current.replaceShot(new Blob(['a'])));
    act(() => result.current.replaceShot(new Blob(['b'])));

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:shot-1');
    expect(result.current.shot?.url).toBe('blob:shot-2');

    act(() => result.current.replaceShot(null));

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:shot-2');
    expect(result.current.shot).toBeNull();
  });

  it('화면을 떠나면 주소를 해제하고, 그 뒤에 늦게 온 사진으로는 주소를 만들지 않는다', () => {
    const { result, unmount } = renderHook(() => useShot());
    const { replaceShot } = result.current;

    act(() => replaceShot(new Blob(['a'])));
    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:shot-1');

    replaceShot(new Blob(['late']));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
  });
});
