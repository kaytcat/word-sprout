import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import NavBar from './index';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

describe('NavBar', () => {
  it('renders navigation with Stories link', () => {
    (usePathname as jest.Mock).mockReturnValue('/');

    render(<NavBar />);

    const link = screen.getByRole('link', { name: /stories/i });
    expect(link).toBeInTheDocument();
  });

  it('sets aria-current when on /stories page', () => {
    (usePathname as jest.Mock).mockReturnValue('/stories');

    render(<NavBar />);

    const link = screen.getByRole('link', { name: /stories/i });
    expect(link).toHaveAttribute('aria-current', 'page');
  });
});
