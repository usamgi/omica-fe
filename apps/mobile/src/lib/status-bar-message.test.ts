import { describe, expect, it } from 'vitest';

import { readStatusBarStyle } from './status-bar-message';

describe('readStatusBarStyle', () => {
  it('상태 표시줄 메시지면 글자색을 돌려준다', () => {
    expect(readStatusBarStyle('{"type":"status-bar","style":"light"}')).toBe('light');
    expect(readStatusBarStyle('{"type":"status-bar","style":"dark"}')).toBe('dark');
  });

  it('모르는 종류나 글자색이면 무시한다', () => {
    expect(readStatusBarStyle('{"type":"other","style":"light"}')).toBeNull();
    expect(readStatusBarStyle('{"type":"status-bar","style":"auto"}')).toBeNull();
    expect(readStatusBarStyle('{"type":"status-bar"}')).toBeNull();
  });

  it('JSON이 아니거나 객체가 아니면 무시한다', () => {
    expect(readStatusBarStyle('light')).toBeNull();
    expect(readStatusBarStyle('null')).toBeNull();
    expect(readStatusBarStyle('"status-bar"')).toBeNull();
    expect(readStatusBarStyle('')).toBeNull();
  });
});
