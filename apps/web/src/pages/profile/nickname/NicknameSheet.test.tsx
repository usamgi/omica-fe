import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Toast } from '@/shared/ui/toast';

import { NicknameSheet } from './NicknameSheet';

describe('NicknameSheet', () => {
  it('열리면 지금 닉네임이 든 입력칸에 포커스가 가고, 처음에는 완료가 꺼져 있다', () => {
    render(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    const input = screen.getByRole('textbox', { name: '닉네임' });
    expect(input).toHaveValue('유진');
    expect(input).toHaveFocus();
    expect(screen.getByText('2/8')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('바꾼 닉네임으로 완료를 누르면 그 닉네임으로 onSubmit이 불린다', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<NicknameSheet isOpen nickname="유진" onClose={vi.fn()} onSubmit={onSubmit} />);

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '님');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(onSubmit).toHaveBeenCalledWith('유진님');
  });

  it('8자를 넘게 입력해도 8자에서 멈추고 완료는 켜져 있다', async () => {
    render(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    const input = screen.getByRole('textbox', { name: '닉네임' });

    await userEvent.clear(input);
    await userEvent.type(input, 'abcdefghij');

    expect(input).toHaveValue('abcdefgh');
    expect(screen.getByText('8/8')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '완료' })).toBeEnabled();
  });

  it('지우기를 누르면 입력칸이 비고 완료가 꺼진다', async () => {
    render(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '입력 지우기' }));

    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('');
    expect(screen.getByText('0/8')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '입력 지우기' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('빈칸만 입력하면 완료가 꺼져 있다', async () => {
    render(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    const input = screen.getByRole('textbox', { name: '닉네임' });

    await userEvent.clear(input);
    await userEvent.type(input, '   ');

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('완료 없이 닫으면 입력한 글자를 버리고 다시 열 때 지금 닉네임이 든다', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={onClose}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '님');

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(
      <NicknameSheet
        isOpen={false}
        nickname="유진"
        onClose={onClose}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );
    rerender(
      <NicknameSheet
        isOpen
        nickname="유진"
        onClose={onClose}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('유진');
  });

  it('저장에 실패하면 실패 토스트를 띄우고 시트와 입력한 글자를 그대로 둔다', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('서버 오류'));
    const onClose = vi.fn();
    render(
      <>
        <NicknameSheet isOpen nickname="유진" onClose={onClose} onSubmit={onSubmit} />
        <Toast />
      </>,
    );

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '님');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '저장하지 못했어요. 다시 시도해 주세요',
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('유진님');

    await userEvent.click(screen.getByRole('button', { name: '완료' }));
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });
});
