import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

const UNITS = ['All', 'A', 'B', 'C', 'D']

const UNIT_LABELS = {
  A: 'Unit A — Science',
  B: 'Unit B — Arts & Social Science',
  C: 'Unit C — Business Studies',
  D: 'Unit D — Biology',
}

export default function MockTest() {
  const { auth } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [selectedUnit, setSelectedUnit] = useState('All')

  async function handleStartTest(t) {
    if (!auth) {
      navigate('/login')
      return
    }
    try {
      const res = await fetch(`${API_BASE}/api/attempts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.access_token}`,
        },
        body: JSON.stringify({ test_id: t.id }),
      })
      if (!res.ok) throw new Error('Failed to start')
      const attempt = await res.json()
      navigate(`/quiz/${attempt.id}`, {
        state: {
          testTitle: t.title,
          testId: t.id,
          durationMins: t.duration_mins || 60,
        },
      })
    } catch (e) {
      alert('Could not start the test. Please try again.')
    }
  }

  useEffect(() => {
    fetch(`${API_BASE}/api/mocktests`)
      .then(r => r.json())
      .then(setData)
      .catch(() => setData(null))
  }, [])

  // Group tests by unit
  const grouped = useMemo(() => {
    const tests = data?.mocktests || []
    const map = {}
    for (const t of tests) {
      const unit = t.unit || 'Other'
      if (!map[unit]) map[unit] = []
      map[unit].push(t)
    }
    return map
  }, [data])

  const visibleUnits = useMemo(() => {
    const units = Object.keys(grouped).sort()
    return selectedUnit === 'All' ? units : units.filter(u => u === selectedUnit)
  }, [grouped, selectedUnit])

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Mock Tests</h1>
        <p className="mt-3 text-slate-600">
          Practice with previous year questions — grouped by admission unit.
        </p>
      </div>

      {/* Unit filter tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {UNITS.map(u => (
          <button
            key={u}
            onClick={() => setSelectedUnit(u)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-colors
              ${selectedUnit === u
                ? 'bg-slate-800 text-white border-slate-800'
                : 'bg-white text-slate-600 border-slate-300 hover:border-slate-500'}`}
          >
            {u === 'All' ? 'All Units' : `Unit ${u}`}
          </button>
        ))}
      </div>

      {/* Per-unit sections */}
      {data === null ? (
        <p className="text-slate-500">Loading mock tests…</p>
      ) : visibleUnits.length === 0 ? (
        <p className="text-slate-500">No mock tests available for this unit yet.</p>
      ) : (
        visibleUnits.map(unit => (
          <div key={unit} className="mb-10">
            <h2 className="text-xl font-bold mb-1">{UNIT_LABELS[unit] || `Unit ${unit}`}</h2>
            <p className="text-sm text-slate-500 mb-4">Previous year question papers</p>

            <div className="grid md:grid-cols-2 gap-4">
              {grouped[unit].map(t => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 border rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">
                          Unit {t.unit || unit}
                        </span>
                        {t.year && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                            {t.year}
                          </span>
                        )}
                      </div>
                      <div className="text-base font-semibold">{t.title}</div>
                      <div className="text-sm text-slate-500 mt-0.5">
                        {t.duration_mins} mins
                        {t.total_questions ? ` • ${t.total_questions} questions` : ''}
                      </div>
                    </div>
                    <Button className="shrink-0" onClick={() => handleStartTest(t)}>
                      {auth ? 'Start Test' : 'Login to Start'}
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
