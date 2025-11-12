'use client'
export const dynamic = 'force-dynamic'
import ProfileBuilder from '@/components/ProfileBuilder'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <ProfileBuilder />
      </div>
    </ProtectedRoute>
  )
}

export default page