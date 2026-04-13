 'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AddMember() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [position, setPosition] = useState('')
  const [role, setRole] = useState('member')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const router = useRouter()

  const handleAddMember = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    // Create auth user
    const { data: authData, error: authError } = 
    await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    })

    if (authError) {
      // If admin createUser fails use signUp
      const { data: signUpData, error: signUpError } = 
      await supabase.auth.signUp({
        email,
        password
      })

      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return
      }

      // Add to profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: signUpData.user.id,
          full_name: fullName,
          email,
          phone,
          position,
          role
        })

      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
    } else {
      // Add to profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          full_name: fullName,
          email,
          phone,
          position,
          role
        })

      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
    }

    setSuccess('Member added successfully!')
    setFullName('')
    setEmail('')
    setPhone('')
    setPosition('')
    setPassword('')
    setRole('member')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-blue-600 text-white p-4 
      flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" 
            className="h-8 w-8" fill="none" 
            viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" 
              strokeLinejoin="round" strokeWidth={2} 
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 
              20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 
              20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126
              -1.283.356-1.857m0 0a5.002 5.002 0 019.288 
              0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <div>
            <h1 className="font-bold text-lg">
              Group Management
            </h1>
            <p className="text-blue-200 text-xs">
              Add New Member
            </p>
          </div>
        </div>
        <button
          onClick={() => router.push('/admin/dashboard')}
          className="bg-white text-blue-600 px-4 py-2 
          rounded-lg font-semibold hover:bg-blue-50
          transition duration-200"
        >
          ← Back to Dashboard
        </button>
      </nav>

      {/* Form */}
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Add New Member
          </h2>

          {success && (
            <div className="bg-green-100 text-green-600 
            p-4 rounded-xl mb-6 font-medium">
              ✅ {success}
            </div>
          )}

          {error && (
            <div className="bg-red-100 text-red-600 
            p-4 rounded-xl mb-6 font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleAddMember}>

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
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Enter full name"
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
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Enter email address"
                required
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-gray-700 
              font-semibold mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Create a password"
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
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Enter phone number"
              />
            </div>

            {/* Position */}
            <div className="mb-4">
              <label className="block text-gray-700 
              font-semibold mb-2">
                Position
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Enter position/title"
              />
            </div>

            {/* Role */}
            <div className="mb-6">
              <label className="block text-gray-700 
              font-semibold mb-2">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white 
              p-3 rounded-lg hover:bg-blue-700 
              font-bold text-lg transition duration-200
              disabled:opacity-50"
            >
              {loading ? 'Adding Member...' : '+ Add Member'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
