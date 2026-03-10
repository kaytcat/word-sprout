import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ControlButton from './index';

describe('ControlButton', () => {
  describe('when rendered as a button', () => {
    it('renders a button element with the provided value', () => {
      render(<ControlButton value="Click me" />);

      const button = screen.getByRole('button', { name: /click me/i });
      expect(button).toBeInTheDocument();
    });

    it('calls onClick handler when clicked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(<ControlButton value="Click me" onClick={handleClick} />);

      const button = screen.getByRole('button');
      await user.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('applies aria-label when provided', () => {
      render(<ControlButton value="Icon" ariaLabel="Close dialog" />);

      const button = screen.getByRole('button', { name: /close dialog/i });
      expect(button).toHaveAttribute('aria-label', 'Close dialog');
    });

    it('renders value correctly', () => {
      render(<ControlButton value={<span>Custom</span>} />);

      expect(screen.getByText('Custom')).toBeInTheDocument();
    });
  });

  describe('when rendered as a link', () => {
    it('renders a link element when href is provided', () => {
      render(<ControlButton value="Go to page" href="/about" />);

      const link = screen.getByRole('link', { name: /go to page/i });
      expect(link).toHaveAttribute('href', '/about');
    });

    it('calls onClick handler when link is clicked', async () => {
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(
        <ControlButton value="Navigate" href="/home" onClick={handleClick} />,
      );

      const link = screen.getByRole('link');
      await user.click(link);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});
