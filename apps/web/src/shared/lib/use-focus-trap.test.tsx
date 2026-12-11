import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';

import { useFocusTrap } from './use-focus-trap';

function TrapExample({ hasFocusable = true }: { hasFocusable?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  useFocusTrap(isOpen, popupRef);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        열기
      </button>
      <button type="button">뒤 버튼</button>
      {isOpen ? (
        <div ref={popupRef}>
          {hasFocusable ? (
            <>
              <button type="button" onClick={() => setIsOpen(false)}>
                닫기
              </button>
              <a href="/qr.png">저장</a>
            </>
          ) : (
            <p>글자뿐</p>
          )}
        </div>
      ) : null}
    </>
  );
}

describe('useFocusTrap', () => {
  it('열리면 팝업의 첫 요소로 포커스를 옮긴다', async () => {
    render(<TrapExample />);

    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();
  });

  it('마지막 요소에서 Tab을 누르면 뒤 화면이 아니라 첫 요소로 돌아간다', async () => {
    render(<TrapExample />);
    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    await userEvent.tab();
    expect(screen.getByRole('link', { name: '저장' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();
  });

  it('첫 요소에서 Shift+Tab을 누르면 마지막 요소로 간다', async () => {
    render(<TrapExample />);
    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    await userEvent.tab({ shift: true });

    expect(screen.getByRole('link', { name: '저장' })).toHaveFocus();
  });

  it('닫히면 팝업을 연 버튼으로 포커스를 돌려준다', async () => {
    render(<TrapExample />);
    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    await userEvent.click(screen.getByRole('button', { name: '닫기' }));

    expect(screen.getByRole('button', { name: '열기' })).toHaveFocus();
  });

  it('팝업에 누를 요소가 없으면 Tab을 막지 않는다', async () => {
    render(<TrapExample hasFocusable={false} />);
    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    await userEvent.tab();

    expect(screen.getByRole('button', { name: '뒤 버튼' })).toHaveFocus();
  });
});
