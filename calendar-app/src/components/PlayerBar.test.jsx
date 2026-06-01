import { render, screen } from '@testing-library/react'
import PlayerBar from './PlayerBar.jsx'

test('shows the whole family as labelled sprites with arcade scores', () => {
  render(<PlayerBar />)
  for (const name of ['Khalid', 'Azmi', 'Shafil', 'Meagan']) {
    expect(screen.getByRole('img', { name })).toBeInTheDocument()
  }
  for (const score of ['1UP', '2UP', '3UP', '4UP']) {
    expect(screen.getByText(score)).toBeInTheDocument()
  }
})
