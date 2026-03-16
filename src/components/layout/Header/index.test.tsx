import { render, screen } from '@testing-library/react';

jest.mock('../NavBar', () => {
  return function MockNavBar() {
    return <nav role="navigation">NavBar</nav>;
  };
});

jest.mock('../Logo', () => {
  return function MockLogo() {
    return <div data-testid="logo">Logo</div>;
  };
});

import Header from '.';

describe('Header', () => {
  it('renders the header with Logo and NavBar', () => {
    render(<Header />);

    const logo = screen.getByTestId('logo');
    const navBar = screen.getByRole('navigation');

    expect(logo).toBeInTheDocument();
    expect(navBar).toBeInTheDocument();
  });
});
