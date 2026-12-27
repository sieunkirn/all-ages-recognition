import './StartWelcome.css'
import { type PointerEvent, useEffect, useState } from 'react'

type StartWelcomeProps = {
  onStart: () => void
  visible?: boolean
}

export default function StartWelcome({ onStart, visible = true }: StartWelcomeProps) {
  const [launching, setLaunching] = useState(false)
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!launching) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = reducedMotion ? 650 : 1800
    const startedAt = performance.now()
    let animationFrame = 0
    let leaveTimer = 0
    let finishTimer = 0

    const updateProgress = (now: number) => {
      const nextProgress = Math.min(100, Math.floor(((now - startedAt) / duration) * 100))
      setProgress(nextProgress)

      if (nextProgress < 100) {
        animationFrame = window.requestAnimationFrame(updateProgress)
        return
      }

      leaveTimer = window.setTimeout(() => setLeaving(true), reducedMotion ? 0 : 180)
      finishTimer = window.setTimeout(onStart, reducedMotion ? 60 : 1000)
    }

    animationFrame = window.requestAnimationFrame(updateProgress)
    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.clearTimeout(leaveTimer)
      window.clearTimeout(finishTimer)
    }
  }, [launching, onStart])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 18
    event.currentTarget.style.setProperty('--pointer-x', `${x.toFixed(1)}px`)
    event.currentTarget.style.setProperty('--pointer-y', `${y.toFixed(1)}px`)
  }

  const handleStart = () => {
    if (launching) return
    setLaunching(true)
  }

  return (
    <main
      className="welcome-screen"
      data-visible={visible}
      data-launching={launching || undefined}
      data-leaving={leaving || undefined}
      aria-label="All-Ages Recognition 시작 화면"
      onClick={handleStart}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--pointer-x', '0px')
        event.currentTarget.style.setProperty('--pointer-y', '0px')
      }}
    >
      <div className="welcome-screen__artboard">
        <img
          className="welcome-screen__background"
          src="/images/figma-holographic-background-clean.png"
          alt=""
          draggable={false}
        />
        <img
          className="welcome-screen__wordmark"
          src="/images/figma-start-wordmark.png"
          alt="생장인식, All-Ages Recognition"
          draggable={false}
        />
        {launching && (
          <div
            className="welcome-screen__gauge"
            role="progressbar"
            aria-label="인식 화면 로딩"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span
              className="welcome-screen__gauge-fill"
              style={{ clipPath: `inset(0 ${100 - progress}% 0 0 round 999px)` }}
            />
            <i
              className="welcome-screen__gauge-marker"
              style={{ left: `${progress}%`, opacity: progress > 0 ? 1 : 0 }}
              aria-hidden="true"
            />
          </div>
        )}
        {launching ? (
          <div className="welcome-screen__loading" role="status" aria-live="polite">
            <div className="welcome-screen__loading-label">
              <strong>{progress}%</strong>
              <span>LOADING</span>
              <i className="welcome-screen__loading-dots" aria-hidden="true" />
            </div>
          </div>
        ) : (
          <button className="welcome-screen__start" type="button">
            <span>시작하기</span>
            <i className="welcome-screen__start-indicator" aria-hidden="true" />
          </button>
        )}
      </div>
    </main>
  )
}
