import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('사진이 있으면 사진을 그린다', () => {
    const { container } = render(<Avatar name="유녕" src="me.jpg" className="size-8" />);

    expect(container.querySelector('img')).toHaveAttribute('src', 'me.jpg');
  });

  it('사진이 비었거나 없으면 이름의 첫 글자를 그린다', () => {
    const empty = render(<Avatar name="유녕" src="" className="size-8" />);
    const missing = render(<Avatar name="😆웃음" src={null} className="size-8" />);

    expect(empty.container.querySelector('img')).toBeNull();
    expect(empty.container).toHaveTextContent('유');
    expect(missing.container).toHaveTextContent(/^😆$/u);
  });
});
