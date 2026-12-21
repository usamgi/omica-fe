import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Dialog } from './Dialog';

const baseProps = {
  title: '로그아웃할까요?',
  description: '사진과 기록은 그대로 남아요\n다시 로그인하면 이어서 찍을 수 있어요',
  confirmLabel: '로그아웃',
};

describe('Dialog', () => {
  it('확인을 누르면 onConfirm이, 취소를 누르면 onClose가 불린다', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <Dialog {...baseProps} isOpen onClose={onClose} onConfirm={onConfirm} cancelLabel="취소" />,
    );

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('cancelLabel이 없으면 확인 버튼 하나만 보인다', () => {
    render(<Dialog {...baseProps} isOpen onClose={vi.fn()} onConfirm={vi.fn()} />);

    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('열려 있을 때 Esc를 누르면 onClose가 불린다', async () => {
    const onClose = vi.fn();
    render(<Dialog {...baseProps} isOpen onClose={onClose} onConfirm={vi.fn()} />);

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('닫혀 있으면 팝업도 버튼도 화면 낭독기에 드러나지 않고 Esc에도 반응하지 않는다', async () => {
    const onClose = vi.fn();
    render(
      <Dialog
        {...baseProps}
        isOpen={false}
        onClose={onClose}
        onConfirm={vi.fn()}
        cancelLabel="취소"
      />,
    );

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('제목과 설명으로 팝업의 이름과 설명을 알린다', () => {
    render(<Dialog {...baseProps} isOpen onClose={vi.fn()} onConfirm={vi.fn()} />);

    const dialog = screen.getByRole('alertdialog', { name: '로그아웃할까요?' });
    expect(dialog).toHaveAccessibleDescription(
      /사진과 기록은 그대로 남아요\s+다시 로그인하면 이어서 찍을 수 있어요/,
    );
  });

  it('열리면 포커스가 취소 버튼으로 가고, 닫히면 팝업을 연 버튼으로 돌아온다', async () => {
    function LogoutButton() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            로그아웃 열기
          </button>
          <Dialog
            {...baseProps}
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onConfirm={vi.fn()}
            cancelLabel="취소"
          />
        </>
      );
    }
    render(<LogoutButton />);
    const opener = screen.getByRole('button', { name: '로그아웃 열기' });

    await userEvent.click(opener);
    expect(screen.getByRole('button', { name: '취소' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(opener).toHaveFocus();
  });

  it('열려 있는 동안 Tab과 Shift+Tab은 팝업 안의 버튼 사이에서만 돈다', async () => {
    render(
      <>
        <button type="button">뒤 화면 버튼</button>
        <Dialog {...baseProps} isOpen onClose={vi.fn()} onConfirm={vi.fn()} cancelLabel="취소" />
      </>,
    );
    const cancel = screen.getByRole('button', { name: '취소' });
    const confirm = screen.getByRole('button', { name: '로그아웃' });
    expect(cancel).toHaveFocus();

    await userEvent.tab();
    expect(confirm).toHaveFocus();
    await userEvent.tab();
    expect(cancel).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(confirm).toHaveFocus();
    expect(screen.getByRole('button', { name: '뒤 화면 버튼' })).not.toHaveFocus();
  });
});
