'use client'
import InterviewType from '@/components/InterviewType'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <InterviewType  />
      </div>
    </ProtectedRoute>
  )
}

export default page