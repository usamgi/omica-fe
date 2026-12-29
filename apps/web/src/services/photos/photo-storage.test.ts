import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';

import { uploadToStorage } from './photo-storage';

const photo = new Blob(['jpeg'], { type: 'image/jpeg' });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('uploadToStorage', () => {
  it('파일 형식을 Content-Type으로 붙여 PUT하고 토큰은 붙이지 않는다', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await uploadToStorage('https://storage.test/put', photo);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://storage.test/put');
    expect(init.method).toBe('PUT');
    expect(init.body).toBe(photo);
    expect(init.headers).toEqual({ 'Content-Type': 'image/jpeg' });
  });

  it('저장소가 거절하면 그 상태의 UNKNOWN ApiError를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 403 })));

    const error = await uploadToStorage('https://storage.test/put', photo).catch(
      (caught) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 403, code: 'UNKNOWN' });
  });

  it('연결이 끊기면 NETWORK_ERROR를 던진다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(uploadToStorage('https://storage.test/put', photo)).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('호출부가 취소하면 NETWORK_ERROR가 아니라 취소 에러를 던진다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: RequestInit) => {
        init.signal?.throwIfAborted();
        return Promise.resolve(new Response(null));
      }),
    );

    await expect(
      uploadToStorage('https://storage.test/put', photo, AbortSignal.abort()),
    ).rejects.toMatchObject({ name: 'AbortError' });
  });
});
