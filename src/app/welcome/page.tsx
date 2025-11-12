'use client'
import Welcome from '@/components/Welcome'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <Welcome />
      </div>
    </ProtectedRoute>
  )
}

export default page