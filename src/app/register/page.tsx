'use client'
import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import RegistrationPage from '@/components/Register'
import { authStorage } from '@/lib/authStorage'

const RegisterPage = () => {
  const router = useRouter()

  useEffect(() => {
    // If user is already logged in, redirect to their dashboard
    if (authStorage.hasValidSession()) {
      const userData = authStorage.getUserData()
      if (userData?.userId && userData?.userRole) {
        router.push(`/dashboard/${userData.userRole}/${userData.userId}`)
      }
    }
  }, [router])

  return (
    <div>
        <RegistrationPage />
    </div>
  )
}

export default RegisterPage