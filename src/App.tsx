import { useCallback, useEffect, useState } from 'react'
import PuzzleIntro from './PuzzleIntro'
import StartWelcome from './StartWelcome'
import RecognitionFlow from './RecognitionFlow'

function App() {
  const [showWelcome, setShowWelcome] = useState(true)
  const [introPhase, setIntroPhase] = useState<'intro' | 'docking' | 'handoff' | 'welcome'>('intro')

  const enterRecognition = useCallback(() => setShowWelcome(false), [])

  useEffect(() => {
    if (introPhase !== 'handoff') return
    const id = window.setTimeout(() => setIntroPhase('welcome'), 660)
    return () => window.clearTimeout(id)
  }, [introPhase])

  if (!showWelcome) return <RecognitionFlow onRestart={() => { setIntroPhase('intro'); setShowWelcome(true) }} />

  return <>
    <StartWelcome visible={introPhase !== 'intro'} onStart={enterRecognition} />
    {introPhase !== 'welcome' && (
      <PuzzleIntro
        docking={introPhase === 'docking' || introPhase === 'handoff'}
        handingOff={introPhase === 'handoff'}
        onActivate={() => setIntroPhase('docking')}
        onComplete={() => setIntroPhase('handoff')}
      />
    )}
  </>
}

export default App
