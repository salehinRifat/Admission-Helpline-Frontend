import React, { useState, useEffect, useRef } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

const API = API_BASE
const OPTION_LABELS = ['A', 'B', 'C', 'D']
const OPTION_KEY = { A: 'option_a', B: 'option_b', C: 'option_c', D: 'option_d' }

// ─── tiny helpers ─────────────────────────────────────────────────────────────

function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function ScoreBadge({ label, value, color }) {
  return (
    <div className={`${color} px-4 py-2.5 rounded-xl text-center min-w-[76px]`}>
      <div className="text-2xl font-extrabold">{value}</div>
      <div className="text-xs font-medium mt-0.5">{label}</div>
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────

export default function QuizPage() {
  const { attemptId } = useParams()
  const location      = useLocation()
  const navigate      = useNavigate()
  const { auth }      = useAuth()

  const state       = location.state || {}
  const testTitle   = state.testTitle   || 'Mock Test'
  const testId      = state.testId
  const durationMins = state.durationMins || 60
  const forceResults = state.forceResults || false

  const [questions, setQuestions] = useState([])
  const [current,   setCurrent]   = useState(0)
  const [selected,  setSelected]  = useState({})   // questionId → 'A'|'B'|'C'|'D'
  const [submitted, setSubmitted] = useState(false)
  const [result,    setResult]    = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)
  const [timeLeft,  setTimeLeft]  = useState(durationMins * 60)
  const [savingQ,   setSavingQ]   = useState(null)  // questionId being auto-saved

  const timerRef = useRef(null)
  const token    = auth?.access_token

  // ── fetch questions (or jump straight to results if forceResults) ────────
  useEffect(() => {
    if (!token) { navigate('/mocktest'); return }

    if (forceResults) {
      // Already submitted — fetch results directly
      fetch(`${API}/api/attempts/${attemptId}/results`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(r => { if (!r.ok) throw new Error('results failed'); return r.json() })
        .then(data => { setResult(data); setSubmitted(true); setLoading(false) })
        .catch(() => { setError('Failed to load results.'); setLoading(false) })
      return
    }

    if (!testId) { navigate('/mocktest'); return }
    fetch(`${API}/api/tests/${testId}/questions`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => { if (!r.ok) throw new Error('fetch failed'); return r.json() })
      .then(data => { setQuestions(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => { setError('Failed to load questions.'); setLoading(false) })
  }, [testId, token, forceResults]) // eslint-disable-line

  // ── countdown timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (submitted || loading) return
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); doSubmit(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [submitted, loading]) // eslint-disable-line

  // ── handlers ─────────────────────────────────────────────────────────────
  const handleSelect = async (questionId, choice) => {
    if (submitted) return
    setSelected(prev => ({ ...prev, [questionId]: choice }))
    setSavingQ(questionId)
    try {
      await fetch(`${API}/api/attempts/${attemptId}/answer`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question_id: questionId, chosen: choice }),
      })
    } catch { /* swallow */ }
    setSavingQ(null)
  }

  const doSubmit = async () => {
    if (submitted) return
    clearInterval(timerRef.current)
    try {
      await fetch(`${API}/api/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const res  = await fetch(`${API}/api/attempts/${attemptId}/results`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setError('Submission failed. Please refresh and try again.')
    }
    setSubmitted(true)
  }

  const confirmSubmit = () => {
    if (window.confirm('Submit the test now? You cannot change answers after submission.')) {
      doSubmit()
    }
  }

  // ── derived ───────────────────────────────────────────────────────────────
  const answered = Object.keys(selected).length
  const total    = questions.length

  // ── states: loading / error ───────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <p className="text-slate-500 animate-pulse text-lg">Loading questions…</p>
    </div>
  )

  if (error && !submitted) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
      <p className="text-red-500 font-medium">{error}</p>
      <button onClick={() => navigate('/mocktest')}
        className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm">
        ← Back to Tests
      </button>
    </div>
  )

  // ── RESULTS VIEW ─────────────────────────────────────────────────────────
  if (submitted && result) {
    const answerMap    = Object.fromEntries(result.answers.map(a => [a.question_id, a]))
    const correctCount = result.answers.filter(a => a.is_correct).length
    const wrongCount   = result.answers.filter(a => a.chosen && !a.is_correct).length
    const skipped      = total - result.answers.filter(a => a.chosen).length

    return (
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b shadow-sm sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-slate-800">{testTitle}</h1>
              <p className="text-sm text-slate-500">Test Results</p>
            </div>
            <button onClick={() => navigate('/mocktest')}
              className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-semibold hover:bg-slate-700 transition-colors">
              ← Back to Tests
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
          {/* Score card */}
          <div className="bg-white rounded-2xl border shadow-sm p-6">
            <div className="flex flex-wrap items-center gap-6">
              <div className="text-center">
                <div className="text-5xl font-extrabold text-indigo-600">{result.score ?? 0}</div>
                <div className="text-sm text-slate-500 mt-1">Score</div>
              </div>
              <div className="hidden sm:block h-16 w-px bg-slate-200" />
              <div className="flex flex-wrap gap-3 flex-1">
                <ScoreBadge label="Correct"  value={correctCount} color="bg-emerald-100 text-emerald-700" />
                <ScoreBadge label="Wrong"    value={wrongCount}   color="bg-red-100 text-red-700" />
                <ScoreBadge label="Skipped"  value={skipped}      color="bg-slate-100 text-slate-600" />
                <ScoreBadge label="Total"    value={total}        color="bg-indigo-100 text-indigo-700" />
              </div>
            </div>
          </div>

          {/* Question review */}
          <div>
            <h2 className="text-xl font-bold text-slate-800 mb-4">Question Review</h2>
            <div className="space-y-4">
              {result.questions.map((q, idx) => {
                const ans       = answerMap[q.id]
                const userChoice = ans?.chosen ?? null
                const isCorrect  = ans?.is_correct ?? false

                return (
                  <div key={q.id} className="bg-white rounded-xl border shadow-sm overflow-hidden">
                    {/* Question header stripe */}
                    <div className={`px-5 py-2.5 flex items-center gap-3 border-b
                      ${isCorrect ? 'bg-emerald-50' : userChoice ? 'bg-red-50' : 'bg-slate-50'}`}>
                      <span className="text-sm font-bold text-slate-500">Q{idx + 1}</span>
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full
                        ${isCorrect
                          ? 'bg-emerald-200 text-emerald-800'
                          : userChoice
                            ? 'bg-red-200 text-red-800'
                            : 'bg-slate-200 text-slate-600'}`}>
                        {isCorrect ? '✓ Correct' : userChoice ? '✗ Wrong' : '— Skipped'}
                      </span>
                    </div>

                    <div className="px-5 pt-4 pb-3">
                      <p className="font-medium text-slate-800 leading-relaxed mb-4">{q.question}</p>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {OPTION_LABELS.map(opt => {
                          const text          = q[OPTION_KEY[opt]]
                          const isCorrectOpt  = q.correct === opt
                          const isUserOpt     = userChoice === opt
                          let cls = 'border rounded-lg px-4 py-2.5 text-sm flex items-center gap-2 '
                          if (isCorrectOpt && isUserOpt)
                            cls += 'bg-emerald-100 border-emerald-500 text-emerald-800 font-semibold'
                          else if (isCorrectOpt)
                            cls += 'bg-emerald-50 border-emerald-400 text-emerald-700 font-semibold'
                          else if (isUserOpt)
                            cls += 'bg-red-50 border-red-400 text-red-700'
                          else
                            cls += 'border-slate-200 text-slate-600'
                          return (
                            <div key={opt} className={cls}>
                              <span className="font-bold w-5 shrink-0">{opt}.</span>
                              <span className="flex-1">{text}</span>
                              {isCorrectOpt && <span className="text-emerald-600 shrink-0">✓</span>}
                              {isUserOpt && !isCorrectOpt && <span className="text-red-500 shrink-0">✗</span>}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="px-5 py-2 text-xs text-slate-500 border-t bg-slate-50">
                      Correct: <strong>{q.correct}</strong>
                      {userChoice && !isCorrect && (
                        <> · Your answer: <strong className="text-red-600">{userChoice}</strong></>
                      )}
                      {!userChoice && <> · <span className="italic">Not attempted</span></>}
                      <span className="ml-3 text-slate-400">(+{q.marks} / −{q.neg_marks})</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── QUIZ VIEW ─────────────────────────────────────────────────────────────
  const q = questions[current]
  if (!q) return null

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-slate-800 truncate">{testTitle}</h1>
            <p className="text-xs text-slate-500">{answered}/{total} answered</p>
          </div>

          {/* Timer */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono font-bold text-sm
            ${timeLeft < 300 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10"/>
              <path strokeLinecap="round" d="M12 6v6l4 2"/>
            </svg>
            {formatTime(timeLeft)}
          </div>

          <button onClick={confirmSubmit}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors">
            Submit Test
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex gap-5">

        {/* Question area */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.18 }}
              className="bg-white rounded-2xl border shadow-sm p-6"
            >
              {/* Meta row */}
              <div className="flex items-center gap-2 mb-5">
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
                  Question {current + 1} of {total}
                </span>
                <span className="text-xs text-slate-400">+{q.marks} mark / −{q.neg_marks} wrong</span>
                {savingQ === q.id && (
                  <span className="ml-auto text-xs text-slate-400 animate-pulse">Saving…</span>
                )}
              </div>

              {/* Question text */}
              <p className="text-slate-800 font-medium text-base leading-relaxed mb-6">{q.question}</p>

              {/* Options */}
              <div className="grid sm:grid-cols-2 gap-3">
                {OPTION_LABELS.map(opt => {
                  const isChosen = selected[q.id] === opt
                  return (
                    <button key={opt} onClick={() => handleSelect(q.id, opt)}
                      className={`border rounded-xl px-4 py-3 text-sm text-left flex items-start gap-3 transition-all font-medium
                        ${isChosen
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50'}`}>
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center
                        text-xs font-bold shrink-0 mt-0.5
                        ${isChosen ? 'border-white text-white' : 'border-slate-300 text-slate-500'}`}>
                        {opt}
                      </span>
                      <span>{q[OPTION_KEY[opt]]}</span>
                    </button>
                  )
                })}
              </div>

              {/* Prev / Next */}
              <div className="flex justify-between mt-8">
                <button onClick={() => setCurrent(c => Math.max(0, c - 1))}
                  disabled={current === 0}
                  className="px-4 py-2 rounded-lg border text-sm font-semibold
                    disabled:opacity-40 hover:bg-slate-50 transition-colors">
                  ← Previous
                </button>
                {current < total - 1 ? (
                  <button onClick={() => setCurrent(c => c + 1)}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-semibold
                      hover:bg-slate-700 transition-colors">
                    Next →
                  </button>
                ) : (
                  <button onClick={confirmSubmit}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold
                      hover:bg-indigo-700 transition-colors">
                    Finish & Submit
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Question navigator sidebar */}
        <div className="w-52 shrink-0 hidden md:block">
          <div className="bg-white rounded-2xl border shadow-sm p-4 sticky top-20">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Navigator</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((qn, idx) => {
                const isAnswered = !!selected[qn.id]
                const isCurrent  = idx === current
                return (
                  <button key={qn.id} onClick={() => setCurrent(idx)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all
                      ${isCurrent
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-300'
                        : isAnswered
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
                    {idx + 1}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-indigo-600 inline-block shrink-0" />Current
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block shrink-0" />Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block shrink-0" />Unanswered
              </div>
            </div>

            {/* Mini progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Progress</span>
                <span>{answered}/{total}</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: total ? `${(answered / total) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
