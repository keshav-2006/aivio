"use client"
import CVBoostr from '@/components/AtsCv'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <CVBoostr />
      </div>
    </ProtectedRoute>
  )
}

export default page