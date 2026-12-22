import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiFetch } from '@/shared/api/api-fetch';
import { tokenStorage } from '@/shared/auth/token-storage';

import {
  servCreateLinkToken,
  servCreateMember,
  servCreateProfileImageUploadUrl,
  servDeleteProfileImage,
  servDeleteSocialAccount,
  servGetNotificationSettings,
  servGetPhotoCalendar,
  servGetSocialAccounts,
  servUpdateMyInfo,
  servUpdateNotificationSettings,
  servUpdateProfileImage,
  servWithdraw,
} from './member-services';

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
  localStorage.clear();
});

describe('servCreateMember', () => {
  it('닉네임과 약관 동의를 한 번에 보내고, 가입 응답의 새 토큰으로 바꿔 둔다', async () => {
    tokenStorage.save({ accessToken: 'guest-access', refreshToken: 'guest-refresh' });
    vi.mocked(apiFetch).mockResolvedValueOnce({
      memberId: 'm-1',
      accessToken: 'member-access',
      refreshToken: 'member-refresh',
    });

    expect(await servCreateMember(SIGNUP)).toBe('created');
    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members', { method: 'POST', body: SIGNUP });
    expect(tokenStorage.getAccessToken()).toBe('member-access');
    expect(tokenStorage.getRefreshToken()).toBe('member-refresh');
  });

  it('이미 가입한 계정이라 409가 오면 실패 대신 exists를 돌려준다', async () => {
    vi.mocked(apiFetch).mockRejectedValueOnce(
      new ApiError(409, '', { code: 'RESOURCE_ALREADY_EXISTS' }),
    );

    expect(await servCreateMember(SIGNUP)).toBe('exists');
    expect(tokenStorage.getAccessToken()).toBeNull();
  });

  it('그 밖의 실패는 그대로 던진다', async () => {
    const error = new ApiError(400, '', { code: 'NICKNAME_INVALID' });
    vi.mocked(apiFetch).mockRejectedValueOnce(error);

    await expect(servCreateMember(SIGNUP)).rejects.toBe(error);
  });
});

describe('servUpdateMyInfo', () => {
  it('바꿀 닉네임만 PATCH로 보내고 바뀐 내 정보를 돌려준다', async () => {
    const updated = { memberId: 'm-1', nickname: '하람', language: 'ko' };
    vi.mocked(apiFetch).mockResolvedValueOnce(updated);

    expect(await servUpdateMyInfo({ nickname: '하람' })).toEqual(updated);
    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me', {
      method: 'PATCH',
      body: { nickname: '하람' },
    });
  });
});

describe('servGetPhotoCalendar', () => {
  it('연도와 월을 쿼리로 보내 그 달의 사진 달력을 읽는다', async () => {
    await servGetPhotoCalendar(2026, 11);

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/photo-calendar', {
      query: { year: 2026, month: 11 },
      signal: undefined,
    });
  });
});

describe('프로필 사진', () => {
  it('업로드 주소는 파일 이름, 형식, 용량을 POST로 보내 받는다', async () => {
    const body = { fileName: 'profile.jpg', contentType: 'image/jpeg', fileSizeBytes: 2048 };

    await servCreateProfileImageUploadUrl(body);

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/profile-image/upload-url', {
      method: 'POST',
      body,
    });
  });

  it('올린 사진의 키를 PUT으로 저장한다', async () => {
    await servUpdateProfileImage('profile/m1.jpg');

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/profile-image', {
      method: 'PUT',
      body: { objectKey: 'profile/m1.jpg' },
    });
  });

  it('기본 이미지로 되돌릴 때는 DELETE를 보낸다', async () => {
    await servDeleteProfileImage();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/profile-image', {
      method: 'DELETE',
    });
  });
});

describe('servWithdraw', () => {
  it('내 회원 정보에 DELETE를 보내 탈퇴한다', async () => {
    await servWithdraw();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me', { method: 'DELETE' });
  });
});

describe('소셜 계정', () => {
  it('연결된 계정 목록을 GET으로 읽는다', async () => {
    await servGetSocialAccounts();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/social-accounts', {
      signal: undefined,
    });
  });

  it('연동 토큰은 POST로 받는다', async () => {
    await servCreateLinkToken();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/social-accounts/link-token', {
      method: 'POST',
    });
  });

  it('해제할 때는 공급자 이름으로 DELETE를 보낸다', async () => {
    await servDeleteSocialAccount('google');

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/social-accounts/google', {
      method: 'DELETE',
    });
  });
});

describe('알림 설정', () => {
  it('알림 설정을 GET으로 읽는다', async () => {
    await servGetNotificationSettings();

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/settings', { signal: undefined });
  });

  it('바꿀 때는 켤지 끌지를 PUT으로 보낸다', async () => {
    await servUpdateNotificationSettings({ pushEnabled: false });

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/members/me/settings', {
      method: 'PUT',
      body: { pushEnabled: false },
    });
  });
});
