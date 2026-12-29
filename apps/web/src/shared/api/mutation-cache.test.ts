import type { MutationMeta } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useToastStore } from '@/shared/ui/toast/toast-store';

import { ApiError } from './api-fetch';
import { createQueryClient } from './query-client';

interface FailOptions {
  error: unknown;
  meta?: MutationMeta;
  onError?: () => void;
}

async function runFailingMutation({ error, meta, onError }: FailOptions) {
  const queryClient = createQueryClient();
  const mutation = queryClient.getMutationCache().build(queryClient, {
    mutationFn: () => Promise.reject(error),
    meta,
    onError,
  });

  await mutation.execute(undefined).catch(() => undefined);

  return mutation;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createMutationCache', () => {
  it('뮤테이션이 실패하면 고른 문구로 토스트를 한 번 띄운다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');
    const onError = vi.fn();

    await runFailingMutation({
      error: new ApiError(0, '', { code: 'NETWORK_ERROR' }),
      onError,
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenCalledWith('연결이 불안정해요. 다시 시도해 주세요', { hasCheck: false });
  });

  it('문구가 기본 문구로 떨어지면 meta.fallbackMessage를 쓴다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    await runFailingMutation({
      error: new ApiError(500, '', { code: 'INTERNAL_SERVER_ERROR' }),
      meta: { fallbackMessage: '보내지 못했어요. 다시 시도해 주세요' },
    });

    expect(show).toHaveBeenCalledWith('보내지 못했어요. 다시 시도해 주세요', { hasCheck: false });
  });

  it('서버 문구가 있으면 meta.fallbackMessage보다 앞선다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    await runFailingMutation({
      error: new ApiError(409, '미션방의 최대 인원에 도달했습니다.', { code: 'ROOM_FULL' }),
      meta: { fallbackMessage: '보내지 못했어요' },
    });

    expect(show).toHaveBeenCalledWith('미션방의 최대 인원에 도달했습니다.', { hasCheck: false });
  });

  it('meta.messages에 그 코드가 있으면 공통 문구보다 앞서고, 다른 코드는 공통 문구를 쓴다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');
    const meta = { messages: { NOT_ROOM_MEMBER: '그룹 멤버만 보낼 수 있어요' } };

    await runFailingMutation({ error: new ApiError(403, '', { code: 'NOT_ROOM_MEMBER' }), meta });
    await runFailingMutation({ error: new ApiError(0, '', { code: 'NETWORK_ERROR' }), meta });

    expect(show.mock.calls.map(([message]) => message)).toEqual([
      '그룹 멤버만 보낼 수 있어요',
      '연결이 불안정해요. 다시 시도해 주세요',
    ]);
  });

  it('meta.isSilent면 토스트를 띄우지 않고 실패는 그대로 남는다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    const mutation = await runFailingMutation({
      error: new ApiError(0, '', { code: 'NETWORK_ERROR' }),
      meta: { isSilent: true },
    });

    expect(show).not.toHaveBeenCalled();
    expect(mutation.state.status).toBe('error');
  });

  it('사용자가 취소한 것은 토스트를 띄우지 않는다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    await runFailingMutation({ error: new DOMException('', 'AbortError') });

    expect(show).not.toHaveBeenCalled();
  });

  it('재발급까지 거절된 401은 로그인으로 보내는 쪽이 안내하므로 토스트를 띄우지 않는다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    await runFailingMutation({
      error: new ApiError(401, '', { code: 'AUTHENTICATION_REQUIRED', isSessionExpired: true }),
    });

    expect(show).not.toHaveBeenCalled();
  });

  it('공개 API의 401(로그인 코드 교환 실패 등)은 토스트로 알린다', async () => {
    const show = vi.spyOn(useToastStore.getState(), 'show');

    await runFailingMutation({
      error: new ApiError(401, '유효하지 않은 토큰입니다.', { code: 'INVALID_TOKEN' }),
    });

    expect(show).toHaveBeenCalledWith('유효하지 않은 토큰입니다.', { hasCheck: false });
  });
});
