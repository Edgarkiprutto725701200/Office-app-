'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Step 1: Check profile BEFORE signing in
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('email', email)
      .single()

    // Step 2: If no profile found
    if (profileError || !profile) {
      setError('Account not found. Please sign up first!')
      setLoading(false)
      return
    }

    // Step 3: Block admins
    if (profile.role === 'admin') {
      setError('Please use the Admin login page!')
      setLoading(false)
      return
    }

    // Step 4: Block pending members BEFORE login
    if (profile.status === 'pending') {
      setError(
        'Your account is pending admin approval. Please wait!'
      )
      setLoading(false)
      return
    }

    // Step 5: Block rejected members BEFORE login
    if (profile.status === 'rejected') {
      setError(
        'Your account has been rejected. Contact admin!'
      )
      setLoading(false)
      return
    }

    // Step 6: Only approved members reach here - now sign in
    const { data, error: signInError } = 
      await supabase.auth.signInWithPassword({
        email,
        password
      })

    if (signInError) {
      setError('Wrong password. Please try again!')
      setLoading(false)
      return
    }

    // Step 7: Double check status after login
    if (profile.status !== 'approved') {
      await supabase.auth.signOut()
      setError('Your account is not approved yet!')
      setLoading(false)
      return
    }

    // ✅ All good - go to dashboard
    router.push('/member/dashboard')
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
      <div className="absolute inset-0 bg-black opacity-50"></div>

      {/* Login Card */}
      <div className="relative z-10 bg-white bg-opacity-95
      p-8 rounded-2xl shadow-2xl w-96">

        {/* Logo/Icon */}
        <div className="flex justify-center mb-4">
          <div className="bg-blue-600 p-4 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-white"
              fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path strokeLinecap="round"
                strokeLinejoin="round" strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17
                20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7
                20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0
                0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center
        mb-1 text-gray-800">
          Group Management
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Member Sign In
        </p>

        {/* Error - Moved above form */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500
          text-red-600 p-4 rounded-lg mb-4 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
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
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your email"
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
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your password"
              required
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3
            rounded-lg hover:bg-blue-700 font-bold
            text-lg transition duration-200
            disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center 
              justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12"
                    r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                Checking...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Signup Link */}
        <p className="text-center text-gray-500 text-sm mt-4">
          New member?{' '}
          <span
            onClick={() => router.push('/signup')}
            className="text-blue-600 font-semibold
            cursor-pointer hover:underline"
          >
            Sign up here
          </span>
        </p>

        <p className="text-center text-gray-400 text-xs mt-4">
          © 2024 Group Management App
        </p>
      </div>
    </div>
  )
}