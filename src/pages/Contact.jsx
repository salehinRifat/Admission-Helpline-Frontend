import React, {useEffect, useState} from 'react'
import { Input, Button } from '../components/ui'
import API_BASE from '../config'

export default function Contact(){
  const [data, setData] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  useEffect(()=>{
    fetch(`${API_BASE}/api/contact`).then(r=>r.json()).then(setData).catch(()=>setData(null))
  },[])

  function sendMessage(){
    // stub: replace with a backend endpoint to receive messages
    alert(`Message sent (stub): ${name} <${email}>: ${message}`)
    setName(''); setEmail(''); setMessage('')
  }

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-2xl font-semibold">Contact</h2>
          <div className="text-slate-600 mt-2">Reach out for help or feedback. Contact details are shown here.</div>
          {!data && <p className="text-slate-500 mt-3">Loading...</p>}
          {data?.contact && (
            <div className="mt-4 text-slate-700 space-y-2">
              <div>Email: <a className="text-sky-600 hover:underline" href={`mailto:${data.contact.email}`}>{data.contact.email}</a></div>
              <div>Phone: <a className="text-sky-600 hover:underline" href={`tel:${data.contact.phone}`}>{data.contact.phone}</a></div>
              <div>Address: {data.contact.address}</div>
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold">Send us a message</h3>
          <div className="mt-3 space-y-3">
            <Input placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
            <Input placeholder="Your email" value={email} onChange={e=>setEmail(e.target.value)} />
            <textarea rows={5} className="w-full p-3 border rounded" placeholder="Message" value={message} onChange={e=>setMessage(e.target.value)} />
            <div className="flex gap-2">
              <Button onClick={sendMessage}>Send Message</Button>
              <Button variant="ghost" onClick={()=>{setName(''); setEmail(''); setMessage('')}}>Clear</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
