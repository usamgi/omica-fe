import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { BottomSheet } from './BottomSheet';
import { BottomSheetAction } from './BottomSheetAction';

describe('BottomSheet', () => {
  it('열려 있으면 제목을 이름으로 가진 대화상자로 드러나고 안의 버튼을 누를 수 있다', async () => {
    const onPick = vi.fn();
    render(
      <BottomSheet isOpen onClose={vi.fn()} title="프로필 사진을 바꿔요">
        <BottomSheetAction onClick={onPick}>앨범에서 선택</BottomSheetAction>
      </BottomSheet>,
    );

    const sheet = screen.getByRole('dialog', { name: '프로필 사진을 바꿔요' });
    await userEvent.click(screen.getByRole('button', { name: '앨범에서 선택' }));

    expect(sheet).toBeInTheDocument();
    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it('닫혀 있으면 대화상자도 안의 버튼도 드러나지 않는다', () => {
    render(
      <BottomSheet isOpen={false} onClose={vi.fn()} title="프로필 사진을 바꿔요">
        <BottomSheetAction onClick={vi.fn()}>앨범에서 선택</BottomSheetAction>
      </BottomSheet>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '앨범에서 선택' })).not.toBeInTheDocument();
  });

  it('열려 있을 때 Esc를 누르면 onClose가 불린다', async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet isOpen onClose={onClose} title="프로필 사진을 바꿔요">
        <BottomSheetAction onClick={vi.fn()}>앨범에서 선택</BottomSheetAction>
      </BottomSheet>,
    );

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('닫혀 있을 때는 Esc를 눌러도 onClose가 불리지 않는다', async () => {
    const onClose = vi.fn();
    render(
      <BottomSheet isOpen={false} onClose={onClose} title="프로필 사진을 바꿔요">
        <BottomSheetAction onClick={vi.fn()}>앨범에서 선택</BottomSheetAction>
      </BottomSheet>,
    );

    await userEvent.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });
});
