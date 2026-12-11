import { describe, expect, it } from 'vitest';

import type { BoardPhoto } from './home-types';
import { photoDetailPath } from './photo-detail-path';

const photo: BoardPhoto = {
  id: 'p-1',
  authorName: '지우',
  photoUrl: 'p.jpg',
  isOpen: true,
  groupId: 'r-1',
};
const board = { missionDate: '2026-12-12' };

describe('photoDetailPath', () => {
  it('사진의 그룹과 미션 날짜로 상세 주소를 만든다', () => {
    expect(photoDetailPath(board, photo)).toBe('/groups/r-1/photos/2026-12-12/p-1');
  });

  it('들어갈 그룹이나 미션 날짜가 없으면 null이다', () => {
    expect(photoDetailPath(board, { ...photo, groupId: undefined })).toBeNull();
    expect(photoDetailPath({}, photo)).toBeNull();
  });

  it('주소에 들어가는 id를 감싼다', () => {
    expect(photoDetailPath(board, { ...photo, id: 'a/b', groupId: 'c?d' })).toBe(
      '/groups/c%3Fd/photos/2026-12-12/a%2Fb',
    );
  });
});
