import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

const API = API_BASE

function StatusBadge({ status }) {
  return status === 'submitted' ? (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
      Submitted
    </span>
  ) : (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
      In Progress
    </span>
  )
}

export default function Progress() {
  const { auth } = useAuth()
  const navigate  = useNavigate()
  const [attempts, setAttempts] = useState(null)
  const [tests,    setTests]    = useState({})   // id → title map

  useEffect(() => {
    if (!auth) { navigate('/login'); return }

    const headers = { Authorization: `Bearer ${auth.access_token}` }

    // Fetch attempts + test list in parallel
    Promise.all([
      fetch(`${API}/api/attempts`,    { headers }).then(r => r.json()),
      fetch(`${API}/api/mocktests`).then(r => r.json()),
    ]).then(([att, mt]) => {
      setAttempts(Array.isArray(att) ? att : [])
      const map = {}
      for (const t of mt?.mocktests || []) map[t.id] = t
      setTests(map)
    }).catch(() => setAttempts([]))
  }, [auth]) // eslint-disable-line

  const submitted  = (attempts || []).filter(a => a.status === 'submitted')
  const inProgress = (attempts || []).filter(a => a.status === 'in_progress')

  const totalScore  = submitted.reduce((s, a) => s + (a.score || 0), 0)
  const avgScore    = submitted.length ? (totalScore / submitted.length).toFixed(2) : '—'

  function fmt(dt) {
    if (!dt) return '—'
    return new Date(dt).toLocaleString('en-BD', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Progress</h1>
        <p className="mt-1 text-slate-500 text-sm">
          Overview of all your mock test attempts and scores.
        </p>
      </div>

      {/* Loading */}
      {attempts === null && (
        <p className="text-slate-400 animate-pulse text-sm">Loading attempts…</p>
      )}

      {attempts !== null && (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Tests Taken',  value: submitted.length },
              { label: 'Average Score', value: avgScore },
              { label: 'In Progress',   value: inProgress.length },
            ].map(s => (
              <div key={s.label}
                className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-center">
                <div className="text-2xl font-extrabold text-slate-800">{s.value}</div>
                <div className="text-xs text-slate-400 mt-0.5 font-medium">{s.label}</div>
              </div>
            ))}
          </div>

          {/* In-progress banner */}
          {inProgress.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
              <p className="text-sm font-semibold text-amber-800 mb-2">
                You have {inProgress.length} unfinished test{inProgress.length > 1 ? 's' : ''}
              </p>
              <div className="flex flex-wrap gap-2">
                {inProgress.map(a => (
                  <button
                    key={a.id}
                    onClick={() => navigate(`/quiz/${a.id}`, {
                      state: {
                        testTitle:   tests[a.test_id]?.title || `Test #${a.test_id}`,
                        testId:      a.test_id,
                        durationMins: tests[a.test_id]?.duration_mins || 60,
                      },
                    })}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-900
                               bg-amber-100 border border-amber-300 hover:bg-amber-200 transition-colors">
                    Continue: {tests[a.test_id]?.title || `Test #${a.test_id}`} →
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Attempts list */}
          {submitted.length === 0 && inProgress.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-slate-200 rounded-xl">
              <p className="text-slate-400 text-sm">No attempts yet.</p>
              <button onClick={() => navigate('/mocktest')}
                className="mt-3 text-sm text-slate-600 underline underline-offset-2 hover:text-slate-900">
                Browse Mock Tests →
              </button>
            </div>
          ) : submitted.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Completed Attempts
              </h2>
              <div className="space-y-3">
                {submitted.map((a, i) => {
                  const test    = tests[a.test_id]
                  const total   = test?.total_questions || 10
                  const pct     = Math.max(0, Math.round(((a.score || 0) / total) * 100))

                  return (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-4 px-5 py-4 rounded-xl
                                 border border-slate-200 bg-white"
                    >
                      {/* Score ring */}
                      <div className="shrink-0 w-12 h-12 rounded-full border-2 border-slate-200
                                      flex items-center justify-center">
                        <span className="text-sm font-extrabold text-slate-700">{a.score ?? 0}</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-800 truncate">
                            {test?.title || `Test #${a.test_id}`}
                          </span>
                          <StatusBadge status={a.status} />
                          {test?.unit && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold
                                             bg-indigo-50 text-indigo-600 border border-indigo-100">
                              Unit {test.unit}
                            </span>
                          )}
                        </div>

                        {/* Progress bar */}
                        <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden w-full max-w-xs">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="mt-1 text-xs text-slate-400 flex gap-3 flex-wrap">
                          <span>Started: {fmt(a.started_at)}</span>
                          {a.submitted_at && <span>Submitted: {fmt(a.submitted_at)}</span>}
                        </div>
                      </div>

                      {/* View results */}
                      <button
                        onClick={() => navigate(`/quiz/${a.id}`, {
                          state: {
                            testTitle:    tests[a.test_id]?.title || `Test #${a.test_id}`,
                            testId:       a.test_id,
                            durationMins: tests[a.test_id]?.duration_mins || 60,
                            forceResults: true,
                          },
                        })}
                        className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold
                                   border border-slate-200 text-slate-600
                                   hover:border-slate-400 hover:text-slate-900 transition-colors">
                        Results →
                      </button>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
