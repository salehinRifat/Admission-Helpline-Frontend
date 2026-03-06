import React, {useEffect, useMemo, useState} from 'react'
import { motion } from 'framer-motion'
import { Button, Input } from '../components/ui'
import API_BASE from '../config'

function daysLeft(dateStr){
  const d = new Date(dateStr)
  const diff = Math.ceil((d - new Date())/(1000*60*60*24))
  return diff
}

export default function Deadlines(){
  const [data, setData] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(()=>{
    fetch(`${API_BASE}/api/deadlines`).then(r=>r.json()).then(setData).catch(()=>setData(null))
  },[])

  const items = useMemo(()=>{
    if(!data) return []
    return (data.deadlines||[]).map(d=>({
      ...d,
      days: daysLeft(d.due)
    })).filter(d=>{
      if(!query) return true
      const q = query.toLowerCase()
      return d.unit.toLowerCase().includes(q)
    }).sort((a,b)=>a.days - b.days)
  },[data, query])

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-6 items-center mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Unit exam deadlines & reminders</h1>
          <p className="mt-4 text-slate-600">Track upcoming unit wise application deadlines for major universities and set reminders.</p>
        </div>
        <div className="flex justify-end">
          <div className="w-full max-w-sm">
            <Input placeholder="Search unit or university..." value={query} onChange={e=>setQuery(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {items.length===0 && <div className="text-slate-500">No upcoming deadlines.</div>}
        {items.map(item=> (
          <motion.div key={item.id} initial={{opacity:0, y:6}} animate={{opacity:1, y:0}} className="p-4 rounded-xl bg-white shadow-sm flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-800">{item.university || item.unit_code || 'U'}</div>
                <div>
                  <div className="text-lg font-semibold">{item.unit}</div>
                  <div className="text-sm text-slate-500">Due: {item.due} · <span className="text-slate-400">{item.university}</span></div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-sm font-semibold ${item.days<=0? 'bg-red-50 text-red-600' : 'bg-gradient-to-r from-primary to-teal-500 text-white'}`}>
                {item.days<=0 ? 'Due' : `${item.days}d`}
              </div>
              <div className="mt-3">
                <Button variant="ghost" onClick={()=>alert(`Reminder set for ${item.unit} (stub)`)}>Set Reminder</Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
