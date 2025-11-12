'use client'
export const dynamic = 'force-dynamic'
import InterviewReport from '@/components/InterviewReport'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <InterviewReport />
      </div>
    </ProtectedRoute>
  )
}

export default page