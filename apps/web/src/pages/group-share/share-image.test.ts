import { APP_SHARE_EVENT, type AppShareEvent } from '@mission/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { drawFrame } from './draw-frame';
import { AppUpdateRequiredError, shareCardImage } from './share-image';

vi.mock('./draw-frame', () => ({ drawFrame: vi.fn() }));

const OLD_APP = 'Mozilla/5.0 OmicaApp/android OmicaNativeCamera';
const APP = `${OLD_APP} OmicaNativeShare`;

const postMessage = vi.fn();

function openIn(userAgent: string) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  if (userAgent.includes('OmicaApp')) window.ReactNativeWebView = { postMessage };
}

function setBrowserShare(share: () => Promise<void>) {
  Object.assign(navigator, { canShare: () => true, share });
}

function answerFromApp(event: AppShareEvent) {
  window.dispatchEvent(new CustomEvent(APP_SHARE_EVENT, { detail: event }));
}

beforeEach(() => {
  vi.mocked(drawFrame).mockResolvedValue({
    toBlob: (callback: BlobCallback) => callback(new Blob(['png'], { type: 'image/png' })),
    toDataURL: () => `data:image/png;base64,${btoa('png')}`,
  } as HTMLCanvasElement);
});

afterEach(() => {
  vi.restoreAllMocks();
  postMessage.mockReset();
  delete window.ReactNativeWebView;
  Reflect.deleteProperty(navigator, 'canShare');
  Reflect.deleteProperty(navigator, 'share');
});

describe('shareCardImage', () => {
  it('앱에서는 이미지를 앱에 넘기고 공유창이 닫히면 끝난다', async () => {
    openIn(APP);
    const sharing = shareCardImage(document.createElement('div'), 'a.png');
    await vi.waitFor(() => expect(postMessage).toHaveBeenCalledOnce());

    expect(JSON.parse(postMessage.mock.calls[0][0])).toEqual({
      type: 'share-image',
      base64: btoa('png'),
    });
    answerFromApp({ type: 'closed' });
    await expect(sharing).resolves.toBeUndefined();
  });

  it('앱이 공유창을 열지 못하면 실패한다', async () => {
    openIn(APP);
    const sharing = shareCardImage(document.createElement('div'), 'a.png');
    await vi.waitFor(() => expect(postMessage).toHaveBeenCalledOnce());

    answerFromApp({ type: 'failed' });
    await expect(sharing).rejects.toThrow('앱이 공유창을 열지 못했어요');
  });

  it('공유 기능이 없는 이전 앱이면 업데이트가 필요하다고 알린다', async () => {
    openIn(OLD_APP);

    await expect(shareCardImage(document.createElement('div'), 'a.png')).rejects.toBeInstanceOf(
      AppUpdateRequiredError,
    );
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('이전 앱이라도 웹 공유창을 쓸 수 있으면 웹 공유창을 연다', async () => {
    openIn(OLD_APP);
    const share = vi.fn().mockResolvedValue(undefined);
    setBrowserShare(share);

    await shareCardImage(document.createElement('div'), 'a.png');

    expect(share).toHaveBeenCalledOnce();
  });

  it('브라우저에서는 웹 공유창에 파일 이름을 붙여 연다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    setBrowserShare(share);

    await shareCardImage(document.createElement('div'), 'a.png');

    expect(share.mock.calls[0][0].files[0].name).toBe('a.png');
  });
});
