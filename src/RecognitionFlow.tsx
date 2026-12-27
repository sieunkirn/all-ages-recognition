import { useEffect, useRef, useState } from 'react'
import { Baby, BriefcaseBusiness, ChevronRight, Footprints, Pencil, RotateCcw, Save, UserRound } from 'lucide-react'
import { toPng } from 'html-to-image'
import './RecognitionFlow.css'

type Screen = 'recognition' | 'complete' | 'results'
type ProfileInfo = {
  name: string
  age: string
  gender: string
  nationality: string
  occupation: string
}
type ProfileField = keyof ProfileInfo

const randomChoice = (items: string[]) => items[Math.floor(Math.random() * items.length)]
const createRandomProfile = (): ProfileInfo => ({
  name: randomChoice(['김서윤', '박지훈', '나오미 아르젠토', '이도윤', '사토 유키', '강민서']),
  age: randomChoice(['19', '24', '31', '42', '56']),
  gender: randomChoice(['여성', '남성']),
  nationality: randomChoice(['대한민국', '일본', '미국', '이탈리아', '한국·일본']),
  occupation: randomChoice(['시스템 엔지니어', '연구원', '의사', '기자', '학생', '보안 분석가']),
})

const lifeStages = [
  { label: '유아기', icon: Baby },
  { label: '청년기', icon: UserRound },
  { label: '중년기', icon: BriefcaseBusiness },
  { label: '노년기', icon: Footprints },
]

