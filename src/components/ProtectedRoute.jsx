import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// requiredRole: 'admin' | 'user' | undefined (any logged-in user)
export default function ProtectedRoute({ children, requiredRole }) {
  const { auth } = useAuth()

  if (!auth) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && auth.role !== requiredRole) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
        <p className="text-slate-500">You don't have permission to view this page.</p>
      </div>
    )
  }

  return children
}
