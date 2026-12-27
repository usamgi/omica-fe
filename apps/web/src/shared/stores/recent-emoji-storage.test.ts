import { afterEach, describe, expect, it } from 'vitest';

import { MAX_RECENT_EMOJIS, recentEmojiStorage } from './recent-emoji-storage';

describe('recentEmojiStorage', () => {
  afterEach(() => localStorage.clear());

  it('처음에는 비어 있다', () => {
    expect(recentEmojiStorage.read()).toEqual([]);
  });

  it('붙인 이모티콘을 맨 앞에 넣는다', () => {
    recentEmojiStorage.record('😀');
    recentEmojiStorage.record('🔥');

    expect(recentEmojiStorage.read()).toEqual(['🔥', '😀']);
  });

  it('이미 있는 이모티콘을 다시 쓰면 맨 앞으로 옮기고 한 번만 둔다', () => {
    recentEmojiStorage.record('😀');
    recentEmojiStorage.record('🔥');
    recentEmojiStorage.record('😀');

    expect(recentEmojiStorage.read()).toEqual(['😀', '🔥']);
  });

  it('한 화면을 넘으면 가장 오래 쓴 것부터 뺀다', () => {
    const emojis = Array.from({ length: MAX_RECENT_EMOJIS + 1 }, (_, i) => String(i));
    emojis.forEach((emoji) => recentEmojiStorage.record(emoji));

    const recent = recentEmojiStorage.read();
    expect(recent).toHaveLength(MAX_RECENT_EMOJIS);
    expect(recent[0]).toBe(String(MAX_RECENT_EMOJIS));
    expect(recent).not.toContain('0');
  });

  it('저장된 값이 깨졌으면 빈 기록으로 본다', () => {
    localStorage.setItem('omica.recentEmojis', '{not json');
    expect(recentEmojiStorage.read()).toEqual([]);

    localStorage.setItem('omica.recentEmojis', JSON.stringify({ emoji: '😀' }));
    expect(recentEmojiStorage.read()).toEqual([]);

    localStorage.setItem('omica.recentEmojis', JSON.stringify(['😀', 1, null]));
    expect(recentEmojiStorage.read()).toEqual(['😀']);
  });

  it('지우면 다시 비어 있다', () => {
    recentEmojiStorage.record('😀');
    recentEmojiStorage.clear();

    expect(recentEmojiStorage.read()).toEqual([]);
  });
});
