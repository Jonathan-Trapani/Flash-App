import { useState, useEffect } from 'react'

const SHEET_URL = "https://script.google.com/macros/s/AKfycbwgroBOC9yWS18mvGZbt2gxHoyu-hMOiVKNcAkZKT-OgEjUi7Q9QgJRDfLG0r28rSx0/exec"

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #0f0e0c;
    color: #f0ece3;
    font-family: 'DM Mono', monospace;
    min-height: 100vh;
  }

  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    background:
      radial-gradient(ellipse 80% 50% at 20% 20%, rgba(180,140,90,0.08) 0%, transparent 60%),
      radial-gradient(ellipse 60% 40% at 80% 80%, rgba(120,100,180,0.06) 0%, transparent 60%),
      #0f0e0c;
  }

  .header {
    text-align: center;
    margin-bottom: 3rem;
  }

  .header h1 {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2rem, 5vw, 3.5rem);
    font-weight: 400;
    letter-spacing: -0.02em;
    color: #f0ece3;
  }

  .header h1 span {
    font-style: italic;
    color: #c8a96e;
  }

  .counter {
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    color: #6b6560;
    margin-top: 0.5rem;
    text-transform: uppercase;
  }

  /* Card flip container */
  .card-scene {
    width: min(500px, 90vw);
    height: 300px;
    perspective: 1200px;
    margin-bottom: 2.5rem;
    cursor: pointer;
  }

  .card-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.55s cubic-bezier(0.4, 0.2, 0.2, 1);
  }

  .card-inner.flipped {
    transform: rotateY(180deg);
  }

  .card-face {
    position: absolute;
    inset: 0;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2.5rem;
    border: 1px solid rgba(200,169,110,0.2);
  }

  .card-front {
    background: #1a1915;
    background-image:
      linear-gradient(135deg, rgba(200,169,110,0.05) 0%, transparent 50%);
  }

  .card-back {
    background: #1c1a14;
    background-image:
      linear-gradient(315deg, rgba(200,169,110,0.08) 0%, transparent 50%);
    transform: rotateY(180deg);
    border-color: rgba(200,169,110,0.35);
  }

  .card-label {
    font-size: 0.6rem;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    color: #6b6560;
    margin-bottom: 1.2rem;
    align-self: flex-start;
  }

  .card-back .card-label {
    color: #c8a96e;
    opacity: 0.7;
  }

  .card-text {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.1rem, 3vw, 1.5rem);
    line-height: 1.5;
    text-align: center;
    color: #f0ece3;
  }

  .card-hint {
    font-size: 0.65rem;
    letter-spacing: 0.15em;
    color: #4a4540;
    margin-top: 1.5rem;
    align-self: flex-end;
    text-transform: uppercase;
    transition: color 0.2s;
  }

  .card-scene:hover .card-hint {
    color: #6b6560;
  }

  /* Nav buttons */
  .nav {
    display: flex;
    gap: 1rem;
    align-items: center;
  }

  .btn {
    background: transparent;
    border: 1px solid rgba(200,169,110,0.25);
    color: #c8a96e;
    font-family: 'DM Mono', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    padding: 0.75rem 2rem;
    border-radius: 2px;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn:hover {
    background: rgba(200,169,110,0.08);
    border-color: rgba(200,169,110,0.6);
  }

  .btn:active {
    transform: scale(0.97);
  }

  .progress {
    display: flex;
    gap: 6px;
    margin-top: 2rem;
  }

  .pip {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #2a2820;
    border: 1px solid #3a3830;
    transition: all 0.3s;
  }

  .pip.active {
    background: #c8a96e;
    border-color: #c8a96e;
  }

  /* Loading & error states */
  .loading {
    font-size: 0.75rem;
    letter-spacing: 0.2em;
    color: #4a4540;
    text-transform: uppercase;
    animation: pulse 1.5s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 1; }
  }

  .error {
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    color: #8b4040;
    text-align: center;
    max-width: 300px;
    line-height: 1.6;
  }
`

export default function App() {
  const [flashcards, setFlashcards] = useState([])
  const [current, setCurrent] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(SHEET_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (!data.cards) throw new Error("No 'cards' field in response")
        const formatted = data.cards.map((row, index) => ({
          id: row.id || `card-${index + 1}`,
          front: row.front,
          back: row.back,
        }))
        setFlashcards(formatted)
      })
      .catch((err) => {
        console.error("Error fetching flashcards:", err)
        setError(err.message)
      })
      .finally(() => setLoading(false))
  }, [])

  const card = flashcards[current]

  const next = () => {
    setShowAnswer(false)
    setCurrent((prev) => (prev + 1) % flashcards.length)
  }

  const previous = () => {
    setShowAnswer(false)
    setCurrent((prev) => (prev - 1 + flashcards.length) % flashcards.length)
  }

  const maxPips = 10
  const showPips = flashcards.length <= maxPips

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="header">
          <h1>flash<span>cards</span></h1>
          {flashcards.length > 0 && (
            <p className="counter">{current + 1} / {flashcards.length}</p>
          )}
        </div>

        {loading && <p className="loading">Fetching cards...</p>}

        {error && (
          <p className="error">Could not load cards — {error}</p>
        )}

        {!loading && !error && card && (
          <>
            <div className="card-scene" onClick={() => setShowAnswer(prev => !prev)}>
              <div className={`card-inner ${showAnswer ? 'flipped' : ''}`}>
                <div className="card-face card-front">
                  <span className="card-label">Question</span>
                  <p className="card-text">{card.front}</p>
                  <span className="card-hint">tap to reveal →</span>
                </div>
                <div className="card-face card-back">
                  <span className="card-label">Answer</span>
                  <p className="card-text">{card.back}</p>
                  <span className="card-hint">tap to flip back ↺</span>
                </div>
              </div>
            </div>

            <div className="nav">
              <button className="btn" onClick={previous}>← Prev</button>
              <button className="btn" onClick={next}>Next →</button>
            </div>

            {showPips && (
              <div className="progress">
                {flashcards.map((_, i) => (
                  <div
                    key={i}
                    className={`pip ${i === current ? 'active' : ''}`}
                    onClick={() => { setShowAnswer(false); setCurrent(i) }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
