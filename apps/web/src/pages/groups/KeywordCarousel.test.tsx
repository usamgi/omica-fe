import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { RoomMissionResponse } from '@/services/rooms/rooms-types';

import { KeywordCarousel } from './KeywordCarousel';

const SLOT_WIDTH = 100;

function mission(missionDate: string, word: string, isToday = false): RoomMissionResponse {
  return {
    dailyMissionId: 1,
    missionDate,
    word,
    participantCount: 0,
    isToday,
    uploadedByMe: false,
  };
}

const MISSIONS = [
  mission('2026-11-26', '하늘', true),
  mission('2026-11-25', '붕어빵'),
  mission('2026-11-24', '가위바위보'),
];

function renderCarousel() {
  const onSelect = vi.fn();
  render(<KeywordCarousel missions={MISSIONS} selectedDate="2026-11-26" onSelect={onSelect} />);
  const track = screen.getByRole('group', { name: '미션 날짜' });
  const scrollTo = (left: number) => {
    track.scrollLeft = left;
    fireEvent.scroll(track);
  };
  return { onSelect, scrollTo };
}

function focusOf(word: string) {
  return Number(
    screen.getByRole('button', { name: new RegExp(word) }).style.getPropertyValue('--focus'),
  );
}

/** jsdom은 배치를 하지 않아 칸을 100px 간격으로 놓는다. 화면 너비가 0이라 scrollLeft가 곧 화면 가운데다. */
describe('KeywordCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return [...(this.parentElement?.children ?? [])].indexOf(this) * SLOT_WIDTH;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(SLOT_WIDTH);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('들어오면 고른 키워드만 커져 있다', () => {
    renderCarousel();

    expect([focusOf('가위바위보'), focusOf('붕어빵'), focusOf('하늘')]).toEqual([0, 0, 1]);
  });

  it('끄는 만큼 가운데에서 멀어지는 키워드는 작아지고 다가오는 키워드는 커진다', () => {
    const { scrollTo } = renderCarousel();

    scrollTo(175);

    expect(focusOf('하늘')).toBe(0.25);
    expect(focusOf('붕어빵')).toBe(0.75);
  });

  it('지나가는 키워드는 고르지 않고 가운데에 멈춘 키워드만 한 번 고른다', () => {
    const { onSelect, scrollTo } = renderCarousel();

    scrollTo(150);
    act(() => vi.advanceTimersByTime(50));
    scrollTo(50);
    act(() => vi.advanceTimersByTime(1000));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(MISSIONS[2]);
  });

  it('두 키워드 사이에서 붙잡고 있으면 아직 고르지 않는다', () => {
    const { onSelect, scrollTo } = renderCarousel();

    scrollTo(200);
    act(() => vi.advanceTimersByTime(1000));

    expect(onSelect).not.toHaveBeenCalled();
  });
});
