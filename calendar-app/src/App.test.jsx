import { render, screen, waitFor } from '@testing-library/react';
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

test('renders the calendar app title', async () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: /family calendar/i })
  ).toBeInTheDocument();
  // Let EventCalendar's initial events load settle so its state update is
  // wrapped in act() (keeps the test output free of act warnings).
  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
});
