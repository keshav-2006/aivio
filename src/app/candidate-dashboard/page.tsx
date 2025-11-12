'use client'
import CandidateDashboard from '@/components/CandidateDashboard'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute requiredRole="candidate">
      <div>
          <CandidateDashboard />
      </div>
    </ProtectedRoute>
  )
}

export default page