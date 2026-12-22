import { APP_CAMERA_EVENT, type AppCameraEvent, type CameraRequest } from '@mission/shared';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
    expect(shutter).toBeEnabled();

    await userEvent.click(flip);

    expect(shutter).toBeDisabled();
    expect(flip).toHaveFocus();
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
    sendFromApp({ type: 'ready', session: 'environment-0' });

    await userEvent.click(shutterButton());

    expect(requests.at(-1)).toEqual({ type: 'camera-capture', session: 'environment-0' });
    expect(shutterButton()).toBeDisabled();

    sendFromApp({ type: 'photo', session: 'environment-0', base64: btoa('photo') });

    const photo = onCapture.mock.calls[0][0];
    expect(photo.type).toBe('image/jpeg');
    expect(photo.size).toBe(5);
    expect(shutterButton()).toBeEnabled();
  });

  it('찍지 못하면 사진을 넘기지 않고 다시 찍을 수 있다', async () => {
    stubApp();
    const onCapture = vi.fn();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: 'environment-0' });
    await userEvent.click(shutterButton());

    sendFromApp({ type: 'capture-failed', session: 'environment-0' });

    expect(onCapture).not.toHaveBeenCalled();
    expect(shutterButton()).toBeEnabled();
  });

  it('전환하면 전면 카메라를 켜 달라고 하고, 이전 카메라의 늦은 소식은 무시한다', async () => {
    const requests = stubApp();
    render(<CameraView onCapture={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', facing: 'user' });

    sendFromApp({ type: 'ready', session: 'environment-0' });
    expect(shutterButton()).toBeDisabled();

    sendFromApp({ type: 'ready', session: 'user-0' });
    expect(shutterButton()).toBeEnabled();
  });

  it('찍는 중에 전환하면 이전 사진은 버리고, 새 카메라로 찍을 수 있다', async () => {
    stubApp();
    const onCapture = vi.fn();
    render(<CameraView onCapture={onCapture} />);
    sendFromApp({ type: 'ready', session: 'environment-0' });
    await userEvent.click(shutterButton());

    await userEvent.click(screen.getByRole('button', { name: '카메라 바꾸기' }));
    sendFromApp({ type: 'photo', session: 'environment-0', base64: btoa('photo') });
    sendFromApp({ type: 'ready', session: 'user-0' });

    expect(onCapture).not.toHaveBeenCalled();
    expect(shutterButton()).toBeEnabled();
  });

  it('권한을 거부하면 안내가 뜨고, 다시 시도하면 새로 켜 달라고 한다', async () => {
    const requests = stubApp();
    render(<CameraView onCapture={vi.fn()} />);
    sendFromApp({ type: 'denied', session: 'environment-0' });

    expect(screen.getByText('카메라 권한이 필요해요')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(requests.at(-1)).toMatchObject({ type: 'camera-open', session: 'environment-1' });
    expect(screen.queryByText('카메라 권한이 필요해요')).not.toBeInTheDocument();
  });

  it('네이티브 카메라가 없는 이전 앱에서는 웹 카메라를 켠다', () => {
    const getUserMedia = stubGetUserMedia(() => new Promise(() => {}));
    vi.stubGlobal('navigator', { ...navigator, userAgent: 'OmicaApp/ios' });
    render(<CameraView onCapture={vi.fn()} />);

    expect(getUserMedia).toHaveBeenCalledTimes(1);
  });
});
