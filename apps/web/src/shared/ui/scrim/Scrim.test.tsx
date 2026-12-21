import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Scrim } from './Scrim';

describe('Scrim', () => {
  it('열려 있을 때 막을 누르면 onClick이 불린다', async () => {
    const onClick = vi.fn();
    const { container } = render(<Scrim isOpen onClick={onClick} />);
    const scrim = container.firstElementChild;
    if (!scrim) throw new Error('Scrim이 그려지지 않았다');

    await userEvent.click(scrim);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('화면 낭독기에는 드러나지 않는다', () => {
    const { container } = render(<Scrim isOpen />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });
});
