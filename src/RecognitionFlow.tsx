import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ImagePlus, RotateCcw, Upload } from 'lucide-react'
import './RecognitionFlow.css'

type Screen = 'recognition' | 'complete' | 'results'

export default function RecognitionFlow() {
  const [screen, setScreen] = useState<Screen>('recognition')
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const scanTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  useEffect(() => () => {
    if (scanTimer.current !== null) window.clearTimeout(scanTimer.current)
  }, [])

  const openPicker = () => inputRef.current?.click()

  const choosePhoto = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
    setScanning(true)
    setScreen('recognition')
    if (scanTimer.current !== null) window.clearTimeout(scanTimer.current)
    scanTimer.current = window.setTimeout(() => {
      setScanning(false)
      setScreen('complete')
      scanTimer.current = null
    }, 1050)
  }

  return (
    <main className="recognition-flow" aria-label="All-Ages Recognition">
      {screen === 'recognition' && (
        <section className="recognition-scene recognition-scene--screen" aria-label="인식 화면">
          <div className="recognition-artboard">
            <img className="recognition-bg" src="/images/recognition-screen-background.webp" alt="" draggable={false} />

            <div className="recognition-frame" aria-hidden="true">
              <img src="/images/recognition-skull-primary.webp" alt="" draggable={false} />
            </div>

            <button
              className={`recognition-photo${photo ? ' has-photo' : ''}${scanning ? ' is-scanning' : ''}`}
              type="button"
              aria-label="해골 사진을 눌러 이미지 업로드"
              onClick={openPicker}
              disabled={scanning}
            >
              {preview ? (
                <span className="recognition-photo__reveal" key={preview}>
                  <img className="recognition-photo__uploaded" src={preview} alt={`${photo?.name ?? '업로드한 사진'} 미리보기`} draggable={false} />
                </span>
              ) : (
                <span className="recognition-photo__reveal" key="default-skull">
                  <img className="recognition-photo__skull" src="/images/recognition-skull-secondary.webp" alt="사진 업로드 영역" draggable={false} />
                </span>
              )}
              <span className="recognition-photo__focus" aria-hidden="true" />
              {scanning && <span className="recognition-photo__scanline" aria-hidden="true" />}
              <span className="recognition-photo__hint"><Upload size={14} /> 사진 선택</span>
            </button>
            <input
              ref={inputRef}
              className="recognition-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              aria-label="인식할 사진 선택"
              onChange={(event) => {
                choosePhoto(event.currentTarget.files?.[0])
                event.currentTarget.value = ''
              }}
            />

            <div className="recognition-subject" aria-hidden="true">
              <img src="/images/recognition-subject-tag.webp" alt="" draggable={false} />
              <div className="recognition-subject__status">
                <span className="recognition-status-dot" />
                <b>{scanning ? 'IMAGE SCANNING' : photo ? 'IMAGE LOADED' : 'READY FOR INPUT'}</b>
                <small>{scanning ? 'PLEASE WAIT' : photo ? 'LOCAL PREVIEW' : 'SELECT THE SKULL IMAGE'}</small>
              </div>
            </div>

            <div className="recognition-panel" aria-hidden="true">
              <img src="/images/recognition-panel-grid.webp" alt="" draggable={false} />
              <div className="recognition-panel__copy">
                <span className="recognition-panel__eyebrow">{scanning ? 'SCANNING SUBJECT' : 'IDENTITY INPUT'}</span>
                <strong>{scanning ? '이미지 확인 중' : photo ? '사진이 등록되었습니다' : '해골 이미지를 눌러\n사진을 등록하세요'}</strong>
                <span>{scanning ? 'LOCAL IMAGE PROCESSING' : 'PHOTO UPLOAD · LOCAL SESSION'}</span>
                <div className="recognition-panel__rule"><i className={scanning ? 'is-active' : ''} /></div>
              </div>
            </div>
            <div className="recognition-screen-code" aria-hidden="true">PB / MEO 520 <i /> {scanning ? 'SCANNING' : 'SYSTEM READY'}</div>
          </div>
        </section>
      )}

      {screen === 'complete' && (
        <section className="recognition-scene recognition-scene--complete" aria-label="인식 완료 안내">
          <div className="recognition-artboard">
            <img className="recognition-bg" src="/images/recognition-screen-background.webp" alt="" draggable={false} />
            <div className="complete-window" aria-hidden="true">
              <img src="/images/recognition-complete-window.webp" alt="" draggable={false} />
            </div>
            <button className="complete-banner" onClick={() => setScreen('results')} type="button" aria-label="결과 화면 보기">
              <img src="/images/recognition-complete-underlay.webp" alt="생장인식 완료, All-Ages Recognition complete" draggable={false} />
              <span className="complete-banner__action"><span>결과 보기</span><ArrowRight size={16} /></span>
            </button>
            <div className="complete-engine-note"><span /> DEMO PREVIEW <i /> AI ENGINE OFFLINE</div>
          </div>
        </section>
      )}

      {screen === 'results' && (
        <section className="recognition-scene recognition-scene--results" aria-label="결과 화면">
          <div className="recognition-artboard results-artboard">
            <img className="recognition-bg" src="/images/recognition-results-background.webp" alt="" draggable={false} />
            <div className="results-topline">
              <span>ALL-AGES RECOGNITION</span><i /> <span>ANALYSIS RESULT</span>
            </div>
            <div className="results-window">
              <div className="results-window__head">
                <div><span className="results-kicker">LOCAL SESSION / 01</span><h1>인식 결과</h1></div>
                <span className="results-state"><Check size={14} /> IMAGE RECEIVED</span>
              </div>
              <div className="results-window__body">
                <div className="results-photo">
                  {preview && <img src={preview} alt="업로드한 사진" />}
                  <div className="results-photo__corner" />
                  <span><ImagePlus size={13} /> INPUT IMAGE</span>
                </div>
                <div className="results-summary">
                  <div className="results-summary__status"><i /> DEMO MODE</div>
                  <h2>사진 등록 완료</h2>
                  <p>AI 인식 엔진이 연결되지 않아<br />유사도 분석 결과는 표시되지 않습니다.</p>
                  <div className="results-file"><span>UPLOADED FILE</span><b title={photo?.name}>{photo?.name ?? '—'}</b></div>
                  <div className="results-file"><span>ANALYSIS STATUS</span><b>ENGINE NOT CONNECTED</b></div>
                </div>
              </div>
              <div className="results-window__foot">
                <span>MODEL SCORE <b>NOT AVAILABLE</b></span>
                <button type="button" onClick={() => setScreen('recognition')}><RotateCcw size={15} /> 다시 인식</button>
              </div>
            </div>
            <button className="results-back" type="button" onClick={() => setScreen('complete')}><ArrowLeft size={14} /> 완료 화면</button>
          </div>
        </section>
      )}
    </main>
  )
}
