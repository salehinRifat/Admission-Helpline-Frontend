import React, {useState, useRef, useEffect} from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { FiSend } from 'react-icons/fi'
import { motion, AnimatePresence } from 'framer-motion'
import API_BASE from '../config'

export default function Chat(){
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const listRef = useRef(null)
  const typingIntervalRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(()=>{
    if(listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  },[messages])

  useEffect(()=>{
    mountedRef.current = true
    return ()=>{
      mountedRef.current = false
      if(typingIntervalRef.current) clearInterval(typingIntervalRef.current)
    }
  },[])

  async function send(){
    if(!input.trim()) return
    const userMsg = {role:'user', text: input}
    setMessages(m=>[...m, userMsg])
    setInput('')
    setLoading(true)

    try{
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({message: userMsg.text})
      })
      const data = await res.json()
      // prefer structured `answer` field; fall back to older `reply`
      const assistantText = data.answer || data.reply || 'No reply from server.'
      // animate assistant reply character-by-character
      animateAssistantReply(assistantText)
    }catch(err){
      animateAssistantReply('Service error. Please try later.')
    }finally{ setLoading(false) }
  }

  function animateAssistantReply(fullText){
    // clear any existing animation
    if(typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current)
      typingIntervalRef.current = null
    }

    // append an empty assistant message placeholder
    setMessages(prev=>[...prev, {role:'assistant', text: ''}])

    let idx = 0
    const speed = 18 // ms per character; adjust for desired speed
    typingIntervalRef.current = setInterval(()=>{
      if(!mountedRef.current) return
      idx += 1
      setMessages(prev=>{
        const copy = [...prev]
        // update last message
        const last = copy[copy.length-1]
        if(last && last.role === 'assistant'){
          last.text = fullText.slice(0, idx)
        }
        return copy
      })
      if(idx >= fullText.length){
        clearInterval(typingIntervalRef.current)
        typingIntervalRef.current = null
      }
    }, speed)
  }

  return (
    <div>
      <div ref={listRef} className="h-[500px] overflow-auto p-4 border rounded mb-3 bg-slate-50">
        {messages.length===0 && <div className="text-sm text-slate-400">Ask about admission circulars, deadlines, cut marks...</div>}
        <div className="flex flex-col gap-3 mt-2">
          <AnimatePresence initial={false}>
            {messages.map((m,i)=>(
              <motion.div key={i} initial={{opacity:0, y:6}} animate={{opacity:1, y:0}} exit={{opacity:0}} className={`max-w-[80%] ${m.role==='user' ? 'self-end text-right' : 'self-start'}`}>
                <div className={`inline-block px-4 py-2 rounded-lg ${m.role==='user' ? 'bg-gradient-to-r from-primary to-teal-500 text-white' : 'bg-white border text-slate-800'}`}>
                  {m.role === 'user' ? (
                    m.text
                  ) : (
                    <div className="prose max-w-none text-slate-800">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {loading && (
              <motion.div initial={{opacity:0, scale:0.98}} animate={{opacity:1, scale:1}} exit={{opacity:0}} className="self-start inline-flex items-center gap-2">
                <div className="w-12 h-8 flex items-center justify-center bg-white border rounded-lg">
                  <div className="flex items-center gap-1 px-2">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse inline-block" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse inline-block" style={{animationDelay:'120ms'}} />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-pulse inline-block" style={{animationDelay:'240ms'}} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter' && send()} className="flex-1 border rounded px-3 py-2" placeholder="Type your question..." />
        <button onClick={send} disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded">
          {loading ? '…' : <><FiSend/> Send</>}
        </button>
      </div>
    </div>
  )
}
