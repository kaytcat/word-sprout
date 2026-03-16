import { render, screen } from '@testing-library/react';

import Logo from './index';

jest.mock('@/app/hooks/useSvgatorAnimation');

describe('Logo', () => {
  it('renders the logo as a link', () => {
    render(<Logo />);
    const logo = screen.getByRole('link');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('href', '/');
  });

  it('renders the logo text', () => {
    render(<Logo />);
    const logoText = screen.getByText('Word Sprout');
    expect(logoText).toBeInTheDocument();
  });
});
