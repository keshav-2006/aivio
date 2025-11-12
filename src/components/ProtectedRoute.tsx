'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { authStorage } from '@/lib/authStorage'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: string | string[]
}

/**
 * ProtectedRoute Component
 * Wraps any page component to ensure the user is authenticated
 * Redirects to /login if user is not authenticated
 * Optionally checks for specific user roles
 */
export default function ProtectedRoute({ 
  children, 
  requiredRole 
}: ProtectedRouteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      // Check if user has valid session
      const hasSession = authStorage.hasValidSession()
      
      if (!hasSession) {
        // Store the attempted URL to redirect back after login
        sessionStorage.setItem('redirectAfterLogin', pathname)
        router.push('/login')
        return
      }

      // If role is required, check if user has the correct role
      if (requiredRole) {
        const userData = authStorage.getUserData()
        const userRole = userData?.userRole

        if (!userRole) {
          sessionStorage.setItem('redirectAfterLogin', pathname)
          router.push('/login')
          return
        }

        // Check if user has the required role
        const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
        if (!roles.includes(userRole)) {
          // User doesn't have required role, redirect to their dashboard
          const userId = userData?.userId
          router.push(`/dashboard/${userRole}/${userId}`)
          return
        }
      }

      setIsAuthenticated(true)
      setIsLoading(false)
    }

    checkAuth()
  }, [router, pathname, requiredRole])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
          <p className="mt-4 text-gray-300">Verifying authentication...</p>
        </div>
      </div>
    )
  }

  // Only render children if authenticated
  return isAuthenticated ? <>{children}</> : null
}

