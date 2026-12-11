import { describe, expect, it } from 'vitest';

import { fitsUploadLimit, thumbnailSize } from './make-thumbnail';

const MIB = 1024 * 1024;
const bytes = (size: number) => new Blob([new Uint8Array(size)]);

describe('thumbnailSize', () => {
  it('세로 사진은 높이를 400px에 맞추고 비율을 지킨다', () => {
    expect(thumbnailSize(1200, 1600)).toEqual({ width: 300, height: 400 });
  });

  it('가로 사진은 폭을 400px에 맞춘다', () => {
    expect(thumbnailSize(1600, 1200)).toEqual({ width: 400, height: 300 });
  });

  it('원본이 400px보다 작으면 키우지 않는다', () => {
    expect(thumbnailSize(300, 200)).toEqual({ width: 300, height: 200 });
  });
});

describe('fitsUploadLimit', () => {
  it('원본 2 MiB, 썸네일 512 KiB까지는 보낸다', () => {
    expect(fitsUploadLimit(bytes(2 * MIB), bytes(512 * 1024))).toBe(true);
  });

  it('원본이 2 MiB를 넘으면 보내지 않는다', () => {
    expect(fitsUploadLimit(bytes(2 * MIB + 1), bytes(1))).toBe(false);
  });

  it('썸네일이 512 KiB를 넘으면 보내지 않는다', () => {
    expect(fitsUploadLimit(bytes(1), bytes(512 * 1024 + 1))).toBe(false);
  });
});
