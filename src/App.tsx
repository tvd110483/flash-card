import { useEffect, useId, useState } from 'react'
import { decks, type Card, type Deck } from './data/decks'
import './App.css'

type View = 'home' | 'mode' | 'study' | 'study-done' | 'test'

type QuizQuestion = {
  card: Card
  choices: string[]
}

const CHOICE_LABELS = ['a', 'b', 'c', 'd'] as const

function shuffle<T>(items: T[]): T[] {
  const next = [...items]
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

function buildChoices(deck: Deck, correct: Card): string[] {
  const wrong = shuffle(
    deck.cards.filter((c) => c.id !== correct.id).map((c) => c.definition),
  ).slice(0, 3)
  return shuffle([correct.definition, ...wrong])
}

function buildQuiz(deck: Deck): QuizQuestion[] {
  return shuffle(deck.cards).map((card) => ({
    card,
    choices: buildChoices(deck, card),
  }))
}

function formatQuestionNo(n: number) {
  return `問${String(n).padStart(2, '0')}:`
}

export default function App() {
  const [view, setView] = useState<View>('home')
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [learning, setLearning] = useState(0)
  const [score, setScore] = useState(0)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [reviewed, setReviewed] = useState(false)

  function pickDeck(deck: Deck) {
    setActiveDeck(deck)
    setView('mode')
  }

  function goHome() {
    setView('home')
    setActiveDeck(null)
    setFlipped(false)
    setAnswers({})
    setReviewed(false)
  }

  function goMode() {
    if (!activeDeck) {
      goHome()
      return
    }
    setFlipped(false)
    setAnswers({})
    setReviewed(false)
    setView('mode')
  }

  function startFlash() {
    if (!activeDeck) return
    setIndex(0)
    setFlipped(false)
    setKnown(0)
    setLearning(0)
    setView('study')
  }

  function startTest() {
    if (!activeDeck) return
    setQuestions(buildQuiz(activeDeck))
    setAnswers({})
    setScore(0)
    setReviewed(false)
    setView('test')
  }

  function rate(knew: boolean) {
    if (!activeDeck) return
    if (knew) setKnown((n) => n + 1)
    else setLearning((n) => n + 1)

    const next = index + 1
    if (next >= activeDeck.cards.length) {
      setView('study-done')
      return
    }
    setIndex(next)
    setFlipped(false)
  }

  function selectAnswer(cardId: string, choice: string) {
    if (reviewed) return
    setAnswers((prev) => ({ ...prev, [cardId]: choice }))
  }

  function submitTest() {
    const nextScore = questions.reduce((sum, q) => {
      return sum + (answers[q.card.id] === q.card.definition ? 1 : 0)
    }, 0)
    setScore(nextScore)
    setReviewed(true)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (view !== 'study' || !activeDeck) return
      if (e.code === 'Space') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
      if (!flipped) return
      if (e.key === '1' || e.key === '2') {
        const knew = e.key === '2'
        if (knew) setKnown((n) => n + 1)
        else setLearning((n) => n + 1)
        const next = index + 1
        if (next >= activeDeck.cards.length) {
          setView('study-done')
          return
        }
        setIndex(next)
        setFlipped(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view, flipped, index, activeDeck])

  const answeredCount = Object.keys(answers).length
  const allAnswered = questions.length > 0 && answeredCount === questions.length

  return (
    <div className="app">
      <div className="bg-glow bg-glow-a" aria-hidden />
      <div className="bg-glow bg-glow-b" aria-hidden />

      <header className="topbar">
        <button type="button" className="brand" onClick={goHome}>
          <span className="brand-mark">カ</span>
          <span className="brand-name">KARTE</span>
        </button>
        {activeDeck && view !== 'home' && (
          <p className="topbar-deck">{activeDeck.title}</p>
        )}
      </header>

      <main className="main">
        {view === 'home' && <Home onSelect={pickDeck} />}
        {view === 'mode' && activeDeck && (
          <ModeSelect
            deck={activeDeck}
            onFlash={startFlash}
            onTest={startTest}
            onBack={goHome}
          />
        )}
        {view === 'study' && activeDeck && (
          <Study
            deck={activeDeck}
            card={activeDeck.cards[index]}
            index={index}
            flipped={flipped}
            onFlip={() => setFlipped((f) => !f)}
            onRate={rate}
            onExit={goMode}
          />
        )}
        {view === 'study-done' && activeDeck && (
          <Done
            title={`Xong bộ «${activeDeck.title}»`}
            stats={[
              { value: known, label: 'Đã nhớ' },
              { value: learning, label: 'Cần ôn' },
              { value: activeDeck.cards.length, label: 'Tổng thẻ' },
            ]}
            primaryLabel="Học lại"
            onPrimary={startFlash}
            onModes={goMode}
            onHome={goHome}
          />
        )}
        {view === 'test' && activeDeck && questions.length > 0 && (
          <Quiz
            questions={questions}
            answers={answers}
            answeredCount={answeredCount}
            allAnswered={allAnswered}
            reviewed={reviewed}
            score={score}
            onSelect={selectAnswer}
            onSubmit={submitTest}
            onRetry={startTest}
            onExit={goMode}
          />
        )}
      </main>
    </div>
  )
}

function Home({ onSelect }: { onSelect: (deck: Deck) => void }) {
  return (
    <section className="home">
      <div className="home-intro">
        <p className="eyebrow">Flashcard demo</p>
        <h1 className="home-title">KARTE</h1>
        <p className="home-lead">
          Chọn một bộ thẻ, rồi học bằng Flash Card hoặc làm bài Test.
        </p>
      </div>

      <ul className="deck-list">
        {decks.map((deck, i) => (
          <li key={deck.id} style={{ animationDelay: `${i * 70}ms` }}>
            <button
              type="button"
              className="deck-card"
              style={{ ['--deck' as string]: deck.color }}
              onClick={() => onSelect(deck)}
            >
              <div className="deck-meta">
                <span className="deck-tag">{deck.tag}</span>
                <span className="deck-count">{deck.cards.length} thẻ</span>
              </div>
              <h2>{deck.title}</h2>
              <p>{deck.description}</p>
              <span className="deck-cta">Chọn chế độ →</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ModeSelect({
  deck,
  onFlash,
  onTest,
  onBack,
}: {
  deck: Deck
  onFlash: () => void
  onTest: () => void
  onBack: () => void
}) {
  return (
    <section className="mode">
      <button type="button" className="ghost" onClick={onBack}>
        ← Về trang chủ
      </button>
      <div className="mode-intro">
        <p className="eyebrow">{deck.tag}</p>
        <h1>{deck.title}</h1>
        <p>{deck.description}</p>
      </div>
      <div className="mode-options">
        <button type="button" className="mode-card" onClick={onFlash}>
          <span className="mode-label">Flash Card</span>
          <span className="mode-desc">Lật thẻ, ôn từng từ trong bộ.</span>
        </button>
        <button type="button" className="mode-card mode-card-test" onClick={onTest}>
          <span className="mode-label">Test</span>
          <span className="mode-desc">Quiz chọn 1 đáp án đúng cho từng từ.</span>
        </button>
      </div>
    </section>
  )
}

function Study({
  deck,
  card,
  index,
  flipped,
  onFlip,
  onRate,
  onExit,
}: {
  deck: Deck
  card: Card
  index: number
  flipped: boolean
  onFlip: () => void
  onRate: (knew: boolean) => void
  onExit: () => void
}) {
  const progress = ((index + 1) / deck.cards.length) * 100

  return (
    <section className="study">
      <div className="study-toolbar">
        <button type="button" className="ghost" onClick={onExit}>
          ← Chế độ học
        </button>
        <div className="progress-wrap">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span>
            {index + 1}/{deck.cards.length}
          </span>
        </div>
      </div>

      <button
        type="button"
        className={`flash ${flipped ? 'is-flipped' : ''}`}
        onClick={onFlip}
        aria-label={flipped ? 'Ẩn đáp án' : 'Hiện đáp án'}
      >
        <div className="flash-inner">
          <div className="flash-face flash-front">
            <span className="face-label">Thuật ngữ</span>
            <p className="term">{card.term}</p>
            {card.hint && <p className="hint">{card.hint}</p>}
            <span className="tap-hint">Nhấn hoặc Space để lật</span>
          </div>
          <div className="flash-face flash-back">
            <span className="face-label">Định nghĩa</span>
            <p className="definition">{card.definition}</p>
            <p className="back-term">{card.term}</p>
          </div>
        </div>
      </button>

      <div className={`actions ${flipped ? 'is-visible' : ''}`}>
        <button type="button" className="btn btn-learning" onClick={() => onRate(false)}>
          Cần ôn lại
          <kbd>1</kbd>
        </button>
        <button type="button" className="btn btn-known" onClick={() => onRate(true)}>
          Đã nhớ
          <kbd>2</kbd>
        </button>
      </div>
    </section>
  )
}

function Quiz({
  questions,
  answers,
  answeredCount,
  allAnswered,
  reviewed,
  score,
  onSelect,
  onSubmit,
  onRetry,
  onExit,
}: {
  questions: QuizQuestion[]
  answers: Record<string, string>
  answeredCount: number
  allAnswered: boolean
  reviewed: boolean
  score: number
  onSelect: (cardId: string, choice: string) => void
  onSubmit: () => void
  onRetry: () => void
  onExit: () => void
}) {
  const [showResultPopup, setShowResultPopup] = useState(false)
  const [popupScore, setPopupScore] = useState(0)
  const titleId = useId()
  const popupWrong = questions.length - popupScore

  useEffect(() => {
    if (!reviewed) setShowResultPopup(false)
  }, [reviewed])

  useEffect(() => {
    if (!showResultPopup) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setShowResultPopup(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showResultPopup])

  function handleSubmit() {
    const nextScore = questions.reduce((sum, q) => {
      return sum + (answers[q.card.id] === q.card.definition ? 1 : 0)
    }, 0)
    setPopupScore(nextScore)
    onSubmit()
    setShowResultPopup(true)
  }

  return (
    <section className="quiz">
      <div className="study-toolbar">
        <button type="button" className="ghost" onClick={onExit}>
          ← Chế độ học
        </button>
        <span className="quiz-progress">
          {reviewed
            ? `Kết quả: ${score}/${questions.length} đúng`
            : `Đã chọn ${answeredCount}/${questions.length}`}
        </span>
      </div>

      <div className={`quiz-paper ${reviewed ? 'is-reviewed' : ''}`}>
        {questions.map((q, i) => {
          const selected = answers[q.card.id]
          const isCorrect = selected === q.card.definition
          return (
            <article
              key={q.card.id}
              className={`quiz-block ${reviewed ? (isCorrect ? 'is-correct' : 'is-wrong') : ''}`}
            >
              <div className="quiz-qnum">{formatQuestionNo(i + 1)}</div>
              <p className="quiz-term">{q.card.term}</p>
              <div className="quiz-grid" role="radiogroup" aria-label={formatQuestionNo(i + 1)}>
                {q.choices.map((choice, ci) => {
                  const label = CHOICE_LABELS[ci] ?? String(ci + 1)
                  const checked = selected === choice
                  const isAnswer = choice === q.card.definition
                  let state = checked ? 'is-checked' : ''
                  if (reviewed) {
                    if (isAnswer) state = 'is-correct'
                    else if (checked) state = 'is-wrong'
                    else state = ''
                  }
                  return (
                    <label
                      key={`${q.card.id}-${label}`}
                      className={`quiz-option ${state}`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.card.id}`}
                        value={choice}
                        checked={checked}
                        disabled={reviewed}
                        onChange={() => onSelect(q.card.id, choice)}
                      />
                      <span className="quiz-radio" aria-hidden />
                      <span className="quiz-option-text">
                        <span className="quiz-letter">{label}.</span>
                        {choice}
                      </span>
                    </label>
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>

      {reviewed ? (
        <div className="quiz-review-actions">
          <button type="button" className="btn btn-known" onClick={onRetry}>
            Làm lại
          </button>
          <button type="button" className="btn btn-ghost" onClick={onExit}>
            Chế độ học
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-known quiz-submit"
          onClick={handleSubmit}
          disabled={!allAnswered}
        >
          Nộp bài
        </button>
      )}

      {showResultPopup && (
        <div
          className="result-modal-backdrop"
          role="presentation"
          onClick={() => setShowResultPopup(false)}
        >
          <div
            className="result-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="eyebrow">Kết quả bài test</p>
            <h2 id={titleId}>Bạn đã hoàn thành</h2>
            <div className="result-modal-stats">
              <div className="result-stat is-correct">
                <strong>{popupScore}</strong>
                <span>Câu đúng</span>
              </div>
              <div className="result-stat is-wrong">
                <strong>{popupWrong}</strong>
                <span>Câu sai</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-known result-modal-close"
              onClick={() => setShowResultPopup(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function Done({
  title,
  stats,
  primaryLabel,
  onPrimary,
  onModes,
  onHome,
}: {
  title: string
  stats: { value: number; label: string }[]
  primaryLabel: string
  onPrimary: () => void
  onModes: () => void
  onHome: () => void
}) {
  return (
    <section className="done">
      <p className="eyebrow">Hoàn thành</p>
      <h1>{title}</h1>
      <div className="stats">
        {stats.map((item) => (
          <div key={item.label}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
      <div className="done-actions">
        <button type="button" className="btn btn-known" onClick={onPrimary}>
          {primaryLabel}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onModes}>
          Chế độ học
        </button>
        <button type="button" className="btn btn-ghost" onClick={onHome}>
          Về trang chủ
        </button>
      </div>
    </section>
  )
}
