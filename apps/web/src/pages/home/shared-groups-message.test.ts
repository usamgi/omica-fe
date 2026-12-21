import { describe, expect, it } from 'vitest';

import { sharedGroupsMessage } from './shared-groups-message';

describe('sharedGroupsMessage', () => {
  it('한 그룹에만 올리면 그 그룹 이름만 말한다', () => {
    expect(sharedGroupsMessage(['대학 동기방'])).toBe('대학 동기방에 올렸어요');
  });

  it('여러 그룹에 올리면 첫 그룹과 나머지 수를 말한다', () => {
    expect(sharedGroupsMessage(['대학 동기방', '회사 동기', '가족', '동아리'])).toBe(
      '대학 동기방 외 3곳에 올렸어요',
    );
  });
});
