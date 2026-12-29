import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';

import { servCreatePhoto, servCreateUploadUrl } from './photo-services';
import { uploadToStorage } from './photo-storage';
import { useSendTodayPhoto } from './use-send-today-photo';

vi.mock('./photo-services', () => ({
  servCreateUploadUrl: vi.fn(),
  servCreatePhoto: vi.fn(),
}));

vi.mock('./photo-storage', () => ({ uploadToStorage: vi.fn() }));

const photo = new Blob(['original'], { type: 'image/jpeg' });
const thumbnail = new Blob(['thumb'], { type: 'image/jpeg' });

const input = {
  photo,
  thumbnail,
  dailyMissionId: 2,
  roomIds: ['room-1'],
  caption: '컵',
  signal: new AbortController().signal,
  onRegister: () => {},
};

function renderSend() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { result } = renderHook(() => useSendTodayPhoto(), { wrapper });

  return {
    result,
    invalidatedKeys: () => invalidate.mock.calls.map(([filters]) => filters?.queryKey),
  };
}

function givenUploadTargets() {
  vi.mocked(servCreateUploadUrl).mockResolvedValue({
    original: { uploadUrl: 'https://storage.test/o', objectKey: 'photos/a.jpg' },
    thumbnail: { uploadUrl: 'https://storage.test/t', objectKey: 'photos/a_thumb.jpg' },
  });
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useSendTodayPhoto', () => {
  it('업로드 주소를 받아 두 파일을 올린 뒤 받은 키로 등록하고, 홈과 그룹과 그룹 사진을 다시 읽는다', async () => {
    givenUploadTargets();
    vi.mocked(uploadToStorage).mockResolvedValue();
    vi.mocked(servCreatePhoto).mockResolvedValue({ photoId: 'p1' });
    const { result, invalidatedKeys } = renderSend();

    await act(() => result.current.mutateAsync(input));

    expect(servCreateUploadUrl).toHaveBeenCalledWith(
      {
        fileName: 'photo.jpg',
        contentType: 'image/jpeg',
        fileSizeBytes: photo.size,
        thumbnailSizeBytes: thumbnail.size,
      },
      input.signal,
    );
    expect(uploadToStorage).toHaveBeenCalledWith('https://storage.test/o', photo, input.signal);
    expect(uploadToStorage).toHaveBeenCalledWith('https://storage.test/t', thumbnail, input.signal);
    expect(servCreatePhoto).toHaveBeenCalledWith({
      dailyMissionId: 2,
      originalObjectKey: 'photos/a.jpg',
      thumbnailObjectKey: 'photos/a_thumb.jpg',
      roomIds: ['room-1'],
      caption: '컵',
    });
    expect(invalidatedKeys()).toEqual([['home'], ['rooms'], ['photos']]);
  });

  it('저장소에 올리다 실패하면 등록하지 않는다', async () => {
    givenUploadTargets();
    vi.mocked(uploadToStorage).mockRejectedValue(new ApiError(0, '', { code: 'NETWORK_ERROR' }));
    const { result, invalidatedKeys } = renderSend();

    await act(() => result.current.mutateAsync(input).catch(() => {}));

    expect(servCreatePhoto).not.toHaveBeenCalled();
    expect(invalidatedKeys()).toEqual([]);
  });

  it('다 올린 뒤 등록 직전에 onRegister를 부른다', async () => {
    givenUploadTargets();
    vi.mocked(uploadToStorage).mockResolvedValue();
    vi.mocked(servCreatePhoto).mockResolvedValue({ photoId: 'p1' });
    const onRegister = vi.fn(() => {
      expect(uploadToStorage).toHaveBeenCalledTimes(2);
      expect(servCreatePhoto).not.toHaveBeenCalled();
    });
    const { result } = renderSend();

    await act(() => result.current.mutateAsync({ ...input, onRegister }));

    expect(onRegister).toHaveBeenCalledOnce();
  });

  it('올리는 동안 취소하면 등록하지 않는다', async () => {
    givenUploadTargets();
    const controller = new AbortController();
    const onRegister = vi.fn();
    vi.mocked(uploadToStorage).mockImplementation(() => {
      controller.abort();
      return Promise.resolve();
    });
    const { result } = renderSend();

    await act(() =>
      result.current
        .mutateAsync({ ...input, signal: controller.signal, onRegister })
        .catch(() => {}),
    );

    expect(onRegister).not.toHaveBeenCalled();
    expect(servCreatePhoto).not.toHaveBeenCalled();
  });

  it('자정이 지나 실패하면 오늘 미션을 다시 읽는다', async () => {
    givenUploadTargets();
    vi.mocked(uploadToStorage).mockResolvedValue();
    vi.mocked(servCreatePhoto).mockRejectedValue(
      new ApiError(400, '', { code: 'MISSION_NOT_TODAY' }),
    );
    const { result, invalidatedKeys } = renderSend();

    await act(() => result.current.mutateAsync(input).catch(() => {}));

    expect(invalidatedKeys()).toEqual([['missions']]);
  });

  it.each([
    ['그 사이 방을 나가', 'NOT_ROOM_MEMBER'],
    ['다른 기기에서 이미 보내', 'PHOTO_ALREADY_SENT'],
  ] as const)('%s 실패하면 그룹 목록을 다시 읽는다', async (_label, code) => {
    givenUploadTargets();
    vi.mocked(uploadToStorage).mockResolvedValue();
    vi.mocked(servCreatePhoto).mockRejectedValue(new ApiError(403, '', { code }));
    const { result, invalidatedKeys } = renderSend();

    await act(() => result.current.mutateAsync(input).catch(() => {}));

    expect(invalidatedKeys()).toEqual([['rooms']]);
  });
});
