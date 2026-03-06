import React, { useRef, useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from './ui'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'

export default function Layout({children}){
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const [dropOpen, setDropOpen] = useState(false)
  const dropRef = useRef(null)

  function handleLogout(){
    setDropOpen(false)
    logout()
    navigate('/login')
  }

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="site-header">
        <div className="container-max px-6">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-4">
              <Link to="/" className="brand">
                <div className="brand-badge bg-gradient-to-r from-primary to-teal-500">AH</div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">Admission Helpline</div>
                  <div className="text-sm muted">University admission guidance &amp; deadlines</div>
                </div>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
                 <Link to="/chat">
                <Button className="bg-gradient-to-r from-primary to-teal-500">Chat</Button>
              </Link>
                <Link to="/career" className="hover:text-slate-900">Career</Link>
                <Link to="/deadlines" className="hover:text-slate-900">Deadlines</Link>
                <Link to="/cutmarks" className="hover:text-slate-900">Cut Marks</Link>
                <Link to="/mocktest" className="hover:text-slate-900">Mock Test</Link>
                <Link to="/contact" className="hover:text-slate-900">Contact</Link>
              </div>

              {auth ? (
                <div className="relative" ref={dropRef}>
                  {/* Trigger button */}
                  <button
                    onClick={() => setDropOpen(o => !o)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg
                               border border-slate-200 hover:border-slate-300
                               hover:bg-slate-50 transition-colors text-sm"
                  >
                    {/* Avatar circle */}
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700
                                     flex items-center justify-center text-xs font-bold shrink-0">
                      {auth.name?.[0]?.toUpperCase() || 'U'}
                    </span>
                    <span className="hidden md:block font-medium text-slate-700 max-w-[120px] truncate">
                      {auth.name}
                    </span>
                    {auth.role === 'admin' && (
                      <span className="hidden md:inline px-1.5 py-0.5 text-xs rounded
                                       bg-indigo-100 text-indigo-700 font-semibold">
                        Admin
                      </span>
                    )}
                    {/* Chevron */}
                    <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      dropOpen ? 'rotate-180' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </button>

                  {/* Dropdown menu */}
                  {dropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200
                                 bg-white z-50 overflow-hidden"
                    >
                      {/* Header */}
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-800 truncate">{auth.name}</p>
                        <p className="text-[11px] text-slate-400 truncate capitalize">{auth.role}</p>
                      </div>

                      {/* Items */}
                      <div className="py-1">
                        <Link
                          to="/progress"
                          onClick={() => setDropOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700
                                     hover:bg-slate-50 transition-colors"
                        >
                          <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round"
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          My Progress
                        </Link>

                        {auth.role === 'admin' && (
                          <Link
                            to="/admin"
                            onClick={() => setDropOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-indigo-600
                                       hover:bg-indigo-50 transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                              stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round"
                                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Admin Panel
                          </Link>
                        )}

                        <div className="my-1 border-t border-slate-100" />

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm
                                     text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24"
                            stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round"
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login">
                    <Button variant="ghost">Login</Button>
                  </Link>
                  <Link to="/register">
                    <Button>Register</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="container-max px-6 py-12">
        <motion.div initial={{opacity:0, y:6}} animate={{opacity:1, y:0}} transition={{duration:0.35}} className="card">
          {children}
        </motion.div>
      </main>

      <footer className="border-t py-6">
        <div className="container-max px-6 flex justify-between items-center">
          <div className="text-sm text-slate-600">&copy; {new Date().getFullYear()} Admission Helpline</div>
          <div className="text-sm text-slate-600">Built with care</div>
        </div>
      </footer>
    </div>
  )
}
