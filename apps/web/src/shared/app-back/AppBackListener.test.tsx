import { APP_BACK_EVENT } from '@mission/shared';
import { act, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Dialog } from '@/shared/ui/dialog';
import { TopBar } from '@/shared/ui/top-bar';

import { AppBackListener } from './AppBackListener';

const postMessage = vi.fn();

function CurrentPath() {
  return <p data-testid="path">{useLocation().pathname}</p>;
}

function renderAt(paths: string[], children?: React.ReactNode) {
  render(
    <MemoryRouter initialEntries={paths}>
      <AppBackListener />
      <CurrentPath />
      {children}
    </MemoryRouter>,
  );
}

const pressBack = () => act(() => void window.dispatchEvent(new CustomEvent(APP_BACK_EVENT)));
const currentPath = () => screen.getByTestId('path').textContent;
const hasExited = () =>
  postMessage.mock.calls.some(([message]) => message === JSON.stringify({ type: 'exit-app' }));

describe('AppBackListener', () => {
  beforeEach(() => {
    postMessage.mockClear();
    window.ReactNativeWebView = { postMessage };
  });

  afterEach(() => {
    delete window.ReactNativeWebView;
  });

  it('뜨면 뒤로 가기를 받을 준비가 됐다고 앱에 알린다', () => {
    renderAt(['/home']);

    expect(postMessage).toHaveBeenCalledWith(JSON.stringify({ type: 'back-ready' }));
  });

  it.each(['/home', '/login'])('%s에서는 방문 기록이 있어도 앱을 끝낸다', (path) => {
    renderAt(['/groups', path]);
    pressBack();

    expect(hasExited()).toBe(true);
    expect(currentPath()).toBe(path);
  });

  it('그룹 탭에서는 이전 화면과 상관없이 홈으로 간다', () => {
    renderAt(['/groups/12', '/groups']);
    pressBack();

    expect(currentPath()).toBe('/home');
    expect(hasExited()).toBe(false);
  });

  it('돌아갈 화면이 없는 첫 화면이면 홈으로 간다', () => {
    renderAt(['/groups/join/confirm']);
    pressBack();

    expect(currentPath()).toBe('/home');
  });

  it('상단 바가 있으면 그 뒤로 가기 버튼과 똑같이 동작한다', () => {
    const onBack = vi.fn();
    renderAt(['/camera'], <TopBar onBack={onBack} />);
    pressBack();

    expect(onBack).toHaveBeenCalledOnce();
    expect(currentPath()).toBe('/camera');
  });

  it('팝업이 열려 있으면 팝업만 닫고, 한 번 더 누르면 화면이 돌아간다', () => {
    const onBack = vi.fn();
    function Screen() {
      const [isOpen, setIsOpen] = useState(true);
      return (
        <>
          <Dialog
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            title="나갈까요?"
            description=""
            confirmLabel="나가기"
            onConfirm={vi.fn()}
          />
          <p>{isOpen ? '열림' : '닫힘'}</p>
        </>
      );
    }
    renderAt(
      ['/settings'],
      <>
        <TopBar onBack={onBack} />
        <Screen />
      </>,
    );

    pressBack();
    expect(screen.getByText('닫힘')).toBeInTheDocument();
    expect(onBack).not.toHaveBeenCalled();

    pressBack();
    expect(onBack).toHaveBeenCalledOnce();
  });
});
