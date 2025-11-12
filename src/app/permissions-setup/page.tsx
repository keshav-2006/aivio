'use client'
import PermissionsSetup from '@/components/PermissionsSetup'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
  return (
    <ProtectedRoute>
      <div>
          <PermissionsSetup   />
      </div>
    </ProtectedRoute>
  )
}

export default page