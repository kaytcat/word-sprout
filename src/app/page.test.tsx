import { render, screen } from '@testing-library/react';
import useSvgatorAnimation from './hooks/useSvgatorAnimation';
import Home from './page';

jest.mock('./hooks/useSvgatorAnimation');
jest.mock('@/components/AnimationSvg', () => {
  return function MockAnimationSvg() {
    return <div data-testid="animation-svg">Animation SVG</div>;
  };
});

describe('Home page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the main heading', () => {
    render(<Home />);

    const heading = screen.getByRole('heading', {
      name: /helping your child read, word for word/i,
    });
    expect(heading).toBeInTheDocument();
  });

  it('renders the description text', () => {
    render(<Home />);

    const description = screen.getByText(
      /interactive stories designed to help children grow into confident readers/i,
    );
    expect(description).toBeInTheDocument();
  });

  it('renders the AnimationSvg component', () => {
    render(<Home />);

    const animationSvg = screen.getByTestId('animation-svg');
    expect(animationSvg).toBeInTheDocument();
  });

  it('initializes Svgator animation on load', () => {
    render(<Home />);

    expect(useSvgatorAnimation).toHaveBeenCalledWith({
      animateOn: 'load',
      id: 'word-sprout-hero',
    });
  });

  it('renders LinkButton with correct href and text', () => {
    render(<Home />);

    const linkButton = screen.getByRole('link', { name: /browse stories/i });
    expect(linkButton).toHaveAttribute('href', '/stories');
  });
});
