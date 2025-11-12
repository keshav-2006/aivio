'use client'
import ProfileInterviewSetup from '@/components/ProfileInterviewSetup'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <ProfileInterviewSetup />
      </div>
    </ProtectedRoute>
  )
}

export default page