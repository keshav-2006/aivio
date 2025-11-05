// app/admin/page.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Settings,
  Users,
  Eye,
  Download,
  Trash2,
  RotateCcw,
  Filter,
  BarChart3,
  FileText,
  Calendar,
  UserCheck,
  Activity,
  TrendingUp
} from 'lucide-react'

interface User {
  _id: string
  username: string
  name: string
  email: string
  role: string
  status: string
}

// interface LogEntry {
//   timestamp: string
//   user: string
//   action: string
//   details: string
// }

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([])
  const [userIdToDelete, setUserIdToDelete] = useState('')

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/admin/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        const json = await res.json()
        if (json.success) {
          setUsers(json.data.users)
        }
      } catch (err) {
        console.error('Error fetching users:', err)
      }
    }

    fetchUsers()
  }, [token])

  const updateUserRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      })

      if (res.ok) {
        setUsers(users.map(user => 
          user._id === userId ? { ...user, role: newRole } : user
        ))
        alert ('Role updated successfully')
      } else {
        console.error('Failed to update role')
      }
    } catch (err) {
      console.error('Error updating role:', err)
    }
  }

  const toggleUserStatus = (userId: string) => {
    setUsers(users.map(user => 
      user.username === userId
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-200 via-amber-300 to-yellow-400 p-4 sm:p-6 relative overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div
          className="absolute inset-0 bg-white"
          style={{
            backgroundImage: `
              radial-gradient(circle at 25px 25px, rgba(255,255,255,0.3) 2px, transparent 0),
              radial-gradient(circle at 75px 75px, rgba(255,255,255,0.2) 1px, transparent 0)
            `,
            backgroundSize: '100px 100px, 50px 50px'
          }}
        />
      </div>

      {/* Floating Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-orange-300/20 rounded-full blur-2xl animate-bounce" style={{ animationDuration: '3s' }}></div>
        <div className="absolute bottom-32 left-32 w-40 h-40 bg-yellow-300/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-8">
        {/* Header Card */}
        <Card className="backdrop-blur-2xl bg-white/20 border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-700 hover:scale-[1.02] hover:bg-white/25 group">
          <CardContent className="p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="flex items-center space-x-6">
                <div className="p-4 rounded-3xl bg-gradient-to-br from-orange-400/40 to-yellow-500/40 backdrop-blur-sm border border-white/40 shadow-2xl group-hover:shadow-orange-200/50 transition-all duration-500 group-hover:scale-110">
                  <Settings className="h-10 w-10 text-white drop-shadow-lg" />
                </div>
                <div>
                  <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 drop-shadow-sm group-hover:text-gray-900 transition-colors duration-500">
                    System Administration Panel
                  </h1>
                  <p className="text-gray-700/90 mt-2 text-lg group-hover:text-gray-800 transition-colors duration-500">
                    Manage users, interviews, and system settings
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4 p-4 backdrop-blur-sm bg-white/20 rounded-2xl border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-yellow-500 border-3 border-white/50 shadow-lg flex items-center justify-center">
                  <UserCheck className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="text-gray-800 font-semibold text-lg">Super Admin</span>
                  <p className="text-gray-600 text-sm">Administrator</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Management Card */}
        <Card className="backdrop-blur-2xl bg-white/20 border-white/30 shadow-2xl hover:shadow-3xl transition-all duration-700 hover:bg-white/25 group">
          <CardHeader className="pb-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-400/40 to-indigo-500/40 backdrop-blur-sm border border-white/40 shadow-xl group-hover:shadow-blue-200/50 transition-all duration-500 group-hover:scale-110">
                <Users className="h-7 w-7 text-white drop-shadow-lg" />
              </div>
              <CardTitle className="text-2xl lg:text-3xl font-bold text-gray-800 drop-shadow-sm group-hover:text-gray-900 transition-colors duration-500">
                User Management
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* User Role Settings */}
            <div>
              <h3 className="text-xl font-semibold text-gray-800 mb-6 drop-shadow-sm">User Role Settings</h3>

              <div className="overflow-hidden rounded-3xl backdrop-blur-xl bg-white/25 border border-white/40 shadow-2xl hover:shadow-3xl transition-all duration-500">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-white/30 bg-white/20 backdrop-blur-sm">
                        <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">UserName</th>
                        <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">Name</th>
                        <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">Email</th>
                        <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">Role</th>
                        {/* <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">Status</th> */}
                        <th className="text-left p-6 text-gray-800 font-bold text-sm uppercase tracking-wide">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user._id}
                          className="border-b border-white/20 hover:bg-white/30 transition-all duration-300 group/row hover:shadow-lg"
                        >
                          <td className="p-6 text-gray-800 font-mono font-semibold">{user.username.toUpperCase()}</td>
                          <td className="p-6 text-gray-800 font-medium">{user.name}</td>
                          <td className="p-6 text-gray-700">{user.email}</td>
                          <td className="p-6">
                            <Select value={user.role} onValueChange={(value) => updateUserRole(user._id, value)}>
                              <SelectTrigger className="w-36 backdrop-blur-sm bg-white/30 border-white/50 text-gray-800 hover:bg-white/40 transition-all duration-300 shadow-lg hover:shadow-xl font-medium">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="backdrop-blur-2xl bg-white/90 border-white/50 shadow-2xl">
                                <SelectItem value="admin" className="text-gray-800 hover:bg-orange-100/50 font-medium">Admin</SelectItem>
                                <SelectItem value="student" className="text-gray-800 hover:bg-orange-100/50 font-medium">Student</SelectItem>
                                <SelectItem value="candidate" className="text-gray-800 hover:bg-orange-100/50 font-medium">Candidate</SelectItem>
                                <SelectItem value="recruiter" className="text-gray-800 hover:bg-orange-100/50 font-medium">Recruiter</SelectItem>
                                <SelectItem value="tpo" className="text-gray-800 hover:bg-orange-100/50 font-medium">TPO</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          
                          <td className="p-6">
                            <Button className="backdrop-blur-sm bg-gradient-to-r from-orange-400/80 to-yellow-500/80 hover:from-orange-500 hover:to-yellow-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 font-semibold px-6">
                              Save
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Delete User/Job Records */}
         
          </CardContent>
        </Card>

        {/* Interview Controls & Reporting */}

      </div>
    </div>
  )
}