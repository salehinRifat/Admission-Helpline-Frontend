import React, { useEffect, useState } from 'react'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',    icon: '🏠' },
  { id: 'documents',  label: 'Documents',    icon: '📄' },
  { id: 'search',     label: 'Search Index', icon: '🔍' },
  { id: 'users',      label: 'Users',        icon: '👥' },
  { id: 'mocktests',  label: 'Mock Tests',   icon: '📝' },
  { id: 'results',    label: 'User Results', icon: '📊' },
]

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` }
}

// ── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ stats }) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Uploaded Docs', value: stats.docs },
          { label: 'Indexed Chunks', value: stats.chunks },
          { label: 'Registered Users', value: stats.users ?? '—' },
          { label: 'Mock Tests', value: stats.tests ?? '—' },
        ].map(s => (
          <div key={s.label} className="bg-white border rounded-xl p-5 shadow-sm">
            <div className="text-3xl font-extrabold text-indigo-600">{s.value ?? '—'}</div>
            <div className="text-sm text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 text-sm text-indigo-800">
        Welcome to the Admin Panel. Use the sidebar to manage documents, search the index, view users, and manage mock tests.
      </div>
    </div>
  )
}

// ── DOCUMENTS ────────────────────────────────────────────────────────────────
function Documents({ token }) {
  const [file, setFile] = useState(null)
  const [docs, setDocs] = useState([])
  const [log, setLog] = useState('')
  const [logType, setLogType] = useState('info')

  useEffect(() => { fetchDocs() }, [])

  async function fetchDocs() {
    const res = await fetch(`${API_BASE}/api/admin/docs`, { headers: authHeaders(token) })
    const data = await res.json()
    setDocs(data.files || [])
  }

  function setStatus(msg, type = 'info') { setLog(msg); setLogType(type) }

  async function upload() {
    if (!file) return setStatus('Select a PDF first', 'error')
    setStatus('Uploading…')
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch(`${API_BASE}/api/admin/upload-circular`, {
      method: 'POST', headers: authHeaders(token), body: fd,
    })
    const data = await res.json()
    setStatus(res.ok ? `✅ Uploaded: ${data.file} (${data.added} chunks)` : `❌ ${data.detail}`, res.ok ? 'ok' : 'error')
    if (res.ok) { setFile(null); fetchDocs() }
  }

  async function reindex() {
    setStatus('Reindexing…')
    const res = await fetch(`${API_BASE}/api/admin/reindex`, { method: 'POST', headers: authHeaders(token) })
    const data = await res.json()
    setStatus(res.ok ? `✅ Reindexed` : `❌ ${data.detail}`, res.ok ? 'ok' : 'error')
  }

  async function deleteDoc(d) {
    if (!confirm(`Delete "${d}"? This will reindex remaining uploads.`)) return
    setStatus('Deleting…')
    const res = await fetch(`${API_BASE}/api/admin/delete?filename=${encodeURIComponent(d)}`, {
      method: 'DELETE', headers: authHeaders(token),
    })
    const data = await res.json()
    setStatus(res.ok ? `✅ Deleted ${d}` : `❌ ${data.detail}`, res.ok ? 'ok' : 'error')
    fetchDocs()
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Documents</h2>

      {/* Upload */}
      <div className="bg-white border rounded-xl p-6 mb-5 shadow-sm">
        <h3 className="font-semibold mb-3">Upload PDF Circular</h3>
        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <input
            type="file" accept="application/pdf"
            onChange={e => setFile(e.target.files[0])}
            className="text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-indigo-50 file:text-indigo-700 file:cursor-pointer"
          />
          <div className="flex gap-2">
            <Button onClick={upload}>Upload</Button>
            <Button variant="ghost" onClick={reindex}>Reindex All</Button>
          </div>
        </div>
        {log && (
          <div className={`mt-3 text-sm px-3 py-2 rounded ${logType === 'ok' ? 'bg-green-50 text-green-700' : logType === 'error' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'}`}>
            {log}
          </div>
        )}
      </div>

      {/* File list */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b bg-slate-50 text-sm font-semibold text-slate-600">
          Uploaded Files ({docs.length})
        </div>
        {docs.length === 0 ? (
          <div className="px-6 py-6 text-sm text-slate-400">No documents uploaded yet.</div>
        ) : (
          <ul>
            {docs.map((d, i) => (
              <li key={d} className={`flex items-center justify-between px-6 py-3 text-sm ${i % 2 === 0 ? '' : 'bg-slate-50'}`}>
                <span className="flex items-center gap-2">📄 {d}</span>
                <Button variant="ghost" onClick={() => deleteDoc(d)} className="text-red-600 hover:bg-red-50">Delete</Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

// ── SEARCH ───────────────────────────────────────────────────────────────────
function SearchIndex({ token }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)

  async function doSearch() {
    if (!query.trim()) return
    setLoading(true)
    const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}&k=6`, {
      headers: authHeaders(token),
    })
    const data = await res.json()
    setResults(data)
    setLoading(false)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Search Indexed Content</h2>
      <div className="bg-white border rounded-xl p-6 shadow-sm mb-5">
        <div className="flex gap-2">
          <Input
            placeholder="Search across all indexed documents…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && doSearch()}
          />
          <Button onClick={doSearch} disabled={loading}>{loading ? '…' : 'Search'}</Button>
        </div>
      </div>

      {results && (
        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-3 border-b bg-slate-50 text-sm font-semibold text-slate-600">
            Results for: "{results.query}"
          </div>
          {results.results.length === 0 ? (
            <div className="px-6 py-6 text-sm text-slate-400">No results found.</div>
          ) : results.results.map((r, i) => (
            <div key={i} className="px-6 py-4 border-b last:border-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">{r.doc}</span>
                <span className="text-xs text-slate-400">score: {r.score.toFixed(3)}</span>
              </div>
              <p className="text-sm text-slate-600">{r.text.slice(0, 250)}…</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── USERS ────────────────────────────────────────────────────────────────────
function Users({ token }) {
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`${API_BASE}/api/admin/users`, { headers: authHeaders(token) })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setUsers(data)
        else setError(data.detail || 'Failed to load users')
      })
      .catch(() => setError('Cannot reach server'))
  }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Registered Users</h2>
      {error && <div className="text-red-600 text-sm mb-4">{error}</div>}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b text-slate-600 text-left">
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users === null ? (
              <tr><td colSpan={5} className="px-5 py-6 text-slate-400">Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-6 text-slate-400">No users yet.</td></tr>
            ) : users.map(u => (
              <tr key={u.id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="px-5 py-3 text-slate-400">{u.id}</td>
                <td className="px-5 py-3 font-medium">{u.name}</td>
                <td className="px-5 py-3 text-slate-500">{u.email}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-400">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── MOCK TESTS ───────────────────────────────────────────────────────────────
const BLANK_TEST = { title: '', unit: 'A', year: new Date().getFullYear(), duration_mins: 60, total_marks: 100 }
const BLANK_Q    = { question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct: 'A', marks: 1, neg_marks: 0.25 }

// ── USER RESULTS ─────────────────────────────────────────────────────────────
const OPT_KEY = { A: 'option_a', B: 'option_b', C: 'option_c', D: 'option_d' }

function UserResults({ token }) {
  const [attempts,   setAttempts]   = useState(null)
  const [expanded,   setExpanded]   = useState(null)   // attempt id
  const [detail,     setDetail]     = useState({})     // id → full result
  const [loadingId,  setLoadingId]  = useState(null)
  const [filter,     setFilter]     = useState('')
  const [log,        setLog]        = useState('')
  const [logType,    setLogType]    = useState('info')

  useEffect(() => { fetchAttempts() }, [])

  function status(msg, type = 'info') { setLog(msg); setLogType(type) }

  async function fetchAttempts() {
    const res  = await fetch(`${API_BASE}/api/admin/all-attempts`, { headers: authHeaders(token) })
    const data = await res.json()
    setAttempts(Array.isArray(data) ? data : [])
  }

  async function toggleExpand(attemptId, isSubmitted) {
    if (expanded === attemptId) { setExpanded(null); return }
    setExpanded(attemptId)
    if (!isSubmitted) return
    if (detail[attemptId]) return
    setLoadingId(attemptId)
    try {
      const res  = await fetch(`${API_BASE}/api/admin/attempts/${attemptId}/results`, { headers: authHeaders(token) })
      const data = await res.json()
      setDetail(p => ({ ...p, [attemptId]: data }))
    } catch { /* ignore */ }
    setLoadingId(null)
  }

  async function deleteAttempt(id) {
    if (!confirm('Delete this attempt? This cannot be undone.')) return
    status('Deleting…')
    const res  = await fetch(`${API_BASE}/api/admin/attempts/${id}`, { method: 'DELETE', headers: authHeaders(token) })
    const data = await res.json()
    if (res.ok) {
      status('✅ Attempt deleted', 'ok')
      setExpanded(null)
      setAttempts(p => p.filter(a => a.id !== id))
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  const logCls = logType === 'ok' ? 'bg-green-50 text-green-700' : logType === 'error' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'

  const filtered = (attempts || []).filter(a => {
    if (!filter) return true
    const q = filter.toLowerCase()
    return a.user_name.toLowerCase().includes(q) ||
           a.user_email.toLowerCase().includes(q) ||
           a.test_title.toLowerCase().includes(q) ||
           String(a.test_unit).toLowerCase().includes(q)
  })

  function fmt(dt) {
    if (!dt) return '—'
    return new Date(dt).toLocaleString('en-BD', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">User Results</h2>
        <div className="w-64">
          <Input placeholder="Filter by user, email or test…" value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
      </div>

      {log && <div className={`mb-4 text-sm px-4 py-2.5 rounded-lg ${logCls}`}>{log}</div>}

      {attempts === null && <p className="text-slate-400 text-sm animate-pulse">Loading…</p>}
      {attempts !== null && filtered.length === 0 && (
        <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
          No attempts found.
        </div>
      )}

      <div className="space-y-2">
        {filtered.map(a => {
          const isExpanded  = expanded === a.id
          const isSubmitted = a.status === 'submitted'
          const d           = detail[a.id]
          const answerMap   = d ? Object.fromEntries(d.answers.map(x => [x.question_id, x])) : {}

          return (
            <div key={a.id} className="bg-white border rounded-xl shadow-sm overflow-hidden">
              {/* Summary row */}
              <div className="flex items-center gap-3 px-5 py-4 flex-wrap">
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0">
                  {a.user_name?.[0]?.toUpperCase() || 'U'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800 text-sm">{a.user_name}</span>
                    <span className="text-xs text-slate-400">{a.user_email}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">Unit {a.test_unit}</span>
                    <span className="text-xs text-slate-600 font-medium truncate">{a.test_title}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                    <span>{fmt(a.started_at)}</span>
                    {isSubmitted && <span className="text-emerald-600 font-semibold">Score: {a.score ?? 0}</span>}
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${
                      isSubmitted ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>{isSubmitted ? 'Submitted' : 'In Progress'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {isSubmitted && (
                    <button
                      onClick={() => toggleExpand(a.id, true)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-600 hover:border-indigo-400 hover:text-indigo-700 transition-colors">
                      {isExpanded ? 'Hide Results ▲' : 'View Results ▼'}
                    </button>
                  )}
                  <button
                    onClick={() => deleteAttempt(a.id)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition-colors">
                    Delete
                  </button>
                </div>
              </div>

              {/* Expanded results */}
              {isExpanded && isSubmitted && (
                <div className="border-t bg-slate-50 px-5 py-5">
                  {loadingId === a.id && (
                    <p className="text-slate-400 text-sm animate-pulse">Loading results…</p>
                  )}
                  {d && (
                    <>
                      {/* Score summary */}
                      <div className="flex flex-wrap gap-3 mb-5">
                        {[
                          { label: 'Score',   value: d.score ?? 0,                      cls: 'bg-indigo-100 text-indigo-700' },
                          { label: 'Correct', value: d.answers.filter(x => x.is_correct).length, cls: 'bg-emerald-100 text-emerald-700' },
                          { label: 'Wrong',   value: d.answers.filter(x => x.chosen && !x.is_correct).length, cls: 'bg-red-100 text-red-700' },
                          { label: 'Skipped', value: d.questions.length - d.answers.filter(x => x.chosen).length, cls: 'bg-slate-100 text-slate-600' },
                          { label: 'Total Qs',value: d.questions.length,              cls: 'bg-slate-100 text-slate-600' },
                        ].map(s => (
                          <div key={s.label} className={`${s.cls} px-4 py-2 rounded-xl text-center min-w-[70px]`}>
                            <div className="text-xl font-extrabold">{s.value}</div>
                            <div className="text-xs font-medium mt-0.5">{s.label}</div>
                          </div>
                        ))}
                        <div className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-center min-w-[130px]">
                          <div className="text-xs font-extrabold">{fmt(d.submitted_at)}</div>
                          <div className="text-xs font-medium mt-0.5">Submitted at</div>
                        </div>
                      </div>

                      {/* Question-by-question review */}
                      <div className="space-y-3">
                        {d.questions.map((q, idx) => {
                          const ans        = answerMap[q.id]
                          const userChoice = ans?.chosen ?? null
                          const isCorrect  = ans?.is_correct ?? false
                          return (
                            <div key={q.id} className="bg-white rounded-xl border overflow-hidden">
                              <div className={`px-4 py-2 flex items-center gap-2 border-b text-xs font-semibold ${
                                isCorrect ? 'bg-emerald-50 text-emerald-700'
                                  : userChoice ? 'bg-red-50 text-red-700'
                                  : 'bg-slate-50 text-slate-500'
                              }`}>
                                <span>Q{idx + 1}</span>
                                <span className={`px-2 py-0.5 rounded-full ${
                                  isCorrect ? 'bg-emerald-200 text-emerald-800'
                                    : userChoice ? 'bg-red-200 text-red-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}>
                                  {isCorrect ? '✓ Correct' : userChoice ? '✗ Wrong' : '— Skipped'}
                                </span>
                              </div>
                              <div className="px-4 pt-3 pb-2">
                                <p className="text-sm font-medium text-slate-800 mb-3">{q.question}</p>
                                <div className="grid sm:grid-cols-2 gap-1.5">
                                  {['A','B','C','D'].map(opt => {
                                    const text = q[OPT_KEY[opt]]
                                    const isCorrOpt = q.correct === opt
                                    const isUserOpt = userChoice === opt
                                    let cls = 'border rounded-lg px-3 py-2 text-xs flex items-center gap-1.5 '
                                    if (isCorrOpt && isUserOpt) cls += 'bg-emerald-100 border-emerald-500 text-emerald-800 font-semibold'
                                    else if (isCorrOpt)         cls += 'bg-emerald-50 border-emerald-400 text-emerald-700 font-semibold'
                                    else if (isUserOpt)         cls += 'bg-red-50 border-red-400 text-red-700'
                                    else                        cls += 'border-slate-200 text-slate-600'
                                    return (
                                      <div key={opt} className={cls}>
                                        <span className="font-bold w-4 shrink-0">{opt}.</span>
                                        <span className="flex-1">{text}</span>
                                        {isCorrOpt && <span className="text-emerald-600">✓</span>}
                                        {isUserOpt && !isCorrOpt && <span className="text-red-500">✗</span>}
                                      </div>
                                    )
                                  })}
                                </div>
                                <div className="mt-2 text-xs text-slate-400">
                                  Correct: <strong>{q.correct}</strong>
                                  {userChoice && !isCorrect && <> · User: <strong className="text-red-600">{userChoice}</strong></>}
                                  {!userChoice && <> · <span className="italic">Not attempted</span></>}
                                  <span className="ml-2">(+{q.marks} / −{q.neg_marks})</span>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}


function MockTests({ token }) {
  const [tests,       setTests]       = useState(null)
  const [questions,   setQuestions]   = useState({})      // test_id → []
  const [expandedId,  setExpandedId]  = useState(null)
  const [editingId,   setEditingId]   = useState(null)    // test_id being edited
  const [editForm,    setEditForm]    = useState({})      // current edit values
  const [showCreate,  setShowCreate]  = useState(false)
  const [addingQFor,  setAddingQFor]  = useState(null)    // test_id
  const [newTest,     setNewTest]     = useState({ ...BLANK_TEST })
  const [qForm,       setQForm]       = useState({ ...BLANK_Q })
  const [log,         setLog]         = useState('')
  const [logType,     setLogType]     = useState('info')

  useEffect(() => { fetchTests() }, [])

  function status(msg, type = 'info') { setLog(msg); setLogType(type) }

  async function fetchTests() {
    const res  = await fetch(`${API_BASE}/api/mocktests`)
    const data = await res.json()
    setTests(data.mocktests || [])
  }

  async function fetchQuestions(testId) {
    const res  = await fetch(`${API_BASE}/api/admin/mocktests/${testId}/questions`, { headers: authHeaders(token) })
    const data = await res.json()
    setQuestions(prev => ({ ...prev, [testId]: Array.isArray(data) ? data : [] }))
  }

  async function createTest() {
    if (!newTest.title.trim()) return status('Title is required', 'error')
    status('Creating…')
    const res  = await fetch(`${API_BASE}/api/admin/mocktests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(newTest),
    })
    const data = await res.json()
    if (res.ok) {
      status(`✅ Created: ${data.title} (id=${data.id})`, 'ok')
      setShowCreate(false)
      setNewTest({ ...BLANK_TEST })
      fetchTests()
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  async function deleteTest(id, title) {
    if (!confirm(`Delete "${title}" AND all its questions? This cannot be undone.`)) return
    status('Deleting…')
    const res  = await fetch(`${API_BASE}/api/admin/mocktests/${id}`, { method: 'DELETE', headers: authHeaders(token) })
    const data = await res.json()
    if (res.ok) {
      status(`✅ Deleted "${title}"`, 'ok')
      setExpandedId(null)
      setEditingId(null)
      fetchTests()
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  async function saveEdit(testId) {
    status('Saving…')
    const res  = await fetch(`${API_BASE}/api/admin/mocktests/${testId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(editForm),
    })
    const data = await res.json()
    if (res.ok) {
      status('✅ Test updated', 'ok')
      setEditingId(null)
      fetchTests()
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  async function addQuestion(testId) {
    if (!qForm.question.trim() || !qForm.option_a.trim() || !qForm.option_b.trim() || !qForm.option_c.trim() || !qForm.option_d.trim())
      return status('All question fields are required', 'error')
    status('Saving question…')
    const res  = await fetch(`${API_BASE}/api/admin/mocktests/${testId}/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders(token) },
      body: JSON.stringify(qForm),
    })
    const data = await res.json()
    if (res.ok) {
      status('✅ Question added', 'ok')
      setQForm({ ...BLANK_Q })
      setAddingQFor(null)
      fetchQuestions(testId)
      fetchTests()
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  async function deleteQuestion(testId, qId) {
    if (!confirm('Delete this question?')) return
    const res  = await fetch(`${API_BASE}/api/admin/questions/${qId}`, { method: 'DELETE', headers: authHeaders(token) })
    const data = await res.json()
    if (res.ok) {
      status('✅ Question deleted', 'ok')
      fetchQuestions(testId)
      fetchTests()
    } else {
      status(`❌ ${data.detail}`, 'error')
    }
  }

  async function toggleExpand(testId) {
    if (expandedId === testId) {
      setExpandedId(null)
      setAddingQFor(null)
    } else {
      setExpandedId(testId)
      setEditingId(null)
      setAddingQFor(null)
      setQForm({ ...BLANK_Q })
      await fetchQuestions(testId)
    }
  }

  function startEdit(t) {
    setEditingId(t.id)
    setExpandedId(null)
    setEditForm({ title: t.title, unit: t.unit, year: t.year, duration_mins: t.duration_mins, total_marks: t.total_marks })
  }

  const logCls = logType === 'ok' ? 'bg-green-50 text-green-700' : logType === 'error' ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-600'

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Mock Tests</h2>
        <Button onClick={() => { setShowCreate(o => !o); setLog('') }}>
          {showCreate ? '✕ Cancel' : '+ Create Test'}
        </Button>
      </div>

      {log && <div className={`mb-4 text-sm px-4 py-2.5 rounded-lg ${logCls}`}>{log}</div>}

      {/* ── Create Test Form ─────────────────────────────────────────── */}
      {showCreate && (
        <div className="bg-white border rounded-xl p-6 mb-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">New Mock Test</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs text-slate-500 mb-1 block">Title *</label>
              <Input placeholder="e.g. A Unit 2025-26"
                value={newTest.title}
                onChange={e => setNewTest(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Unit</label>
              <select value={newTest.unit}
                onChange={e => setNewTest(p => ({ ...p, unit: e.target.value }))}
                className="w-full p-2 border rounded text-sm">
                {['A', 'B', 'C', 'D'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Year</label>
              <Input type="number" value={newTest.year}
                onChange={e => setNewTest(p => ({ ...p, year: +e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Duration (mins)</label>
              <Input type="number" value={newTest.duration_mins}
                onChange={e => setNewTest(p => ({ ...p, duration_mins: +e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Total Marks</label>
              <Input type="number" value={newTest.total_marks}
                onChange={e => setNewTest(p => ({ ...p, total_marks: +e.target.value }))} />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={createTest}>Create Test</Button>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {/* ── Tests List ───────────────────────────────────────────────── */}
      <div className="space-y-3">
        {tests === null && <p className="text-slate-400 text-sm animate-pulse">Loading…</p>}
        {tests?.length === 0 && (
          <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
            No mock tests yet. Click "+ Create Test" to add one.
          </div>
        )}
        {tests?.map(t => (
          <div key={t.id} className="bg-white border rounded-xl shadow-sm overflow-hidden">
            {/* Test row */}
            <div className="flex items-center justify-between px-5 py-4 gap-4">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700">Unit {t.unit}</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">{t.year}</span>
                <span className="font-semibold text-slate-800 truncate">{t.title}</span>
                <span className="text-xs text-slate-400 whitespace-nowrap">{t.duration_mins} mins · {t.total_questions ?? 0} Qs</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button variant="ghost" onClick={() => toggleExpand(t.id)}>
                  {expandedId === t.id ? 'Collapse ▲' : 'Questions ▼'}
                </Button>
                <Button variant="ghost" onClick={() => editingId === t.id ? setEditingId(null) : startEdit(t)}>
                  {editingId === t.id ? '✕ Cancel Edit' : 'Edit'}
                </Button>
                <Button variant="ghost" className="text-red-600 hover:bg-red-50"
                  onClick={() => deleteTest(t.id, t.title)}>Delete</Button>
              </div>
            </div>

            {/* ── Inline Edit Form ─────────────────────────────────── */}
            {editingId === t.id && (
              <div className="border-t bg-indigo-50 px-5 py-5">
                <h4 className="font-semibold text-sm text-slate-700 mb-3">Edit Test</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-500 mb-1 block">Title</label>
                    <Input value={editForm.title}
                      onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Unit</label>
                    <select value={editForm.unit}
                      onChange={e => setEditForm(p => ({ ...p, unit: e.target.value }))}
                      className="w-full p-2 border rounded text-sm bg-white">
                      {['A','B','C','D'].map(u => <option key={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Year</label>
                    <Input type="number" value={editForm.year}
                      onChange={e => setEditForm(p => ({ ...p, year: +e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Duration (mins)</label>
                    <Input type="number" value={editForm.duration_mins}
                      onChange={e => setEditForm(p => ({ ...p, duration_mins: +e.target.value }))} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Total Marks</label>
                    <Input type="number" value={editForm.total_marks}
                      onChange={e => setEditForm(p => ({ ...p, total_marks: +e.target.value }))} />
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => saveEdit(t.id)}>Save Changes</Button>
                  <Button variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            )}

            {/* Expanded panel */}
            {expandedId === t.id && (
              <div className="border-t bg-slate-50 px-5 py-5">
                {/* Add question toggle */}
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-slate-600">
                    Questions ({(questions[t.id] || []).length})
                  </p>
                  <Button onClick={() => {
                    setAddingQFor(addingQFor === t.id ? null : t.id)
                    setQForm({ ...BLANK_Q })
                  }}>
                    {addingQFor === t.id ? '✕ Cancel' : '+ Add Question'}
                  </Button>
                </div>

                {/* Add Question Form */}
                {addingQFor === t.id && (
                  <div className="bg-white border rounded-xl p-5 mb-4 shadow-sm">
                    <h4 className="font-semibold text-sm text-slate-700 mb-3">New Question</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-slate-500 mb-1 block">Question text *</label>
                        <textarea rows={3} placeholder="Enter the question…"
                          className="w-full p-2 border rounded text-sm resize-none"
                          value={qForm.question}
                          onChange={e => setQForm(p => ({ ...p, question: e.target.value }))} />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {['a', 'b', 'c', 'd'].map(opt => (
                          <div key={opt}>
                            <label className="text-xs text-slate-500 mb-1 block">Option {opt.toUpperCase()} *</label>
                            <Input placeholder={`Option ${opt.toUpperCase()}`}
                              value={qForm[`option_${opt}`]}
                              onChange={e => setQForm(p => ({ ...p, [`option_${opt}`]: e.target.value }))} />
                          </div>
                        ))}
                      </div>
                      <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Correct Answer</label>
                          <select value={qForm.correct}
                            onChange={e => setQForm(p => ({ ...p, correct: e.target.value }))}
                            className="w-full p-2 border rounded text-sm">
                            {['A', 'B', 'C', 'D'].map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Marks (+)</label>
                          <Input type="number" min="1" value={qForm.marks}
                            onChange={e => setQForm(p => ({ ...p, marks: +e.target.value }))} />
                        </div>
                        <div>
                          <label className="text-xs text-slate-500 mb-1 block">Negative Marks (−)</label>
                          <Input type="number" step="0.01" min="0" value={qForm.neg_marks}
                            onChange={e => setQForm(p => ({ ...p, neg_marks: +e.target.value }))} />
                        </div>
                      </div>
                      <Button onClick={() => addQuestion(t.id)}>Save Question</Button>
                    </div>
                  </div>
                )}

                {/* Question list */}
                {(questions[t.id] || []).length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">No questions yet — add one above.</p>
                ) : (
                  <div className="space-y-2">
                    {(questions[t.id] || []).map((q, i) => (
                      <div key={q.id}
                        className="flex items-start justify-between gap-4 bg-white border rounded-lg px-4 py-3 text-sm">
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-slate-400 mr-1.5">Q{i + 1}.</span>
                          <span className="text-slate-800">{q.question}</span>
                          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                            {['a', 'b', 'c', 'd'].map(opt => (
                              <span key={opt}
                                className={`px-2 py-0.5 rounded border ${q.correct === opt.toUpperCase()
                                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700 font-semibold'
                                  : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                                {opt.toUpperCase()}: {q[`option_${opt}`]}
                              </span>
                            ))}
                            <span className="px-2 py-0.5 rounded border bg-slate-100 text-slate-500">
                              +{q.marks} / −{q.neg_marks}
                            </span>
                          </div>
                        </div>
                        <button onClick={() => deleteQuestion(t.id, q.id)}
                          className="shrink-0 text-xs text-red-500 hover:text-red-700 hover:underline mt-0.5">
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── MAIN ADMIN ───────────────────────────────────────────────────────────────
export default function Admin() {
  const { auth } = useAuth()
  const [active, setActive] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [stats, setStats] = useState({ docs: '—', chunks: '—', users: '—', tests: '—' })

  useEffect(() => {
    // Fetch stats for dashboard
    Promise.all([
      fetch(`${API_BASE}/api/admin/docs`, { headers: authHeaders(auth?.access_token) }).then(r => r.json()).catch(() => ({})),
      fetch(`${API_BASE}/api/admin/users`, { headers: authHeaders(auth?.access_token) }).then(r => r.json()).catch(() => []),
      fetch(`${API_BASE}/api/mocktests`).then(r => r.json()).catch(() => ({})),
    ]).then(([docs, users, mt]) => {
      const totalChunks = docs.indexed_counts ? Object.values(docs.indexed_counts).reduce((a, b) => a + b, 0) : '—'
      setStats({
        docs: (docs.files || []).length,
        chunks: totalChunks,
        users: Array.isArray(users) ? users.length : '—',
        tests: (mt.mocktests || []).length,
      })
    })
  }, [])

  const token = auth?.access_token

  return (
    <div className="flex min-h-screen overflow-hidden bg-slate-50">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-56' : 'w-14'} transition-all duration-200 bg-slate-900 text-white flex flex-col flex-shrink-0`}>
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
          {sidebarOpen && <span className="font-bold text-sm tracking-wide">Admin Panel</span>}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="text-slate-400 hover:text-white transition-colors ml-auto"
            title="Toggle sidebar"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3">
          {NAV.map(n => (
            <button
              key={n.id}
              onClick={() => setActive(n.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors
                ${active === n.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
              title={!sidebarOpen ? n.label : undefined}
            >
              <span className="text-base flex-shrink-0">{n.icon}</span>
              {sidebarOpen && <span>{n.label}</span>}
            </button>
          ))}
        </nav>

        {/* User info */}
        {sidebarOpen && auth && (
          <div className="px-4 py-3 border-t border-slate-700 text-xs text-slate-400">
            Logged in as<br />
            <span className="text-white font-medium">{auth.name}</span>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-slate-50 p-8 overflow-auto">
        {active === 'dashboard' && <Dashboard stats={stats} />}
        {active === 'documents'  && <Documents token={token} />}
        {active === 'search'     && <SearchIndex token={token} />}
        {active === 'users'      && <Users token={token} />}
        {active === 'mocktests'  && <MockTests token={token} />}
        {active === 'results'    && <UserResults token={token} />}
      </main>
    </div>
  )
}

