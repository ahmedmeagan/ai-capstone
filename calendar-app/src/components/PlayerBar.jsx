import PixelSprite from './PixelSprite.jsx'
import { FAMILY } from '../sprites/family.js'

// Arcade-style "player select" header showing the whole family as 8-bit sprites.
function PlayerBar() {
  return (
    <div className="player-bar">
      {FAMILY.map(({ id, role, sprite }) => (
        <div key={id} className="player-bar__slot">
          <span className="player-bar__score">{role}</span>
          <PixelSprite sprite={sprite} pixel={2} />
          <span className="player-bar__name">{sprite.label}</span>
        </div>
      ))}
    </div>
  )
}

export default PlayerBar
