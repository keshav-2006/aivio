'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
  SelectValue,
} from '@/components/ui/select'
import { Briefcase, ArrowLeft } from 'lucide-react'
import { authStorage } from '@/lib/authStorage'

const roles = ['candidate', 'recruiter', 'tpo']

export default function LoginPage() {
  const router = useRouter()

  const [identifier, setIdentifier] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('candidate')
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetStatus, setResetStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetAction, setResetAction] = useState<'register' | null>(null)

  // Check for existing session on component mount
  useEffect(() => {
    const checkExistingSession = () => {
      // Use authStorage utility for consistent session checking
      if (authStorage.hasValidSession()) {
        const userData = authStorage.getUserData()
        if (userData?.userId && userData?.userRole) {
          // Token is still valid, redirect to dashboard
          router.push(`/dashboard/${userData.userRole}/${userData.userId}`)
          return
        }
      }
    }
    
    checkExistingSession()
  }, [router])

  const handleLogin = async () => {
    console.log('🔐 [Login] Login button clicked');
    console.log('📝 [Login] Form data:', { identifier, username, role });
    
    try {
      console.log('🌐 [Login] Sending login request to:', `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/auth/login`);
      
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier || undefined,
          username: username || undefined,
          password,
          role,
        }),
      });

      console.log('📨 [Login] Response status:', res.status);
      const data = await res.json();
      console.log('📦 [Login] Response data:', data);

      if (!res.ok) {
        console.error('❌ [Login] Login failed:', data.error);
        setError(data.error || "Login failed");
        return;
      }

      const { user, token, meta } = data.data;
      console.log('✅ [Login] Login successful, user object from response:', user);
      console.log('✅ [Login] User photoUrl:', user?.photoUrl);
      console.log('✅ [Login] User mobileNumber:', user?.mobileNumber);

      if (!token) {
        console.error('❌ [Login] Token missing in response');
        setError("Login failed: Token missing");
        return;
      }

      // ✅ Clear any existing profile data from previous user session
      localStorage.removeItem("profileBuildResult");
      sessionStorage.removeItem("profileBuildResult");
      
      // ✅ Choose storage based on "Remember Me" checkbox
      const storage = localStorage ;
      
      // ✅ Save token to selected storage
      storage.setItem("token", token);
      
      // Store rememberMe preference in localStorage (always persistent)
      localStorage.setItem("rememberMe", rememberMe.toString());

      if (meta?.issuedAt) {
        storage.setItem("tokenIssuedAt", String(meta.issuedAt));
      }
      if (meta?.expiresAt) {
        storage.setItem("tokenExpiresAt", String(meta.expiresAt));
      }

      // ✅ Store user object from response (has all fields including photoUrl and mobileNumber)
      if (user) {
        storage.setItem("userObject", JSON.stringify(user));
        console.log('✅ [Login] Stored user object:', user);
      }

      // ✅ Decode token and store all information in selected storage
      try {
        const payloadBase64 = token.split(".")[1];
        const payload = JSON.parse(atob(payloadBase64));
        console.log("Decoded Token Payload:", payload);
        console.log("Token payload photoUrl:", payload.photoUrl);
        console.log("Token payload mobileNumber:", payload.mobileNumber);
        
        // Store all token payload data
        storage.setItem("userData", JSON.stringify(payload));
        
        // Store individual fields for easy access - use user object as fallback
        if (payload.email || user?.email) storage.setItem("email", payload.email || user.email);
        if (payload.userId || user?._id) storage.setItem("userId", payload.userId || user._id);
        if (payload.role || user?.role) storage.setItem("userRole", payload.role || user.role);
        if (payload.username || user?.username) storage.setItem("username", payload.username || user.username);
        if (payload.name || user?.name) storage.setItem("name", payload.name || user.name);
        
        // Store photoUrl and mobileNumber - prefer user object, then token payload
        // Handle null/undefined/empty string values
        const photoUrl = user?.photoUrl !== undefined ? user.photoUrl : (payload.photoUrl !== undefined ? payload.photoUrl : null);
        const mobileNumber = user?.mobileNumber !== undefined ? user.mobileNumber : (payload.mobileNumber !== undefined ? payload.mobileNumber : null);
        
        // Store even if null (so we know the field exists, just empty)
        if (photoUrl !== null && photoUrl !== undefined && photoUrl !== '') {
          storage.setItem("photoUrl", photoUrl);
          console.log('✅ [Login] Stored photoUrl:', photoUrl);
        } else {
          // Remove if it was previously set but now null
          storage.removeItem("photoUrl");
          console.log('⚠️ [Login] photoUrl is null/empty, not storing');
        }
        
        if (mobileNumber !== null && mobileNumber !== undefined && mobileNumber !== '') {
          storage.setItem("mobileNumber", mobileNumber);
          console.log('✅ [Login] Stored mobileNumber:', mobileNumber);
        } else {
          // Remove if it was previously set but now null
          storage.removeItem("mobileNumber");
          console.log('⚠️ [Login] mobileNumber is null/empty, not storing');
        }
        
        if (payload.iat) storage.setItem("tokenIssuedAt", payload.iat.toString());
        if (payload.exp) storage.setItem("tokenExpiresAt", payload.exp.toString());
        
        // Store any other fields that might be in the token
        Object.keys(payload).forEach(key => {
          if (!['email', 'userId', 'role', 'username', 'name', 'photoUrl', 'mobileNumber', 'iat', 'exp'].includes(key)) {
            storage.setItem(`token_${key}`, JSON.stringify(payload[key]));
          }
        });
      } catch (error) {
        console.error("Error decoding token:", error);
        // Still proceed with login even if token decoding fails
        // Store user object directly as fallback
        if (user) {
          if (user.email) storage.setItem("email", user.email);
          if (user._id) storage.setItem("userId", user._id);
          if (user.role) storage.setItem("userRole", user.role);
          if (user.username) storage.setItem("username", user.username);
          if (user.name) storage.setItem("name", user.name);
          if (user.photoUrl) storage.setItem("photoUrl", user.photoUrl);
          if (user.mobileNumber) storage.setItem("mobileNumber", user.mobileNumber);
        }
      }

      // ✅ Navigate to dashboard
      console.log('🚀 [Login] Navigating to dashboard:', `/dashboard/${user.role}/${user._id}`);
      router.push(`/dashboard/${user.role}/${user._id}`);
    } catch (err) {
      console.error('❌ [Login] Error during login:', err);
      setError("Login failed. Please try again.");
    }
  };

  const resetForgotPasswordState = () => {
    setResetStatus('idle')
    setResetEmail('')
    setResetMessage('')
    setResetError('')
    setResetAction(null)
  }

  const handleForgotPasswordRequest = async () => {
    if (!resetEmail.trim()) {
      setResetError('Please enter your registered email address.')
      setResetStatus('error')
      return
    }

    setResetStatus('sending')
    setResetError('')
    setResetMessage('')
    setResetAction(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        setResetStatus('error')
        setResetError(data.error || 'Unable to process your request right now.')
        setResetAction(data.action === 'register' ? 'register' : null)
        return
      }

      setResetStatus('success')
      setResetMessage(
        `If ${data.data?.email || resetEmail.trim()} is associated with an account, a password reset email has been sent. Please check your inbox.`
      )
      setResetEmail('')
    } catch (err) {
      console.error('❌ [Login] Forgot password request failed:', err)
      setResetStatus('error')
      setResetError('Something went wrong while sending the reset email. Please try again later.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-200 via-orange-300 to-amber-200 px-4 py-6">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white/30 backdrop-blur-lg rounded-xl shadow-lg px-6 py-4 mb-10 max-w-4xl mx-auto border border-white/40 hover:shadow-xl transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-400 p-2 rounded-lg shadow">
            <Briefcase className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight drop-shadow-sm">Aivio</h1>
        </div>
        <button
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-xl transition-all flex items-center justify-center gap-2"
          onClick={() => router.push("/")}
        >
          <ArrowLeft className="w-5 h-5 hidden max-[375px]:inline-block" />
          <span className="inline-block max-[375px]:hidden">Back to Home</span>
        </button>
      </nav>

      {/* Login Card */}
      <div className="flex justify-center items-center">
        <Card className="w-full max-w-md bg-white/50 backdrop-blur-lg border border-white/40 shadow-xl hover:shadow-2xl transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-gray-800 drop-shadow-sm">Login</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && <p className="text-red-600 text-sm text-center">{error}</p>}

            <div>
              <Label className="text-gray-800">User Role</Label>
              <Select value={role} onValueChange={(val) => setRole(val)}>
                <SelectTrigger className="bg-white/70 backdrop-blur-sm">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent className="bg-white/90 backdrop-blur-md">
                  {roles.map((r) => (
                    <SelectItem key={r} value={r} className="hover:bg-yellow-100 transition-all">
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-gray-800">Email / Identifier</Label>
              <Input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter your email or ID"
                className="bg-white/70 backdrop-blur-sm"
              />
            </div>

            <div>
              <Label className="text-gray-800">Username</Label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="bg-white/70 backdrop-blur-sm"
              />
            </div>

            <div>
              <Label className="text-gray-800">Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="bg-white/70 backdrop-blur-sm"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-yellow-500 bg-white/70 border-gray-300 rounded focus:ring-yellow-500 focus:ring-2 cursor-pointer"
              />
              <Label htmlFor="rememberMe" className="text-gray-800 cursor-pointer select-none">
                Remember Me
              </Label>
            </div>

            <Button
              type="button"
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all duration-300"
              onClick={(e) => {
                e.preventDefault();
                console.log('🖱️ [Login] Button clicked - calling handleLogin');
                handleLogin();
              }}
            >
              Login
            </Button>
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  resetForgotPasswordState()
                  setIsForgotPasswordOpen(true)
                }}
                className="text-sm text-yellow-700 hover:text-yellow-800 hover:underline transition-all"
              >
                Forgot your password?
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={isForgotPasswordOpen}
        onOpenChange={(open) => {
          setIsForgotPasswordOpen(open)
          if (!open) {
            resetForgotPasswordState()
          }
        }}
      >
        <DialogContent className="bg-white/95">
          <DialogHeader>
            <DialogTitle>Reset your password</DialogTitle>
            <DialogDescription>
              Enter the email associated with your account. We&apos;ll send you a secure link to create a new password.
            </DialogDescription>
          </DialogHeader>

          {resetStatus === 'success' ? (
            <div className="rounded-md bg-green-100 p-4 text-sm text-green-800">
              {resetMessage || 'A password reset link has been sent if the email exists in our records.'}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <Label htmlFor="resetEmail" className="text-gray-800">
                  Registered Email
                </Label>
                <Input
                  id="resetEmail"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="bg-white/70"
                />
              </div>
              {resetError && <p className="text-sm text-red-600">{resetError}</p>}
              {resetAction === 'register' && (
                <div className="rounded-md bg-yellow-100 p-3 text-sm text-yellow-800">
                  Don&apos;t have an account yet? You can register now using the link below.
                </div>
              )}
            </div>
          )}

          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsForgotPasswordOpen(false)
                resetForgotPasswordState()
              }}
            >
              Close
            </Button>
            {resetStatus === 'success' ? (
              <Button
                type="button"
                onClick={() => {
                  setIsForgotPasswordOpen(false)
                  resetForgotPasswordState()
                }}
              >
                Done
              </Button>
            ) : (
              <div className="flex gap-2">
                {resetAction === 'register' && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setIsForgotPasswordOpen(false)
                      resetForgotPasswordState()
                      router.push('/register')
                    }}
                  >
                    Go to Register
                  </Button>
                )}
                <Button
                  type="button"
                  onClick={handleForgotPasswordRequest}
                  disabled={resetStatus === 'sending'}
                  className="bg-yellow-500 hover:bg-yellow-600"
                >
                  {resetStatus === 'sending' ? 'Sending...' : 'Send reset link'}
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
