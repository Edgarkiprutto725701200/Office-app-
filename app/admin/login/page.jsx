 'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [adminCode, setAdminCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const ADMIN_SECRET = 'Edgar4563'

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Check admin secret code first
    if (adminCode !== ADMIN_SECRET) {
      setError('Invalid admin access code!')
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Check if user is actually admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('email', email)
      .single()

    if (profile?.role !== 'admin') {
      await supabase.auth.signOut()
      setError('You are not authorized as admin!')
      setLoading(false)
      return
    }

    router.push('/admin/dashboard')
    setLoading(false)
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black opacity-60"></div>

      {/* Login Card */}
      <div className="relative z-10 bg-white bg-opacity-95
      p-8 rounded-2xl shadow-2xl w-96">

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="bg-red-600 p-4 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-white"
              fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path strokeLinecap="round"
                strokeLinejoin="round" strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 
                2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 
                2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center
        mb-1 text-gray-800">
          Admin Access
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Restricted - Authorized Personnel Only
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 p-3
          rounded-lg mb-4 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin}>

          {/* Admin Secret Code */}
          <div className="mb-4">
            <label className="block text-gray-700
            font-semibold mb-2">
              🔐 Admin Access Code
            </label>
            <input
              type="password"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              className="w-full border-2 border-gray-300 p-3
              rounded-lg text-gray-900 font-medium
              focus:border-red-500 focus:outline-none"
              placeholder="Enter admin access code"
              required
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-gray-700
            font-semibold mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-2 border-gray-300 p-3
              rounded-lg text-gray-900 font-medium
              focus:border-red-500 focus:outline-none"
              placeholder="Enter admin email"
              required
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-gray-700
            font-semibold mb-2">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-gray-300 p-3
              rounded-lg text-gray-900 font-medium
              focus:border-red-500 focus:outline-none"
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 text-white p-3
            rounded-lg hover:bg-red-700 font-bold
            text-lg transition duration-200
            disabled:opacity-50"
          >
            {loading ? 'Verifying...' : '🔐 Admin Login'}
          </button>
        </form>

        <p className="text-center text-gray-400 text-xs mt-6">
          © 2024 Group Management App - Admin Portal
        </p>
      </div>
    </div>
  )
}