export default function RecognitionFlow({ onRestart }: { onRestart: () => void }) {
  const [screen, setScreen] = useState<Screen>('recognition')
  const [photo, setPhoto] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [profile, setProfile] = useState<ProfileInfo>({ name: '', age: '', gender: '', nationality: '', occupation: '' })
  const inputRef = useRef<HTMLInputElement>(null)
  const profileInputRefs = useRef<Partial<Record<ProfileField, HTMLInputElement>>>({})
  const resultsRef = useRef<HTMLDivElement>(null)
  const scanTimer = useRef<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [subjectWidth, setSubjectWidth] = useState(25)
  const [selectedStage, setSelectedStage] = useState(1)
  const [sliderValue, setSliderValue] = useState(1)
  const [isDraggingStage, setIsDraggingStage] = useState(false)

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
    setProfile(createRandomProfile())
    setScanning(false)
    setScreen('recognition')
    if (scanTimer.current !== null) window.clearTimeout(scanTimer.current)
    scanTimer.current = null
  }

  const profileComplete = Object.values(profile).every(value => value.trim().length > 0)

  const updateProfile = (field: ProfileField, value: string) => {
    setProfile(current => ({ ...current, [field]: value }))
  }

  const startRecognition = () => {
    if (!photo || !profileComplete || scanning) return
    setScanning(true)
    scanTimer.current = window.setTimeout(() => {
      setScanning(false)
      setScreen('complete')
      scanTimer.current = null
    }, 6000)
  }

  const saveResult = async () => {
    if (!resultsRef.current || saving) return
    setSaving(true)
    try {
      const image = await toPng(resultsRef.current, { pixelRatio: 2, cacheBust: true })
      const link = document.createElement('a')
      link.download = 'all-ages-recognition-result.png'
      link.href = image
      link.click()
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="recognition-flow" aria-label="All-Ages Recognition">
      {screen === 'recognition' && (
        <section className="recognition-scene recognition-scene--screen" aria-label="인식 화면">
          <div className="recognition-artboard">
            <img className="recognition-bg" src="/images/neon-puzzle-hud-background.png" alt="" draggable={false} />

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
                {scanning ? (
                  <>
                    사진 확인 중
                    <span className="recognition-subject__dots" aria-hidden="true">
                      <i>.</i><i>.</i><i>.</i>
                    </span>
                  </>
                ) : photo ? '프로필 정보를 확인해 주세요' : '해골 이미지를 눌러 사진을 등록하세요'}
              </div>
            </div>

            <div className="recognition-panel">
              <img src="/images/recognition-panel-grid.webp" alt="" draggable={false} />
              <div className="recognition-profile">
                <div className="recognition-profile__heading">
                  <strong>인물 프로필</strong>
                </div>
                {photo ? (
                  <>
                    <div className="recognition-profile__fields">
                      {([
                        ['name', '이름'],
                        ['age', '나이'],
                        ['gender', '성별'],
                        ['nationality', '국적'],
                        ['occupation', '직업'],
                      ] as const).map(([field, label]) => field === 'gender' ? (
                        <div className="recognition-profile__field recognition-profile__field--gender" key={field} role="group" aria-label="성별 선택">
                          <span>{label}</span>
                          <div className="recognition-profile__gender-options">
                            <button
                              className={profile.gender === '남성' ? 'is-selected' : ''}
                              type="button"
                              aria-label="남성"
                              aria-pressed={profile.gender === '남성'}
                              disabled={scanning}
                              onClick={() => updateProfile('gender', '남성')}
                            >男</button>
                            <button
                              className={profile.gender === '여성' ? 'is-selected' : ''}
                              type="button"
                              aria-label="여성"
                              aria-pressed={profile.gender === '여성'}
                              disabled={scanning}
                              onClick={() => updateProfile('gender', '여성')}
                            >女</button>
                          </div>
                        </div>
                      ) : (
                        <label className={`recognition-profile__field recognition-profile__field--${field}`} key={field}>
                          <span>{label}</span>
                          <input
                            ref={(element) => {
                              if (element) profileInputRefs.current[field] = element
                              else delete profileInputRefs.current[field]
                            }}
                            type={field === 'age' ? 'number' : 'text'}
                            value={profile[field]}
                            min={field === 'age' ? 1 : undefined}
                            max={field === 'age' ? 120 : undefined}
                            disabled={scanning}
                            onChange={(event) => updateProfile(field, event.currentTarget.value)}
                            aria-label={label}
                          />
                          <button
                            className="recognition-profile__edit-name"
                            type="button"
                            aria-label={`${label} 수정`}
                            disabled={scanning}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => profileInputRefs.current[field]?.focus()}
                          ><Pencil aria-hidden="true" /></button>
                        </label>
                      ))}
                    </div>
                    <button
                      className="recognition-profile__submit"
                      type="button"
                      disabled={!profileComplete || scanning}
                      onClick={startRecognition}
                    >
                      {scanning ? '사진 확인 중' : '생장인식 시작'}
                    </button>
                  </>
                ) : (
                  <div className="recognition-profile__empty">사진을 등록하면 프로필이 표시됩니다</div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {screen === 'complete' && (
        <section className="recognition-scene recognition-scene--complete" aria-label="인식 완료 안내">
          <div className="recognition-artboard">
            <img className="recognition-bg" src="/images/neon-puzzle-hud-background.png" alt="" draggable={false} />
            <div className="complete-window" aria-hidden="true">
              <img src="/images/recognition-complete-window.webp" alt="" draggable={false} />
            </div>
            <button className="complete-banner" onClick={() => setScreen('results')} type="button" aria-label="결과 화면 보기">
              <img src="/images/recognition-complete-underlay.webp" alt="생장인식 완료, All-Ages Recognition complete" draggable={false} />
            </button>
          </div>
        </section>
      )}

      {screen === 'results' && (
        <section className="recognition-scene recognition-scene--results" aria-label="결과 화면">
          <div className="recognition-artboard results-artboard" ref={resultsRef} style={{ '--subject-width': `${subjectWidth}%` } as React.CSSProperties}>
            <img className="recognition-bg" src="/images/radar-result-background.png" alt="" draggable={false} />
            <div className="results-radar-sweep" aria-hidden="true" />
            <div className="results-header-frame"><strong>생장인식 완료</strong><i /><span>All-Ages Recognition Complete</span></div>
            <div className="results-subject-frame">
              {preview && <img src={preview} alt="업로드한 사진" />}
              {(() => {
                const SelectedIcon = lifeStages[selectedStage].icon
                return <div className="results-selected-stage" aria-live="polite"><SelectedIcon aria-hidden="true" /><span>{lifeStages[selectedStage].label}</span></div>
              })()}
              <i className="results-corner results-corner--tl" />
              <i className="results-corner results-corner--tr" />
              <i className="results-corner results-corner--bl" />
              <i className="results-corner results-corner--br" />
            </div>
            <div className="results-progression-frame">
              <div className="results-stage-frames" aria-label="생장 단계 선택">
                {lifeStages.map(({ label, icon: StageIcon }, index) => (
                  <button
                    className={`results-stage-card${selectedStage === index ? ' is-selected' : ''}`}
                    key={label}
                    type="button"
                    aria-label={`${label} 선택`}
                    aria-pressed={selectedStage === index}
                    onClick={() => { setSelectedStage(index); setSliderValue(index); setIsDraggingStage(false) }}
                  >
                    <StageIcon aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
                <span className="results-arrow results-arrow--one"><ChevronRight /></span>
                <span className="results-arrow results-arrow--two"><ChevronRight /></span>
                <span className="results-arrow results-arrow--three"><ChevronRight /></span>
              </div>
              <div className="results-timeline" data-dragging={isDraggingStage} style={{ '--stage-progress': `${(sliderValue / (lifeStages.length - 1)) * 100}%` } as React.CSSProperties}>
                <div className="results-timeline-stops" aria-hidden="true">
                  {lifeStages.map(({ label }, index) => <span className={`${index <= selectedStage ? 'is-reached' : ''}${selectedStage === index ? ' is-current' : ''}`} key={label} />)}
                </div>
                <div className="results-slider-visual" aria-hidden="true" />
                <input
                  type="range"
                  min="0"
                  max={lifeStages.length - 1}
                  step="any"
                  value={sliderValue}
                  aria-label="생애 단계 슬라이더"
                  aria-valuetext={lifeStages[selectedStage].label}
                  onPointerDown={() => setIsDraggingStage(true)}
                  onPointerUp={(event) => {
                    const nearest = Math.round(Number(event.currentTarget.value))
                    setSliderValue(nearest)
                    setSelectedStage(nearest)
                    setIsDraggingStage(false)
                  }}
                  onPointerCancel={(event) => {
                    const nearest = Math.round(Number(event.currentTarget.value))
                    setSliderValue(nearest)
                    setSelectedStage(nearest)
                    setIsDraggingStage(false)
                  }}
                  onChange={(event) => {
                    const value = Number(event.currentTarget.value)
                    setSliderValue(value)
                    setSelectedStage(Math.round(value))
                  }}
                  onKeyDown={(event) => {
                    const direction = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 0
                    if (direction) {
                      event.preventDefault()
                      const next = Math.max(0, Math.min(lifeStages.length - 1, Math.round(sliderValue) + direction))
                      setSliderValue(next)
                      setSelectedStage(next)
                    }
                  }}
                />
              </div>
            </div>
            <div
              className="results-resize-handle"
              role="separator"
              aria-label="사진 영역 크기 조절"
              aria-orientation="vertical"
              aria-valuemin={18}
              aria-valuemax={38}
              aria-valuenow={Math.round(subjectWidth)}
              tabIndex={0}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                const bounds = event.currentTarget.parentElement!.getBoundingClientRect()
                const update = (clientX: number) => setSubjectWidth(Math.min(38, Math.max(18, ((clientX - bounds.left) / bounds.width) * 100 - 5.1)))
                update(event.clientX)
                const handle = event.currentTarget
                const move = (moveEvent: PointerEvent) => update(moveEvent.clientX)
                const finish = () => {
                  handle.removeEventListener('pointermove', move)
                  handle.removeEventListener('pointerup', finish)
                  handle.removeEventListener('pointercancel', finish)
                }
                handle.addEventListener('pointermove', move)
                handle.addEventListener('pointerup', finish)
                handle.addEventListener('pointercancel', finish)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') setSubjectWidth(value => Math.max(18, value - 1))
                if (event.key === 'ArrowRight') setSubjectWidth(value => Math.min(38, value + 1))
              }}
            ><span aria-hidden="true" /></div>
            <div className="results-actions">
              <button className="results-action results-action--rescan" type="button" onClick={onRestart}><RotateCcw size={16} /> 다시 분석하기</button>
              <button className="results-action results-action--save" type="button" onClick={saveResult} disabled={saving}><Save size={16} /> {saving ? '저장 중…' : '결과 저장'}</button>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
