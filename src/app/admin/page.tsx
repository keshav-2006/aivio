'use client'
import AdminDashboard from '@/components/AdminDashboard'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute requiredRole="admin">
      <div>
          <AdminDashboard />
      </div>
    </ProtectedRoute>
  )
}

export default page