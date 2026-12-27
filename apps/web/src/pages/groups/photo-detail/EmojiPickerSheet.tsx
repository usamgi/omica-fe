import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { SearchIcon } from '@/shared/icons';
import { recentEmojiStorage } from '@/shared/stores/recent-emoji-storage';

import {
  EMOJI_TABS,
  EMOJIS_BY_TAB,
  fillRecentTab,
  searchEmojis,
  type EmojiTab,
} from './emoji-catalog';
import { EmojiDragGhost } from './EmojiDragGhost';
import { PhotoSheet } from './PhotoSheet';
import type { PhotoPoint } from './sticker-placement';
import { useEmojiDrag, type CanStartDrag } from './use-emoji-drag';

/** 시트 높이(px). 3번째 줄이 아래 이모티콘 줄과 붙어 보이지 않도록 시안(486)보다 12px 높입니다. */
const SHEET_HEIGHT = 498;
/** 끄는 손가락이 시트 위 끝보다 이만큼 위로 가면 시트를 내리고, 돌아오면 다시 올립니다. */
const LOWER_MARGIN = 6;
/** 터치 화면은 이만큼(ms) 누르고 있어야 집힙니다. 그 전에 움직이면 목록 스크롤입니다. */
const TOUCH_HOLD = 160;
/** 닫히는 움직임이 끝난 뒤 검색어와 탭을 처음으로 되돌립니다. */
const RESET_DELAY = 300;

/** 위로 10px 넘게, 옆보다 위아래로 더 많이 끌면 집힙니다 (ROM-04e1). */
const canStartDrag: CanStartDrag = ({ offset, elapsed, pointerType }) =>
  -offset.y > 10 &&
  Math.abs(offset.y) > Math.abs(offset.x) &&
  (pointerType !== 'touch' || elapsed >= TOUCH_HOLD);

interface EmojiPickerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** 이모티콘을 탭했을 때 */
  onPick: (emoji: string) => void;
  /** 이모티콘을 끌어 꺼내 놓았을 때. 손가락을 뗀 화면 좌표를 넘깁니다. */
  onDrop: (emoji: string, point: PhotoPoint) => void;
}

/**
 * @description 이모티콘 더보기 시트 (ROM-04e, 04e1, 04e2, 04e3)
 *
 * @remarks
 * 탭마다 21개를 한 줄 7개로 보여 주고, 검색어를 넣으면 이름에 검색어가 든 이모티콘으로 바뀝니다. 검색어를 지우면 고른 탭으로 돌아갑니다.
 * 탭하면 부모가 시트를 닫고 붙입니다. 위로 끌면 집혀서, 손가락이 시트 위로 올라가면 시트가 내려가고 사진에 놓을 수 있습니다. 손가락이 시트 쪽으로 돌아오면 시트도 다시 올라옵니다.
 */
