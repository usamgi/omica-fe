import type { DetailPhoto, PhotoDay } from '@/pages/profile/profile-types';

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

type PhotoRow = [url: string, caption: string, time: string];

/** 날짜와 `[사진, 한마디, 시:분]` 목록으로 하루치 사진을 만듭니다. */
function photoDay(date: string, word: string, rows: PhotoRow[]): [string, PhotoDay] {
  const photos = rows.map(([url, caption, time], index): DetailPhoto => ({
    id: `${date}-${index + 1}`,
    url,
    caption,
    takenAt: `${date}T${time}`,
  }));
  return [date, { word, photos }];
}

/**
 * 서버가 붙기 전에 쓰는 2026년 11월 사진 상세입니다. 키는 `YYYY-MM-DD`입니다.
 *
 * @remarks
 * 달력(`mock/calendar.ts`)과 같은 날에 같은 장 수입니다. 10일은 2장, 12일은 3장(PRF-02), 21일은 7장(PRF-02b)입니다.
 * 여러 장인 날의 두 번째 사진부터는 다른 날 사진을 다시 씁니다.
 */
export const MOCK_PHOTO_DAYS: Partial<Record<string, PhotoDay>> = Object.fromEntries([
  photoDay('2026-11-01', '바다', [[day1, '파도 소리가 계속 들리던 아침', '09:24']]),
  photoDay('2026-11-02', '커피', [[day2, '오늘의 첫 잔', '08:05']]),
  photoDay('2026-11-03', '노을', [[day3, '퇴근길에 멈춰 선 이유', '17:41']]),
  photoDay('2026-11-04', '골목', [[day4, '처음 걸어 본 길', '13:10']]),
  photoDay('2026-11-05', '꽃', [[day5, '길가에 핀 작은 꽃', '11:32']]),
  photoDay('2026-11-07', '그림자', [[day7, '내 그림자가 제일 길었던 시간', '16:20']]),
  photoDay('2026-11-08', '창문', [[day8, '창밖은 벌써 겨울', '10:02']]),
  photoDay('2026-11-09', '신발', [[day9, '오래 신은 운동화', '19:45']]),
  photoDay('2026-11-10', '하늘', [
    [day10, '구름이 손에 잡힐 것 같았던 날', '15:12'],
    [day9, '해 질 무렵 다시 본 하늘', '17:30'],
  ]),
  photoDay('2026-11-12', '빛', [
    [day12, '창으로 들어온 아침 햇살', '07:58'],
    [day13, '점심의 그림자 놀이', '12:40'],
    [day14, '가로등이 켜지는 순간', '18:03'],
  ]),
  photoDay('2026-11-13', '책', [[day13, '밑줄 긋고 싶은 문장', '22:15']]),
  photoDay('2026-11-14', '비', [[day14, '우산 위로 떨어지는 소리', '14:27']]),
  photoDay('2026-11-15', '고양이', [[day15, '동네 고양이와 눈이 마주침', '12:00']]),
  photoDay('2026-11-16', '나무', [[day16, '노랗게 물든 은행나무', '15:50']]),
  photoDay('2026-11-17', '거울', [[day17, '거울 속의 오늘', '08:44']]),
  photoDay('2026-11-18', '바람', [[day18, '머리카락이 날리던 다리 위', '16:08']]),
  photoDay('2026-11-20', '길', [[day20, '집으로 가는 지름길', '20:31']]),
  photoDay('2026-11-21', '손', [
    [day21, '따뜻한 손난로', '09:12'],
    [day1, '모래 위에 쓴 이름', '10:05'],
    [day2, '컵을 감싼 두 손', '11:20'],
    [day3, '노을을 가리키는 손끝', '12:48'],
    [day4, '친구와 맞잡은 손', '14:15'],
    [day5, '꽃잎을 받은 손바닥', '15:36'],
    [day7, '그림자로 만든 강아지', '17:02'],
  ]),
]);
