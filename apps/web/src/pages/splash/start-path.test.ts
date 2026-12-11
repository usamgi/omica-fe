import { afterEach, describe, expect, it, vi } from 'vitest';

import { servGetMyInfo } from '@/services/members/member-services';
import { ApiError } from '@/shared/api/api-fetch';
import { tokenStorage } from '@/shared/auth/token-storage';

import { resolveStartPath } from './start-path';

vi.mock('@/services/members/member-services', () => ({ servGetMyInfo: vi.fn() }));

const TOKENS = { accessToken: 'access', refreshToken: 'refresh' };

afterEach(() => {
  vi.mocked(servGetMyInfo).mockReset();
  localStorage.clear();
});

describe('resolveStartPath', () => {
  it('토큰이 없으면 내 정보를 부르지 않고 로그인으로 간다', async () => {
    expect(await resolveStartPath()).toBe('/login');
    expect(servGetMyInfo).not.toHaveBeenCalled();
  });

  it('내 정보를 읽으면 홈으로 간다', async () => {
    tokenStorage.save(TOKENS);
    vi.mocked(servGetMyInfo).mockResolvedValueOnce({
      memberId: 'm-1',
      nickname: '홍길동',
      language: 'ko',
      profileImageUrl: null,
      photoCount: 0,
      roomCount: 0,
      createdAt: '2026-12-11T00:00:00Z',
    });

    expect(await resolveStartPath()).toBe('/home');
  });

  it('403이면 가입 전이라 약관 동의로 간다', async () => {
    tokenStorage.save(TOKENS);
    vi.mocked(servGetMyInfo).mockRejectedValueOnce(
      new ApiError(403, '', { code: 'TERMS_REQUIRED' }),
    );

    expect(await resolveStartPath()).toBe('/terms');
  });

  it('401이면 재발급까지 실패한 것이라 로그인으로 간다', async () => {
    tokenStorage.save(TOKENS);
    vi.mocked(servGetMyInfo).mockRejectedValueOnce(
      new ApiError(401, '', { code: 'INVALID_TOKEN', isSessionExpired: true }),
    );

    expect(await resolveStartPath()).toBe('/login');
  });

  it('서버에 닿지 못하면 토큰을 믿고 홈으로 간다', async () => {
    tokenStorage.save(TOKENS);
    vi.mocked(servGetMyInfo).mockRejectedValueOnce(new ApiError(0, '', { code: 'NETWORK_ERROR' }));

    expect(await resolveStartPath()).toBe('/home');
  });
});
