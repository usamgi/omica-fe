import type { PhotoCalendarMonth } from '@/pages/profile/profile-types';

import day1 from './photos/day-1.jpg';
import day10 from './photos/day-10.jpg';
import day12 from './photos/day-12.jpg';
import day13 from './photos/day-13.jpg';
import day14 from './photos/day-14.jpg';
import day15 from './photos/day-15.jpg';
import day16 from './photos/day-16.jpg';
import day17 from './photos/day-17.jpg';
import day18 from './photos/day-18.jpg';
import day2 from './photos/day-2.jpg';
import day20 from './photos/day-20.jpg';
import day21 from './photos/day-21.jpg';
import day3 from './photos/day-3.jpg';
import day4 from './photos/day-4.jpg';
import day5 from './photos/day-5.jpg';
import day7 from './photos/day-7.jpg';
import day8 from './photos/day-8.jpg';
import day9 from './photos/day-9.jpg';

/** 서버가 붙기 전에 쓰는 오늘입니다. 시안과 같은 달을 보여 주려고 날짜를 고정합니다. */
export const MOCK_TODAY = new Date(2026, 10, 22);

const one = (thumbnailUrl: string) => ({ thumbnailUrl, count: 1 });

/** 서버가 붙기 전에 쓰는 2026년 11월 사진 달력입니다. 10일, 12일, 21일은 2장 이상 올린 날입니다. */
export const MOCK_CALENDAR: PhotoCalendarMonth = {
  year: 2026,
  month: 11,
  photoCount: 18,
  photosByDay: {
    1: one(day1),
    2: one(day2),
    3: one(day3),
    4: one(day4),
    5: one(day5),
    7: one(day7),
    8: one(day8),
    9: one(day9),
    10: { thumbnailUrl: day10, count: 2 },
    12: { thumbnailUrl: day12, count: 3 },
    13: one(day13),
    14: one(day14),
    15: one(day15),
    16: one(day16),
    17: one(day17),
    18: one(day18),
    20: one(day20),
    21: { thumbnailUrl: day21, count: 7 },
  },
};
