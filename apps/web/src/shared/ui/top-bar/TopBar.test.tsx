import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ShareIcon } from '@/shared/icons';

import { TopBar } from './TopBar';

describe('TopBar', () => {
  it('뒤로 가기 버튼을 누르면 onBack이 불린다', async () => {
    const onBack = vi.fn();
    render(<TopBar onBack={onBack} title="그룹" />);

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('action을 넘기면 그 이름의 버튼이 생기고 누르면 onClick이 불린다', async () => {
    const onShare = vi.fn();
    render(
      <TopBar
        onBack={vi.fn()}
        title="그룹"
        action={{ icon: <ShareIcon />, label: '공유', onClick: onShare }}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '공유' }));

    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it('action이 없으면 뒤로 가기 말고 다른 버튼이 없다', () => {
    render(<TopBar onBack={vi.fn()} title="그룹" />);

    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('onTitleClick이 없으면 제목은 누를 수 없는 제목이다', () => {
    render(<TopBar onBack={vi.fn()} title="그룹" />);

    expect(screen.getByRole('heading', { name: '그룹' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '그룹' })).not.toBeInTheDocument();
  });

  it('제목을 누를 수 있으면 누를 때 onTitleClick이 불리고 열림 상태를 알린다', async () => {
    const onTitleClick = vi.fn();
    const { rerender } = render(
      <TopBar
        onBack={vi.fn()}
        title="대학 동기방"
        onTitleClick={onTitleClick}
        isTitleExpanded={false}
      />,
    );
    const titleButton = screen.getByRole('button', { name: '대학 동기방' });

    await userEvent.click(titleButton);
    expect(onTitleClick).toHaveBeenCalledTimes(1);
    expect(titleButton).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <TopBar onBack={vi.fn()} title="대학 동기방" onTitleClick={onTitleClick} isTitleExpanded />,
    );
    expect(titleButton).toHaveAttribute('aria-expanded', 'true');
  });
});
