import { describe, expect, it } from 'vitest';

import { isShareFileName, shareFileName } from './share-file-name';

describe('shareFileName', () => {
  it('날짜와 시각을 두 자리씩 채워 넣는다', () => {
    expect(shareFileName(new Date(2026, 0, 5, 0, 5, 9))).toBe('omica-20260105-000509.png');
  });

  it('1초만 달라도 이름이 겹치지 않는다', () => {
    const first = shareFileName(new Date(2026, 11, 25, 0, 15, 30));
    const second = shareFileName(new Date(2026, 11, 25, 0, 15, 31));

    expect(first).not.toBe(second);
  });
});

describe('isShareFileName', () => {
  it('공유하려고 만든 파일 이름을 알아본다', () => {
    expect(isShareFileName(shareFileName(new Date()))).toBe(true);
  });

  it('캐시에 있는 다른 파일은 공유 파일로 보지 않는다', () => {
    expect(isShareFileName('omica.png')).toBe(false);
    expect(isShareFileName('omica-20261225-001530.png.tmp')).toBe(false);
    expect(isShareFileName('photo-20261225-001530.png')).toBe(false);
    expect(isShareFileName('')).toBe(false);
  });
});
