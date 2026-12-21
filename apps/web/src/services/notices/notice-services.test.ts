import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/shared/api/api-fetch';

import { servFetchNotice, servReadAllNotices } from './notice-services';

vi.mock('@/shared/api/api-fetch', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/api-fetch')>()),
  apiFetch: vi.fn(),
}));

afterEach(() => {
  vi.mocked(apiFetch).mockReset();
});

describe('servFetchNotice', () => {
  it('공지 번호로 상세를 읽는다', async () => {
    await servFetchNotice(6);

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/notices/6', { signal: undefined });
  });
});

describe('servReadAllNotices', () => {
  it('공지를 모두 봤다고 PATCH로 알린다', async () => {
    await servReadAllNotices();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/notices/read-all', { method: 'PATCH' });
  });
});
