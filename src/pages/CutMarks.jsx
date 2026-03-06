import React, {useEffect, useMemo, useState} from 'react'
import { motion } from 'framer-motion'
import { Input, Button } from '../components/ui'
import API_BASE from '../config'

export default function CutMarks(){
  const [data, setData] = useState(null)
  const [query, setQuery] = useState('')
  const [selectedUniversity, setSelectedUniversity] = useState('All')
  const [selectedUnit, setSelectedUnit] = useState('All')
  const [selectedShift, setSelectedShift] = useState('All')
  const [selectedGender, setSelectedGender] = useState('All')

  useEffect(()=>{
    fetch(`${API_BASE}/api/cutmarks`).then(r=>r.json()).then(setData).catch(()=>setData(null))
  },[])

  // Build dependent lists
  const { units, universities, unitToUnis, uniToUnits, shifts } = useMemo(()=>{
    if(!data) return { units: ['All'], universities: ['All'], unitToUnis: {}, uniToUnits: {}, shifts: ['All'] }
    const items = data.cutmarks || []
     const shiftSet = new Set()
    const unitSet = new Set()
    const uniSet = new Set()
    const uToU = {}
    const uniToU = {}
    for(const c of items){
       const sh = c.shift !== undefined ? String(c.shift) : ''
       if(sh) shiftSet.add(sh)
      const uni = c.university || c.univ || ''
      const unit = c.unit || c.unit_code || c.program || ''
      if(uni) uniSet.add(uni)
      if(unit) unitSet.add(unit)
      if(unit){
        uToU[unit] = uToU[unit] || new Set()
        if(uni) uToU[unit].add(uni)
      }
      if(uni){
        uniToU[uni] = uniToU[uni] || new Set()
        if(unit) uniToU[uni].add(unit)
      }
    }
    const unitArr = ['All', ...Array.from(unitSet).sort()]
    const uniArr = ['All', ...Array.from(uniSet).sort()]
    const shiftArr = ['All', ...Array.from(shiftSet).sort((a,b)=>Number(a)-Number(b))]
    const unitToUnis = {}
    for(const k of Object.keys(uToU)) unitToUnis[k] = Array.from(uToU[k]).sort()
    const uniToUnits = {}
    for(const k of Object.keys(uniToU)) uniToUnits[k] = Array.from(uniToU[k]).sort()
     return { units: unitArr, universities: uniArr, unitToUnis, uniToUnits, shifts: shiftArr }
  },[data])

  const list = useMemo(()=>{
    if(!data) return []
    return (data.cutmarks||[]).filter(c=>{
      const uni = c.university || c.univ || ''
      const unit = c.unit || c.unit_code || c.program || ''
       const sh = c.shift !== undefined ? String(c.shift) : ''
      if(selectedUniversity && selectedUniversity !== 'All' && uni !== selectedUniversity) return false
      if(selectedUnit && selectedUnit !== 'All' && unit !== selectedUnit) return false
       if(selectedShift && selectedShift !== 'All' && sh !== selectedShift) return false
      if(selectedGender && selectedGender !== 'All' && (c.gender || '') !== selectedGender) return false
      if(!query) return true
      const q = query.toLowerCase()
      return String(c.year).includes(q) || (String(c.program||'') + ' ' + String(unit) + ' ' + String(uni)).toLowerCase().includes(q)
    }).sort((a,b)=>{
      const ay = a.year || 0, by = b.year || 0
      return by - ay
    })
  },[data, query, selectedUniversity, selectedUnit, selectedShift, selectedGender])

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-6 items-center mb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">Last Merit and Cut Marks</h1>
          <p className="mt-4 text-slate-600">View historical cut marks by university and unit. Select filters to narrow results.</p>
        </div>
          <div className="flex gap-3 w-full md:justify-end md:items-center">
          <div className="w-48 flex flex-col">
            <label className="text-xs text-slate-500 mb-1">Search</label>
            <Input placeholder="program, unit, university or year" value={query} onChange={e=>setQuery(e.target.value)} />
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-slate-500 mb-1">Unit</label>
            <select value={selectedUnit} onChange={e=>{
              const val = e.target.value
              setSelectedUnit(val)
              if(val !== 'All'){
                const allowed = unitToUnis[val] || []
                if(allowed.length === 1) setSelectedUniversity(allowed[0])
                else if(allowed.length === 0) setSelectedUniversity('All')
                else if(!allowed.includes(selectedUniversity)) setSelectedUniversity('All')
              }
            }} className="p-2 border rounded">
            {units.map(u=> <option key={u} value={u}>{u}</option>)}
          </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-slate-500 mb-1">Shift</label>
            <select value={selectedShift} onChange={e=>{
                const val = e.target.value
                setSelectedShift(val)
              }} className="p-2 border rounded">
              {shifts.map(s=> <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-slate-500 mb-1">Gender</label>
            <select value={selectedGender} onChange={e=>setSelectedGender(e.target.value)} className="p-2 border rounded">
              {['All','Male','Female'].map(g=><option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs text-slate-500 mb-1">University</label>
            <select value={selectedUniversity} onChange={e=>{
              const val = e.target.value
              setSelectedUniversity(val)
              if(val !== 'All'){
                const allowed = uniToUnits[val] || []
                if(allowed.length === 1) setSelectedUnit(allowed[0])
                else if(allowed.length === 0) setSelectedUnit('All')
                else if(!allowed.includes(selectedUnit)) setSelectedUnit('All')
              }
            }} className="p-2 border rounded">
            {universities.map(u=> <option key={u} value={u}>{u}</option>)}
          </select>
          </div>

          <Button variant="ghost" onClick={()=>{ setQuery(''); setSelectedUniversity('All'); setSelectedUnit('All'); setSelectedShift('All'); setSelectedGender('All'); }}>Clear</Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="mb-3 text-sm font-medium text-slate-700">Cut Marks</div>
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="text-left text-sm text-slate-600">
              <th className="pb-2">Year</th>
              <th className="pb-2">Program / Unit</th>
              <th className="pb-2">Last Merit/Mark</th>
              <th className="pb-2">University</th>
              <th className="pb-2">Gender</th>
            </tr>
          </thead>
          <tbody>
            {list.length===0 && (
              <tr>
                <td colSpan={4} className="py-4 text-slate-500">No cut mark records found.</td>
              </tr>
            )}
            {list.map((c, idx)=> (
              <motion.tr key={(c.year||'') + '-' + (c.program||'') + '-' + idx} initial={{opacity:0}} animate={{opacity:1}} className="bg-white border-t">
                <td className="py-3 font-medium">{c.year}</td>
                <td className="py-3">{c.program || c.unit || c.unit_code || ''}</td>
                <td className="py-3">{c.cut_mark}</td>
                <td className="py-3">{c.university || c.univ || ''}</td>
                <td className="py-3">
                  {c.gender && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.gender === 'Male' ? 'bg-sky-100 text-sky-700' : 'bg-pink-100 text-pink-700'}`}>{c.gender}</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
