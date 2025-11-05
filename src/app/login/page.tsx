'use client'

import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
  SelectValue,
} from '@/components/ui/select'
import { Briefcase } from 'lucide-react'

const roles = ['Candidate']

export default function LoginPage() {
  const router = useRouter()

  const [identifier, setIdentifier] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)

  // Check for existing session on component mount
  useEffect(() => {
    const checkExistingSession = () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId')
      const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole')
      
      if (token && userId && userRole) {
        // Check if token is expired
        const tokenExpiresAt = localStorage.getItem('tokenExpiresAt') || sessionStorage.getItem('tokenExpiresAt')
        if (tokenExpiresAt) {
          const expiryTime = parseInt(tokenExpiresAt) * 1000 // Convert to milliseconds
          if (Date.now() < expiryTime) {
            // Token is still valid, redirect to dashboard
            router.push(`/dashboard/${userRole}/${userId}`)
            return
          }
        }
      }
    }
    
    checkExistingSession()
  }, [router])

  const handleLogin = async () => {
    try {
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

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      const { user, token } = data.data;

      if (!token) {
        setError("Login failed: Token missing");
        return;
      }

      // ✅ Choose storage based on "Remember Me" checkbox
      const storage = rememberMe ? localStorage : sessionStorage;
      
      // ✅ Save token to selected storage
      storage.setItem("token", token);
      
      // Store rememberMe preference in localStorage (always persistent)
      localStorage.setItem("rememberMe", rememberMe.toString());

      // ✅ Decode token and store all information in selected storage
      try {
        const payloadBase64 = token.split(".")[1];
        const payload = JSON.parse(atob(payloadBase64));
        console.log("Decoded Token Payload:", payload);
        
        // Store all token payload data
        storage.setItem("userData", JSON.stringify(payload));
        
        // Store individual fields for easy access
        if (payload.email) storage.setItem("email", payload.email);
        if (payload.userId) storage.setItem("userId", payload.userId);
        if (payload.role) storage.setItem("userRole", payload.role);
        if (payload.username) storage.setItem("username", payload.username);
        if (payload.name) storage.setItem("name", payload.name);
        if (payload.iat) storage.setItem("tokenIssuedAt", payload.iat.toString());
        if (payload.exp) storage.setItem("tokenExpiresAt", payload.exp.toString());
        
        // Store any other fields that might be in the token
        Object.keys(payload).forEach(key => {
          if (!['email', 'userId', 'role', 'username', 'name', 'iat', 'exp'].includes(key)) {
            storage.setItem(`token_${key}`, JSON.stringify(payload[key]));
          }
        });
      } catch (error) {
        console.error("Error decoding token:", error);
        // Still proceed with login even if token decoding fails
      }

      // ✅ Navigate to dashboard
      router.push(`/dashboard/${user.role}/${user._id}`);
    } catch (err) {
      setError("Login failed. Please try again.");
      console.error(err);
    }
  };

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
          className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-xl transition-all"
          onClick={() => router.push("/")}
        >
          Back to Home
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
              <Select defaultValue={role} onValueChange={(val) => setRole(val)}>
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
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md hover:shadow-xl transition-all duration-300"
              onClick={handleLogin}
            >
              Login
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
