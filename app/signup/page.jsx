 'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function SignupPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [position, setPosition] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const handleSignup = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Create auth user
    const { data: authData, error: authError } = 
    await supabase.auth.signUp({
      email,
      password
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    // Add to profiles table with pending status
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        full_name: fullName,
        email,
        phone,
        position,
        role: 'member',
        status: 'pending'
      })

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="relative z-10 bg-white p-8 
        rounded-2xl shadow-2xl w-96 text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Registration Submitted!
          </h2>
          <p className="text-gray-500 mb-6">
            Your account is pending admin approval. 
            You will be able to login once approved!
          </p>
          <button
            onClick={() => router.push('/login')}
            className="w-full bg-blue-600 text-white p-3 
            rounded-lg hover:bg-blue-700 font-bold
            transition duration-200"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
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
      <div className="absolute inset-0 bg-black opacity-50"></div>

      <div className="relative z-10 bg-white bg-opacity-95 
      p-8 rounded-2xl shadow-2xl w-96">

        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="bg-blue-600 p-4 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" 
              className="h-10 w-10 text-white" 
              fill="none" viewBox="0 0 24 24" 
              stroke="currentColor">
              <path strokeLinecap="round" 
                strokeLinejoin="round" strokeWidth={2} 
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 
                4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 
                0v1H3v-1z" />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center 
        mb-1 text-gray-800">
          Create Account
        </h1>
        <p className="text-center text-gray-500 mb-6 text-sm">
          Sign up and wait for admin approval
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 p-3 
          rounded-lg mb-4 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSignup}>
          {/* Full Name */}
          <div className="mb-4">
            <label className="block text-gray-700 
            font-semibold mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border-2 border-gray-300 p-3 
              rounded-lg text-gray-900 font-medium
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your full name"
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
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block text-gray-700 
            font-semibold mb-2">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border-2 border-gray-300 p-3 
              rounded-lg text-gray-900 font-medium
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your phone number"
            />
          </div>

          {/* Position */}
          <div className="mb-4">
            <label className="block text-gray-700 
            font-semibold mb-2">
              Position / Title
            </label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full border-2 border-gray-300 p-3 
              rounded-lg text-gray-900 font-medium
              focus:border-blue-500 focus:outline-none"
              placeholder="Enter your position"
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
              placeholder="Create a password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 
            rounded-lg hover:bg-blue-700 font-bold 
            text-lg transition duration-200
            disabled:opacity-50"
          >
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-4">
          Already have an account?{' '}
          <span
            onClick={() => router.push('/login')}
            className="text-blue-600 font-semibold 
            cursor-pointer hover:underline"
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  )
}
