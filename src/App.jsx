import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import ChatPage from './pages/ChatPage'
import CareerGuidance from './pages/CareerGuidance'
import Deadlines from './pages/Deadlines'
import CutMarks from './pages/CutMarks'
import MockTest from './pages/MockTest'
import QuizPage from './pages/QuizPage'
import Progress from './pages/Progress'
import Contact from './pages/Contact'
import Admin from './pages/Admin'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App(){
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Admin — full-screen, no shared navbar */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <Admin/>
            </ProtectedRoute>
          } />

          {/* All other pages share the Layout navbar */}
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/chat" element={<ChatPage/>} />
                <Route path="/career" element={<CareerGuidance/>} />
                <Route path="/deadlines" element={<Deadlines/>} />
                <Route path="/cutmarks" element={<CutMarks/>} />
                <Route path="/mocktest" element={<MockTest/>} />
                <Route path="/quiz/:attemptId" element={<ProtectedRoute><QuizPage/></ProtectedRoute>} />
                <Route path="/progress" element={<ProtectedRoute><Progress/></ProtectedRoute>} />
                <Route path="/contact" element={<Contact/>} />
                <Route path="/login" element={<Login/>} />
                <Route path="/register" element={<Register/>} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
