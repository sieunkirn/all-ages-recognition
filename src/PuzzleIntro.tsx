import { type TransitionEvent } from 'react'
import { publicImage } from './publicImage'
import './PuzzleIntro.css'

type PuzzleIntroProps = {
  docking: boolean
  handingOff: boolean
  onActivate: () => void
  onComplete: () => void
}

export default function PuzzleIntro({ docking, handingOff, onActivate, onComplete }: PuzzleIntroProps) {
  const handleRotationEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName === 'transform') onComplete()
  }

  return (
    <main className={`puzzle-intro${docking ? ' is-docking' : ''}${handingOff ? ' is-handing-off' : ''}`}>
      <div className="puzzle-intro__artboard">
        <img
          className="puzzle-intro__background"
          src={publicImage('neon-grid-puzzle-background.png')}
          alt=""
          draggable={false}
        />
        <div className="puzzle-intro__slot">
          <div className="puzzle-intro__idle-motion">
            <div className="puzzle-intro__turn" onTransitionEnd={handleRotationEnd}>
              <div className="puzzle-intro__crop-rotator">
                <div className="puzzle-intro__crop">
                  <img
                    src={publicImage('figma-start-wordmark.png')}
                    alt=""
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <button
          className="puzzle-intro__activate"
          type="button"
          aria-label="터치하여 퍼즐을 맞추고 시작하기"
          disabled={docking}
          onClick={onActivate}
        />
      </div>
    </main>
  )
}