export function EmojiPickerSheet({ isOpen, onClose, onPick, onDrop }: EmojiPickerSheetProps) {
  const [tab, setTab] = useState<EmojiTab>('최근');
  const [query, setQuery] = useState('');
  const [isLowered, setIsLowered] = useState(false);
  // 열 때마다 최근 기록을 새로 읽고, 열려 있거나 닫히는 동안은 순서를 그대로 둔다
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [recentTab, setRecentTab] = useState(() => fillRecentTab(recentEmojiStorage.read()));
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setRecentTab(fillRecentTab(recentEmojiStorage.read()));
  }
  const gridRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);
  const { drag, startDrag, consumeClick } = useEmojiDrag({
    onPick: () => {
      setIsLowered(false);
      if ('vibrate' in navigator) navigator.vibrate(8);
    },
    onMove: ({ y }) => {
      // 손가락이 시트 위로 올라가면 내리고, 시트 쪽으로 돌아오면 다시 올린다
      setIsLowered(y < window.innerHeight - SHEET_HEIGHT - LOWER_MARGIN);
    },
    onDrop,
  });
  // 끄는 동안만 내려 둔다. 놓거나 끌기가 취소되면 시트가 돌아온다
  const isSheetLowered = isLowered && drag !== null;

  useEffect(() => {
    if (isOpen) return;
    const timer = setTimeout(() => {
      setTab('최근');
      setQuery('');
    }, RESET_DELAY);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // 터치로 꾹 누른 뒤 움직이면 목록이 스크롤되지 않고 이모티콘이 집히게 한다
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    let touchedAt = 0;
    const recordTouch = (event: TouchEvent) => {
      touchedAt = event.timeStamp;
    };
    const holdScroll = (event: TouchEvent) => {
      if (event.cancelable && event.timeStamp - touchedAt >= TOUCH_HOLD) event.preventDefault();
    };
    grid.addEventListener('touchstart', recordTouch, { passive: true });
    grid.addEventListener('touchmove', holdScroll, { passive: false });
    return () => {
      grid.removeEventListener('touchstart', recordTouch);
      grid.removeEventListener('touchmove', holdScroll);
    };
  }, []);

  const keyword = query.trim();
  const isSearching = keyword.length > 0;
  const emojis = isSearching
    ? searchEmojis(keyword)
    : tab === '최근'
      ? recentTab
      : EMOJIS_BY_TAB[tab];

  const measureMoreBelow = () => {
    const grid = gridRef.current;
    if (grid) setHasMoreBelow(grid.scrollHeight - grid.scrollTop - grid.clientHeight > 1);
  };

  // 탭이나 검색어가 바뀌면 목록 길이가 달라지므로 아래에 더 있는지 다시 잰다
  useLayoutEffect(measureMoreBelow, [tab, keyword]);

  const chooseTab = (next: EmojiTab) => {
    setTab(next);
    setQuery('');
    if (gridRef.current) gridRef.current.scrollTop = 0;
  };

  const pick = (emoji: string) => {
    if (consumeClick()) return;
    onPick(emoji);
  };

  return (
    <PhotoSheet
      isOpen={isOpen}
      onClose={onClose}
      title="이모티콘 더보기"
      isLowered={isSheetLowered}
    >
      <div className="flex h-107.5 flex-col">
        {/* 탭이 화면 끝이 아니라 양옆 16px 여백 안에서 잘리도록 여백은 탭 줄이 아니라 이 묶음에 둔다 */}
        <div className="flex shrink-0 flex-col gap-3 px-4">
          <label className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white-opacity-100 pr-4 pl-3 text-grey-400 inset-ring inset-ring-white-opacity-100">
            <SearchIcon />
            <input
              type="text"
              enterKeyHint="search"
              aria-label="이모티콘 검색"
              placeholder="이모티콘 검색"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-body-l-semibold text-white outline-none placeholder:text-grey-400"
            />
          </label>
          <div className="flex shrink-0 [scrollbar-width:none] gap-1.5 overflow-x-auto">
            {EMOJI_TABS.map((name) => {
              // 검색하는 동안은 고른 탭 표시를 끈다
              const isSelected = !isSearching && name === tab;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseTab(name)}
                  className={`h-8 shrink-0 rounded-full px-3.5 text-body-s-semibold transition-colors duration-200 ${isSelected ? 'bg-white text-grey-900' : 'bg-white-opacity-100 text-grey-300'}`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
        {/* 시트 위에 뜬 이모티콘 줄이 그리드 아래를 덮지 않도록 탭 줄 바로 밑에 붙인다 */}
        <div className="relative shrink-0">
          <div
            ref={gridRef}
            data-sheet-scroll
            onScroll={measureMoreBelow}
            className="h-37.5 [scrollbar-width:none] overflow-y-auto"
          >
            {emojis.length > 0 ? (
              <div className="grid grid-cols-7 px-4">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`${emoji} 붙이기`}
                    onPointerDown={(event) => startDrag(emoji, event, canStartDrag)}
                    onClick={() => pick(emoji)}
                    className={`flex h-12.5 touch-pan-y items-center justify-center text-[30px] leading-none transition-transform duration-120 select-none ${drag?.emoji === emoji ? 'scale-118' : ''}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            ) : (
              <p className="pt-11 text-center text-body-s-medium text-grey-400">
                &apos;{keyword}&apos;에 맞는 이모티콘이 없어요
              </p>
            )}
          </div>
          <div
            aria-hidden
            data-more-below={hasMoreBelow}
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-t from-grey-800 to-transparent transition-opacity duration-200 ${hasMoreBelow ? '' : 'opacity-0'}`}
          />
        </div>
      </div>
      <EmojiDragGhost drag={drag} />
    </PhotoSheet>
  );
}
