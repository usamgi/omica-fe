import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CameraView } from './CameraView';

function stubGetUserMedia(getUserMedia: () => Promise<MediaStream>) {
  const mock = vi.fn(getUserMedia);
  vi.stubGlobal('navigator', { ...navigator, mediaDevices: { getUserMedia: mock } });

  return mock;
}

afterEach(() => {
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
