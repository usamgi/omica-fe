import { APP_CAMERA_EVENT, type AppCameraEvent, type CameraRequest } from '@mission/shared';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useToastStore } from '@/shared/ui/toast/toast-store';

import { CameraView } from './CameraView';

function stubGetUserMedia(getUserMedia: () => Promise<MediaStream>) {
  const mock = vi.fn(getUserMedia);
  vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0', mediaDevices: { getUserMedia: mock } });

  return mock;
}

/** 네이티브 카메라가 있는 앱처럼 꾸미고, 웹이 앱에 보낸 요청을 돌려줍니다. */
function stubApp() {
  const requests: CameraRequest[] = [];
  vi.stubGlobal('navigator', { ...navigator, userAgent: 'OmicaApp/ios OmicaNativeCamera' });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  window.ReactNativeWebView = {
    postMessage: (message) => requests.push(JSON.parse(message) as CameraRequest),
  };

  return requests;
}

function sendFromApp(event: AppCameraEvent) {
  act(() => {
    window.dispatchEvent(new CustomEvent(APP_CAMERA_EVENT, { detail: event }));
  });
}

afterEach(() => {
  delete window.ReactNativeWebView;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('CameraView', () => {
  it('카메라가 준비되기 전에는 촬영 버튼이 꺼져 있다', () => {
    stubGetUserMedia(() => new Promise(() => {}));
    render(<CameraView onCapture={vi.fn()} />);

    expect(screen.getByRole('button', { name: '사진 찍기' })).toBeDisabled();
  });

  it('권한을 거부하면 안내가 뜨고, 다시 시도하면 카메라를 다시 연다', async () => {
    const getUserMedia = stubGetUserMedia(() =>
      Promise.reject(new DOMException('거부', 'NotAllowedError')),
    );
    render(<CameraView onCapture={vi.fn()} />);

    expect(await screen.findByText('카메라 권한이 필요해요')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it('그 밖의 이유로 못 켜면 다른 안내를 띄운다', async () => {
    stubGetUserMedia(() => Promise.reject(new DOMException('사용 중', 'NotReadableError')));
    render(<CameraView onCapture={vi.fn()} />);

    expect(await screen.findByText('카메라를 열 수 없어요')).toBeInTheDocument();
  });

  it('카메라가 준비되면 촬영 버튼이 켜지고, 전환하면 새 카메라가 준비될 때까지 다시 꺼진다', async () => {
    stubGetUserMedia(() => Promise.resolve({ getTracks: () => [] } as unknown as MediaStream));
    const { container } = render(<CameraView onCapture={vi.fn()} />);
    const video = container.querySelector('video');
    const shutter = screen.getByRole('button', { name: '사진 찍기' });
    const flip = screen.getByRole('button', { name: '카메라 바꾸기' });

    await waitFor(() => expect(video?.srcObject).toBeTruthy());
    fireEvent(video!, new Event('loadedmetadata'));
    await waitFor(() => expect(shutter).toBeEnabled());

    await userEvent.click(flip);

    expect(shutter).toBeDisabled();
    expect(flip).toHaveFocus();
  });

  it('영상 크기가 바뀌는 동안은 덮어 두고, 자리 잡으면 막을 서서히 걷고 촬영 버튼을 켜며, 전환하면 바로 덮는다', async () => {
    stubGetUserMedia(() => Promise.resolve({ getTracks: () => [] } as unknown as MediaStream));
    const { container } = render(<CameraView onCapture={vi.fn()} />);
    const video = container.querySelector('video');
    const shutter = screen.getByRole('button', { name: '사진 찍기' });
    const cover = video?.nextElementSibling;
    await waitFor(() => expect(video?.srcObject).toBeTruthy());
    vi.useFakeTimers();

    fireEvent(video!, new Event('loadedmetadata'));
    act(() => vi.advanceTimersByTime(300));
    fireEvent(video!, new Event('resize'));
    act(() => vi.advanceTimersByTime(300));
    expect(shutter).toBeDisabled();
    expect(cover).toHaveClass('opacity-100');

    act(() => vi.advanceTimersByTime(100));
    expect(shutter).toBeEnabled();
    expect(cover).toHaveClass('opacity-0', 'transition-opacity');

    fireEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    expect(cover).toHaveClass('opacity-100');
    expect(cover).not.toHaveClass('transition-opacity');
  });

  it('영상이 자리 잡기 전에 전환하면 이전 카메라로는 촬영 버튼이 켜지지 않는다', async () => {
    const getUserMedia = stubGetUserMedia(() =>
      Promise.resolve({ getTracks: () => [] } as unknown as MediaStream),
    );
    const { container } = render(<CameraView onCapture={vi.fn()} />);
    const video = container.querySelector('video');
    await waitFor(() => expect(video?.srcObject).toBeTruthy());
    getUserMedia.mockReturnValue(new Promise(() => {}));
    vi.useFakeTimers();

    fireEvent(video!, new Event('loadedmetadata'));
    fireEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    act(() => vi.advanceTimersByTime(1000));

    expect(screen.getByRole('button', { name: '사진 찍기' })).toBeDisabled();
  });

  it('전환 버튼을 누르면 전면 카메라로 다시 연다', async () => {
    const getUserMedia = stubGetUserMedia(() => new Promise(() => {}));
    render(<CameraView onCapture={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));

    expect(getUserMedia).toHaveBeenLastCalledWith(
      expect.objectContaining({ video: expect.objectContaining({ facingMode: 'user' }) }),
    );
  });
});

describe('앱 안의 CameraView', () => {
  const shutterButton = () => screen.getByRole('button', { name: '사진 찍기' });

  it('앱에 후면 카메라를 켜 달라고 하고, 화면을 떠나면 꺼 달라고 한다', () => {
    const requests = stubApp();
    const { unmount } = render(<CameraView onCapture={vi.fn()} />);

    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', facing: 'environment' });
    expect(shutterButton()).toBeDisabled();

    unmount();

    expect(requests.at(-1)).toEqual({ type: 'camera-close' });
  });

  it('찍으면 앱이 보낸 사진을 JPEG로 넘기고, 받을 때까지 촬영 버튼을 끈다', async () => {
    const requests = stubApp();
    const onCapture = vi.fn<(photo: Blob) => void>();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: '0' });

    await userEvent.click(shutterButton());

    expect(requests.at(-1)).toEqual({ type: 'camera-capture', session: '0' });
    expect(shutterButton()).toBeDisabled();

    sendFromApp({ type: 'photo', session: '0', base64: btoa('photo') });

    const photo = onCapture.mock.calls[0][0];
    expect(photo.type).toBe('image/jpeg');
    expect(photo.size).toBe(5);
    expect(shutterButton()).toBeEnabled();
  });

  it('찍지 못하면 토스트로 알리고 다시 찍을 수 있다', async () => {
    stubApp();
    const onCapture = vi.fn();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: '0' });
    await userEvent.click(shutterButton());

    sendFromApp({ type: 'capture-failed', session: '0' });

    expect(onCapture).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe('사진을 찍지 못했어요. 다시 찍어 주세요');
    expect(shutterButton()).toBeEnabled();
  });

  it('빠르게 두 번 전환하면 처음 카메라가 준비됐던 것과 상관없이 새로 준비될 때까지 촬영 버튼이 꺼진다', async () => {
    const requests = stubApp();
    render(<CameraView onCapture={vi.fn()} />);
    sendFromApp({ type: 'ready', session: '0' });
    const flip = screen.getByRole('button', { name: '카메라 바꾸기' });

    await userEvent.click(flip);
    await userEvent.click(flip);

    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', facing: 'environment' });
    expect(shutterButton()).toBeDisabled();

    sendFromApp({ type: 'ready', session: '2' });
    expect(shutterButton()).toBeEnabled();
  });

  it('찍어 달라고 하지 않은 사진은 받지 않는다', () => {
    stubApp();
    const onCapture = vi.fn();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: '0' });

    sendFromApp({ type: 'photo', session: '0', base64: btoa('photo') });

    expect(onCapture).not.toHaveBeenCalled();
  });

  it('전환하면 전면 카메라를 켜 달라고 하고, 이전 카메라의 늦은 소식은 무시한다', async () => {
    const requests = stubApp();
    render(<CameraView onCapture={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', facing: 'user' });

    sendFromApp({ type: 'ready', session: '0' });
    expect(shutterButton()).toBeDisabled();

    sendFromApp({ type: 'ready', session: '1' });
    expect(shutterButton()).toBeEnabled();
  });

  it('찍는 중에 전환하면 이전 사진은 버리고, 새 카메라로 찍을 수 있다', async () => {
    stubApp();
    const onCapture = vi.fn();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: '0' });
    await userEvent.click(shutterButton());

    await userEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    sendFromApp({ type: 'photo', session: '0', base64: btoa('photo') });
    sendFromApp({ type: 'ready', session: '1' });

    expect(onCapture).not.toHaveBeenCalled();
    expect(shutterButton()).toBeEnabled();
  });

  it('권한을 거부하면 안내가 뜨고, 다시 시도하면 새로 켜 달라고 한다', async () => {
    const requests = stubApp();
    render(<CameraView onCapture={vi.fn()} />);
    sendFromApp({ type: 'denied', session: '0' });

    expect(screen.getByText('카메라 권한이 필요해요')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', session: '1' });
    expect(screen.queryByText('카메라 권한이 필요해요')).not.toBeInTheDocument();
  });

  it('촬영하는 동안만 페이지 확대를 막는다', () => {
    stubApp();
    const viewport = document.createElement('meta');
    viewport.name = 'viewport';
    viewport.content = 'width=device-width';
    document.head.append(viewport);

    const { unmount } = render(<CameraView onCapture={vi.fn()} />);
    expect(viewport.content).toBe('width=device-width, maximum-scale=1');

    unmount();
    expect(viewport.content).toBe('width=device-width');
    viewport.remove();
  });

  it('네이티브 카메라가 없는 이전 앱에서는 웹 카메라를 켠다', () => {
    const getUserMedia = stubGetUserMedia(() => new Promise(() => {}));
    vi.stubGlobal('navigator', { ...navigator, userAgent: 'OmicaApp/ios' });
    render(<CameraView onCapture={vi.fn()} />);

    expect(getUserMedia).toHaveBeenCalledTimes(1);
  });
});
