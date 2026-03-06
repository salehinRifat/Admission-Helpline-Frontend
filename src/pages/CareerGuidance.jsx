import React, {useEffect, useState, useMemo} from 'react'
import { Button, Input } from '../components/ui'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import carrerImg from '../../public/assets/career.jpg' // make sure to place the image at this path or update accordingly
import API_BASE from '../config'

export default function CareerGuidance(){
  const [data, setData] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  useEffect(()=>{
    fetch(`${API_BASE}/api/career`).then(r=>r.json()).then(setData).catch(()=>setData(null))
  },[])

  const categories = useMemo(()=>['All', ...(data?.categories || [])], [data])

  const filtered = useMemo(()=>{
    if(!data) return []
    return data.articles.filter(a=>{
      if(category !== 'All' && a.category !== category) return false
      if(!query) return true
      const q = query.toLowerCase()
      return a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q) || (a.tags||[]).some(t=>t.includes(q))
    })
  },[data, query, category])

  return (
    <div>
      {/* Hero */}
      <div className="grid md:grid-cols-2 gap-6 items-center mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Career guidance, reimagined for students</h1>
          <p className="mt-4 text-slate-600">Practical advice, tailored pathways, and step-by-step plans to help you choose majors, prepare for exams, and plan your career.</p>
          <div className="mt-6 flex gap-3">
            <Button className="bg-gradient-to-r from-primary to-teal-500">Get guidance</Button>
            <Button variant="ghost" onClick={()=>window.location.href='/deadlines'}>See deadlines</Button>
          </div>
        </div>
        <div className="hidden md:block">
          <img src={carrerImg} alt="Students illustration" className="w-full h-56 object-cover rounded-sm border border-slate-200" />
        </div>
      </div>

      {/* Search + categories */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold">Articles & Resources</h2>
          <div className="text-slate-600">Browse curated guidance and tools to support your application journey.</div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Input placeholder="Search articles or tags..." value={query} onChange={e=>setQuery(e.target.value)} />
          <Button variant="ghost" onClick={()=>setQuery('')}>Clear</Button>
        </div>
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {categories.map(cat=> (
          <button key={cat} onClick={()=>setCategory(cat)} className={`px-3 py-1 rounded-full text-sm border ${category===cat? 'bg-primary text-white border-primary' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {filtered.length===0 && <div className="text-slate-500">No matching articles.</div>}
        {filtered.map(a=> (
          <motion.article key={a.id} initial={{opacity:0, y:6}} animate={{opacity:1, y:0}} className="p-6 rounded-xl bg-white border border-slate-200 hover:border-slate-400 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-semibold">{a.title}</h3>
                <div className="text-sm text-slate-500 mt-1">{a.category}</div>
              </div>
              <div className="text-sm text-slate-500">{a.read_time || ''}</div>
            </div>
            <p className="mt-3 text-slate-700 line-clamp-3">{a.body}</p>
              <div className="mt-4 flex items-center justify-end">
                <CardActions article={a} />
              </div>
          </motion.article>
        ))}
      </div>

      <section className="mt-8">
        <h4 className="text-xl font-semibold mb-2">Helpful Resources</h4>
        <div className="grid md:grid-cols-3 gap-4">
          {data?.resources?.map(r=> (
            <div key={r.id} className="p-4 rounded-lg bg-slate-50 border">
              <a className="text-slate-800 font-medium hover:underline" href={r.url}>{r.title}</a>
              <div className="text-sm text-slate-600 mt-2">{r.description}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function CardActions({article}){
  const [open, setOpen] = useState(false)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [details, setDetails] = useState('')
  const [constraints, setConstraints] = useState('')

  async function submit(){
    setLoading(true)
    try{
      const payload = { tag: article.type || article.title, context: article.body, user_input: details, constraints }
      const res = await fetch(`${API_BASE}/api/career-guidance`, {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
      })
      const data = await res.json()
      setAnswer(data.answer || 'No response')
      setShowForm(false)
      setOpen(true)
    }catch(err){
      alert('Error: '+err.message)
    }finally{ setLoading(false) }
  }

  return (
    <>
      <div className="mt-3 flex items-center gap-3">
        <Button onClick={()=>setShowForm(true)} disabled={loading}>{loading ? '…' : 'Ask Guidance'}</Button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setShowForm(false)} />
          <div className="relative bg-white max-w-xl w-full mx-4 rounded-lg border border-slate-200 p-6 z-50">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Provide details & constraints</h3>
              <button className="text-slate-500" onClick={()=>setShowForm(false)} disabled={loading}>Cancel</button>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700">Additional details (background, goals, preferences)</label>
              <textarea value={details} onChange={e=>setDetails(e.target.value)} className="w-full mt-2 p-2 border rounded h-28" disabled={loading} />
            </div>
            <div className="mt-3">
              <label className="block text-sm font-medium text-slate-700">Constraints (time, budget, location, other)</label>
              <input value={constraints} onChange={e=>setConstraints(e.target.value)} className="w-full mt-2 p-2 border rounded" disabled={loading} />
            </div>
            <div className="mt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={()=>setShowForm(false)} disabled={loading}>Cancel</Button>
              <Button onClick={submit} disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-t-transparent border-slate-700 rounded-full animate-spin"/>
                    Sending…
                  </span>
                ) : 'Send'}
              </Button>
            </div>

            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 border-4 border-t-transparent border-slate-700 rounded-full animate-spin" />
                  <div className="text-sm text-slate-700">Generating guidance…</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setOpen(false)} />
          <div className="relative bg-white max-w-2xl w-full mx-4 rounded-lg border border-slate-200 p-6 z-50 overflow-auto max-h-[80vh]">
            <div className="flex justify-between items-start">
              <h3 className="text-xl font-semibold">{article.title}</h3>
              <button className="text-slate-500" onClick={()=>setOpen(false)}>Close</button>
            </div>
            <div className="mt-4 prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
