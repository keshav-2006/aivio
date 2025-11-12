'use client'
import RecruiterDashboard from '@/components/RecruiterDashboard'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute requiredRole="recruiter">
      <div>
          <RecruiterDashboard />
      </div>
    </ProtectedRoute>
  )
}

export default page