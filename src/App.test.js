import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the score tracker', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /wippen score tracker/i })).toBeInTheDocument();
});
