'use client'
import DomainInterviewSetup1 from '@/components/DomainInterviewSetup1'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
        <DomainInterviewSetup1 />
      </div>
    </ProtectedRoute>
  )
}

export default page