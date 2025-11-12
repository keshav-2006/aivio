'use client'
import TPODashboard from '@/components/TpoDashboard'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute requiredRole="tpo">
      <div>
          <TPODashboard />
      </div>
    </ProtectedRoute>
  )
}

export default page