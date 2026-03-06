import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Button } from '../components/ui'

export default function Home(){
  return (
    <div>
      <section className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <motion.h1 initial={{opacity:0, x:-10}} animate={{opacity:1, x:0}} className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">Admission help made simple</motion.h1>
          <motion.p initial={{opacity:0, x:-6}} animate={{opacity:1, x:0}} transition={{delay:0.08}} className="mt-4 text-lg text-slate-600">Ask the chatbot about admission circulars, deadlines, cut marks, career advice and take mock tests — all in one place.</motion.p>
          <div className="mt-6 flex gap-3">
            <Link to="/chat">
              <Button>Start Chat</Button>
            </Link>
            <Link to="/mocktest">
              <Button variant="ghost">Mock Tests</Button>
            </Link>
          </div>
        </div>
        <div className="">
          <div className="w-full h-64 bg-gradient-to-tr from-sky-100 to-teal-100 rounded-lg flex items-center justify-center shadow-inner">
            <div className="text-center text-slate-700">
              <div className="text-sm uppercase tracking-wide font-semibold">Admission Helpline</div>
              <div className="text-2xl font-bold mt-2">Your admissions assistant</div>
              <div className="mt-2 text-sm">Quick answers • Deadlines • Mock tests</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h3 className="text-xl font-semibold mb-4">What you can do</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="font-semibold">Chatbot</div>
            <div className="text-sm text-slate-600">Ask about circulars, cut marks, exams and career guidance.</div>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="font-semibold">Deadlines</div>
            <div className="text-sm text-slate-600">See unit exam deadlines and schedules at a glance.</div>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="font-semibold">Mock Tests</div>
            <div className="text-sm text-slate-600">Practice with timed mock tests to prepare better.</div>
          </div>
        </div>
      </section>
    </div>
  )
}
