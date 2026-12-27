import type { StatusBarStyle } from '@mission/shared';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useStatusBarStyle } from './use-status-bar-style';

afterEach(() => {
  delete window.ReactNativeWebView;
});

describe('useStatusBarStyle', () => {
  it('앱 안이면 글자색을 앱에 알리고, 화면을 떠나면 어두운 글자로 되돌린다', () => {
    const postMessage = vi.fn();
    window.ReactNativeWebView = { postMessage };

    const { unmount } = renderHook(() => useStatusBarStyle('light'));
    expect(postMessage).toHaveBeenLastCalledWith('{"type":"status-bar","style":"light"}');

    unmount();
    expect(postMessage).toHaveBeenLastCalledWith('{"type":"status-bar","style":"dark"}');
  });

  it('글자색이 바뀌면 새 글자색을 알린다', () => {
    const postMessage = vi.fn();
    window.ReactNativeWebView = { postMessage };

    const { rerender } = renderHook(({ style }) => useStatusBarStyle(style), {
      initialProps: { style: 'light' as StatusBarStyle },
    });
    rerender({ style: 'dark' });

    expect(postMessage).toHaveBeenLastCalledWith('{"type":"status-bar","style":"dark"}');
  });

  it('웹 브라우저에서는 아무것도 하지 않는다', () => {
    expect(() => renderHook(() => useStatusBarStyle('light')).unmount()).not.toThrow();
  });
});
