'use client'
export const dynamic = 'force-dynamic'
import StreamingInterview from '@/components/StreamingInterview'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <StreamingInterview />
      </div>
    </ProtectedRoute>
  )
}

export default page