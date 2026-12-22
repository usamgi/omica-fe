import { type CSSProperties, useEffect, useLayoutEffect, useRef } from 'react';

import type { RoomMissionResponse } from '@/services/rooms/rooms-types';

import { findFocusPosition, getFocusRatio, getShifts } from './keyword-focus';
import { formatMissionDate } from './mission-day';

/** 스크롤 이벤트 사이 간격보다 길어야 움직이는 중에 멈췄다고 보지 않는다. iOS 웹뷰에 `scrollend`가 없는 버전이 있어 시간으로 잰다. */
const SETTLE_MS = 120;
/** 스냅이 끝나도 소수점 좌표 때문에 가운데와 조금 어긋난다 */
const CENTER_TOLERANCE_PX = 2;

/** 가운데에 온 키워드의 최소 너비 */
const FOCUSED_MIN_WIDTH_PX = 72;

/**
 * `--focus`(0~1)는 `drawFocus`가 스크롤 위치에 맞춰 넣는다.
 * 글자 크기나 여백처럼 레이아웃이 바뀌는 속성을 쓰면 iOS가 매번 스냅을 다시 맞춰 관성이 끊기고 스크롤 이벤트가 멈추지 않는다.
 * 작은 글자와 큰 글자가 오래 겹치면 번져 보여, 투명도는 앞쪽 1/3에서 모두 바꾼다.
 */
const SMALL_WORD_STYLE: CSSProperties = {
  transform: 'scale(calc(1 + 1.5 * var(--focus, 0)))',
  opacity: 'calc(1 - 3 * var(--focus, 0))',
};
const BIG_WORD_STYLE: CSSProperties = {
  transform: 'translate(-50%, -50%) scale(calc(0.4 + 0.6 * var(--focus, 0)))',
  opacity: 'calc(3 * var(--focus, 0))',
};
const DATE_STYLE: CSSProperties = { transform: 'translateY(calc(15px * var(--focus, 0)))' };

interface KeywordCarouselProps {
  /** 서버가 준 순서 그대로, 오늘이 맨 앞인 목록 */
  missions: RoomMissionResponse[];
  /** `YYYY-MM-DD` */
  selectedDate: string;
  /** 키워드를 누르거나, 끌다가 다른 키워드가 가운데에 멈추면 불립니다. 지나가는 키워드로는 불리지 않습니다. */
  onSelect: (mission: RoomMissionResponse) => void;
}

/** 그룹 상세 위의 날짜별 키워드. 왼쪽이 과거, 오른쪽 끝이 오늘이고 가운데에 온 키워드가 커집니다. */
export function KeywordCarousel({ missions, selectedDate, onSelect }: KeywordCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLDivElement>(null);
  const settleTimerRef = useRef<number>(undefined);
  const ordered = [...missions].reverse();

  useLayoutEffect(() => {
    const track = trackRef.current;
    const selected = selectedRef.current;
    if (!track || !selected) return;

    // 끌어서 고른 키워드는 이미 가운데라, 다시 스크롤하면 끝에서 튕기던 움직임이 끊긴다
    const distance = getCenter(selected) - getViewCenter(track);
    if (Math.abs(distance) > CENTER_TOLERANCE_PX) track.scrollLeft += distance;
    // 처음 자리를 잡은 뒤에 켜야 화면에 들어올 때 과거에서 미끄러져 오지 않는다
    track.dataset.placed = '';
  }, [selectedDate]);

  useLayoutEffect(() => {
    if (trackRef.current) drawFocus(trackRef.current);
  }, [missions]);

  useEffect(() => () => window.clearTimeout(settleTimerRef.current), []);

  const selectCentered = () => {
    const track = trackRef.current;
    if (!track) return;

    // 손가락으로 붙잡고 있으면 스냅 전이라 가운데에 맞은 키워드가 없고, 놓으면 스냅이 스크롤을 다시 일으킨다
    const viewCenter = getViewCenter(track);
    const centered = ordered.find(
      (_, index) =>
        Math.abs(getCenter(track.children[index] as HTMLElement) - viewCenter) <=
        CENTER_TOLERANCE_PX,
    );
    if (centered && centered.missionDate !== selectedDate) onSelect(centered);
  };

  const handleScroll = () => {
    if (trackRef.current) drawFocus(trackRef.current);
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(selectCentered, SETTLE_MS);
  };

  return (
    // 양 끝 여백은 화면 절반에서 작은 키워드 최소 너비(5.5rem)의 절반을 뺀 값이라야 양 끝 키워드도 가운데에 온다
    <div
      ref={trackRef}
      role="group"
      aria-label="미션 날짜"
      onScroll={handleScroll}
      className="relative flex h-17 shrink-0 snap-x snap-mandatory [scrollbar-width:none] items-center gap-2 overflow-x-auto px-[calc(50%-2.75rem)] motion-safe:data-placed:scroll-smooth [&::-webkit-scrollbar]:hidden"
    >
      {ordered.map((mission) => {
        const isSelected = mission.missionDate === selectedDate;
        return (
          // 스냅은 transform까지 따라가므로, 옮기는 버튼이 아니라 제자리에 있는 이 칸에 건다
          <div
            key={mission.missionDate}
            ref={isSelected ? selectedRef : undefined}
            className="shrink-0 snap-center"
          >
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(mission)}
              className="flex h-14 min-w-22 flex-col items-center justify-center gap-0.5 px-3.5 whitespace-nowrap"
            >
              <span className="relative">
                <span style={SMALL_WORD_STYLE} className="block text-body-m-medium text-grey-900">
                  {mission.word}
                </span>
                <span
                  aria-hidden
                  style={BIG_WORD_STYLE}
                  className="absolute top-1/2 left-1/2 text-display-word text-grey-1000"
                >
                  {mission.word}
                </span>
              </span>
              <span
                style={DATE_STYLE}
                className={`text-grey-400 ${isSelected ? 'text-caption-m-semibold' : 'text-caption-s-medium'}`}
              >
                {formatMissionDate(mission.missionDate)}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function getCenter(slot: HTMLElement): number {
  return slot.offsetLeft + slot.offsetWidth / 2;
}

function getViewCenter(track: HTMLElement): number {
  return track.scrollLeft + track.clientWidth / 2;
}

/** 가운데에 가까운 키워드일수록 크게 그리고, 커진 만큼 양옆을 밀어냅니다. */
function drawFocus(track: HTMLElement) {
  const slots = [...track.children] as HTMLElement[];
  const position = findFocusPosition(slots.map(getCenter), getViewCenter(track));
  const ratios = slots.map((_, index) => getFocusRatio(index, position));
  const growths = slots.map((slot, index) => {
    const bigWord = slot.querySelector<HTMLElement>('[aria-hidden]');
    const focusedWidth = Math.max(bigWord?.offsetWidth ?? 0, FOCUSED_MIN_WIDTH_PX);
    return (focusedWidth - slot.offsetWidth) * ratios[index];
  });

  getShifts(growths, position).forEach((shift, index) => {
    const button = slots[index].firstElementChild as HTMLElement;
    button.style.setProperty('--focus', String(ratios[index]));
    button.style.transform = `translateX(${shift}px)`;
  });
}
