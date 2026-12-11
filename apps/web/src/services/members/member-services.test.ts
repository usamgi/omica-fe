import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/shared/api/api-fetch';

import { servCreateMember } from './member-services';

vi.mock('@/shared/api/api-fetch', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/api-fetch')>()),
  apiFetch: vi.fn(),
}));

const SIGNUP = {
  nickname: '셀린',
  language: 'ko',
  terms: { age: true, service: true, privacy: true, marketing: false },
};

afterEach(() => {
  vi.mocked(apiFetch).mockReset();
});

describe('servCreateMember', () => {
  it('닉네임과 약관 동의를 한 번에 보내고 created를 돌려준다', async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce(undefined);

    expect(await servCreateMember(SIGNUP)).toBe('created');
    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members', { method: 'POST', body: SIGNUP });
  });

  it('이미 가입한 계정이라 409가 오면 실패 대신 exists를 돌려준다', async () => {
    vi.mocked(apiFetch).mockRejectedValueOnce(
      new ApiError(409, '', { code: 'RESOURCE_ALREADY_EXISTS' }),
    );

    expect(await servCreateMember(SIGNUP)).toBe('exists');
  });

  it('그 밖의 실패는 그대로 던진다', async () => {
    const error = new ApiError(400, '', { code: 'NICKNAME_INVALID' });
    vi.mocked(apiFetch).mockRejectedValueOnce(error);

    await expect(servCreateMember(SIGNUP)).rejects.toBe(error);
  });
});
