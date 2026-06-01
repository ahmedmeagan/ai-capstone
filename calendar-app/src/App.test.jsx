import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  // App mounts EventCalendar, which fetches on render.
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, status: 200, json: async () => [] })
  );
});

afterEach(() => {
  delete global.fetch;
});

test('renders the calendar app title', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: /family calendar/i })
  ).toBeInTheDocument();
});
