'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation' // Changed this
import { Briefcase } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

type ResetStatus = 'loading' | 'ready' | 'success' | 'error'

interface AuthUser {
  _id: string
  role: string
  email?: string
  username?: string
  name?: string
}

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams() // Changed this
  const token = searchParams.get('token') // Get token from query params

  // Debug logging
  useEffect(() => {
    console.log('🔍 [Reset Password] Page loaded', {
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 10) + '...' : 'none',
      fullPath: typeof window !== 'undefined' ? window.location.href : 'server',
    })
  }, [token])

  const [status, setStatus] = useState<ResetStatus>('loading')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        console.error('❌ [Reset Password] No token found in URL')
        setStatus('error')
        setError('Missing password reset token. Please check the link in your email.')
        return
      }

      console.log('🔍 [Reset Password] Validating token:', token.substring(0, 10) + '...')

      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_NODE_URL
        if (!backendUrl) {
          console.error('❌ [Reset Password] Backend URL not configured')
          setStatus('error')
          setError('Server configuration error. Please contact support.')
          return
        }

        // Option A: Just validate the token exists (simpler)
        setEmail('') // We'll get the email from the backend on submit
        setStatus('ready')
        console.log('✅ [Reset Password] Token present, ready for reset')

        // Option B: If you have a separate validation endpoint
        // const response = await fetch(`${backendUrl}/api/auth/validate-reset-token`, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ token }),
        // })
        // const data = await response.json()
        // if (response.ok) {
        //   setEmail(data.email || '')
        //   setStatus('ready')
        // } else {
        //   setStatus('error')
        //   setError(data.message || 'Invalid or expired token')
        // }
      } catch (err) {
        console.error('❌ [Reset Password] Failed to validate token:', err)
        setStatus('error')
        setError('We were unable to validate this reset link. Please request a new password reset email.')
      }
    }

    if (token) {
      validateToken()
    }
  }, [token])

  const storeSession = (authToken: string, meta: { issuedAt?: number; expiresAt?: number } | undefined, user: AuthUser | undefined) => {
    if (typeof window === 'undefined' || !authToken || !user) return

    localStorage.removeItem('profileBuildResult')
    sessionStorage.removeItem('profileBuildResult')

    localStorage.setItem('token', authToken)
    localStorage.setItem('rememberMe', 'true')

    if (meta?.issuedAt) {
      localStorage.setItem('tokenIssuedAt', String(meta.issuedAt))
    }
    if (meta?.expiresAt) {
      localStorage.setItem('tokenExpiresAt', String(meta.expiresAt))
    }

    try {
      const payloadBase64 = authToken.split('.')[1]
      const payload = JSON.parse(atob(payloadBase64))

      localStorage.setItem('userData', JSON.stringify(payload))
      if (payload.email) localStorage.setItem('email', payload.email)
      if (payload.userId) localStorage.setItem('userId', payload.userId)
      if (payload.role) localStorage.setItem('userRole', payload.role)
      if (payload.username) localStorage.setItem('username', payload.username)
      if (payload.name) localStorage.setItem('name', payload.name)
      if (payload.iat) localStorage.setItem('tokenIssuedAt', payload.iat.toString())
      if (payload.exp) localStorage.setItem('tokenExpiresAt', payload.exp.toString())
    } catch (decodeError) {
      console.warn('⚠️ [Reset Password] Failed to decode JWT payload:', decodeError)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      // This matches your backend route: POST /api/auth/reset-password
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          token, 
          newPassword: password // Changed from 'password' to 'newPassword'
        }),
      })

      const data = await response.json()

      console.log('📦 [Reset Password] Response:', data)

      if (!response.ok || !data.success) {
        setError(data.message || data.error || 'Unable to reset password. Please request a new link.')
        setIsSubmitting(false)
        return
      }

      // Check if backend returns token and user for auto-login
      if (data.data?.token && data.data?.user) {
        const updatedUser = data.data.user as AuthUser
        storeSession(data.data.token, data.data.meta, updatedUser)

        setStatus('success')
        setSuccessMessage('Your password has been updated. Redirecting to your dashboard...')

        setTimeout(() => {
          router.push(`/dashboard/${updatedUser.role}/${updatedUser._id}`)
        }, 1200)
      } else {
        // No auto-login, just redirect to login
        setStatus('success')
        setSuccessMessage('Your password has been updated. Redirecting to login...')

        setTimeout(() => {
          router.push('/login')
        }, 1200)
      }

      setIsSubmitting(false)
    } catch (err) {
      console.error('❌ [Reset Password] Failed to reset password:', err)
      setError('Something went wrong while updating your password. Please try again.')
      setIsSubmitting(false)
    }
  }

  const renderContent = () => {
    if (status === 'loading') {
      return (
        <Card className="w-full max-w-md bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-center text-xl text-gray-800">Validating reset link...</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-sm text-gray-600">Please wait while we verify your request.</p>
          </CardContent>
        </Card>
      )
    }

    if (status === 'error') {
      return (
        <Card className="w-full max-w-md bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-center text-xl text-gray-800">Reset password link problem</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-red-600 text-center">{error}</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => router.push('/login')} className="bg-yellow-500 hover:bg-yellow-600 text-white">
                Back to Login
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/register')}
                className="border-yellow-500 text-yellow-700 hover:bg-yellow-100"
              >
                Register
              </Button>
            </div>
          </CardContent>
        </Card>
      )
    }

    if (status === 'success') {
      return (
        <Card className="w-full max-w-md bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-center text-xl text-gray-800">Password updated</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-green-100 p-4 text-sm text-green-800">{successMessage}</div>
            <p className="text-center text-sm text-gray-600">
              Didn&apos;t redirect yet?&nbsp;
              <button
                className="text-yellow-700 hover:text-yellow-800 underline font-semibold"
                onClick={() => router.push('/login')}
              >
                Go to login
              </button>
            </p>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card className="w-full max-w-md bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl">
        <CardHeader>
          <CardTitle className="text-center text-2xl text-gray-800 drop-shadow-sm">Create a new password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {email && (
              <div className="rounded-md bg-yellow-100 p-3 text-sm text-yellow-800">
                Resetting password for <span className="font-semibold">{email}</span>
              </div>
            )}

            <div>
              <Label htmlFor="password" className="text-gray-800">
                New Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter a new password (min 6 characters)"
                className="bg-white/70"
              />
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-gray-800">
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter the new password"
                className="bg-white/70"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button
              type="submit"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all duration-300"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Updating password...' : 'Update password'}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-gray-600">
            Remembered your password?{' '}
            <Link href="/login" className="text-yellow-700 hover:text-yellow-800 font-semibold underline">
              Back to Login
            </Link>
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-orange-300 to-amber-200 px-4 py-6">
      <nav className="flex items-center justify-between bg-white/30 backdrop-blur-lg rounded-xl shadow-lg px-6 py-4 mb-10 max-w-4xl mx-auto border border-white/40 hover:shadow-xl transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg shadow">
            <Briefcase className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight drop-shadow-sm">Aivio</h1>
        </div>
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-xl transition-all"
          onClick={() => router.push('/')}
        >
          Back to Home
        </button>
      </nav>

      <div className="flex justify-center items-center">{renderContent()}</div>
    </div>
  )
}