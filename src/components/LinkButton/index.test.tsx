import { render, screen } from '@testing-library/react';
import LinkButton from '.';

describe('LinkButton', () => {
  it('renders a link with the correct href and text', () => {
    render(<LinkButton href="/test" value="Click me" />);

    const link = screen.getByRole('link', { name: 'Click me' });
    expect(link).toHaveAttribute('href', '/test');
  });
});
