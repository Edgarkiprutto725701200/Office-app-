 'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function MemberSuggestions() {
  const [profile, setProfile] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', user.email)
      .single()

    setProfile(profileData)

    // Get this members suggestions
    const { data: suggestionsData } = await supabase
      .from('suggestions')
      .select('*')
      .eq('member_id', profileData.id)
      .order('created_at', { ascending: false })

    setSuggestions(suggestionsData || [])
    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('suggestions')
      .insert({
        member_id: profile.id,
        title,
        message,
        status: 'unread'
      })

    if (error) {
      setError(error.message)
    } else {
      setSuccess('Suggestion submitted successfully!')
      setTitle('')
      setMessage('')

      // Refresh suggestions
      const { data: suggestionsData } = await supabase
        .from('suggestions')
        .select('*')
        .eq('member_id', profile.id)
        .order('created_at', { ascending: false })

      setSuggestions(suggestionsData || [])
    }
    setSubmitting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center 
      justify-center bg-gray-100">
        <p className="text-xl text-gray-600">Loading...</p>
      </div>
    )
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
              My Suggestions
            </p>
          </div>
        </div>
        <button
          onClick={() => router.push('/member/dashboard')}
          className="bg-white text-blue-600 px-4 py-2 
          rounded-lg font-semibold hover:bg-blue-50
          transition duration-200"
        >
          ← Back to Dashboard
        </button>
      </nav>

      <div className="p-6 max-w-3xl mx-auto">

        {/* Submit Suggestion Form */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            💡 Submit a Suggestion
          </h2>

          {success && (
            <div className="bg-green-100 text-green-600 
            p-4 rounded-xl mb-4 font-medium">
              ✅ {success}
            </div>
          )}

          {error && (
            <div className="bg-red-100 text-red-600 
            p-4 rounded-xl mb-4 font-medium">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div className="mb-4">
              <label className="block text-gray-700 
              font-semibold mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Brief title of your suggestion"
                required
              />
            </div>

            {/* Message */}
            <div className="mb-4">
              <label className="block text-gray-700 
              font-semibold mb-2">
                Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border-2 border-gray-300 
                p-3 rounded-lg text-gray-900
                focus:border-blue-500 focus:outline-none"
                placeholder="Write your suggestion in detail..."
                rows={5}
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 text-white 
              p-3 rounded-lg hover:bg-blue-700 
              font-bold text-lg transition duration-200
              disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : '💡 Submit Suggestion'}
            </button>
          </form>
        </div>

        {/* My Previous Suggestions */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            My Previous Suggestions
          </h2>

          {suggestions.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No suggestions submitted yet
            </p>
          ) : (
            <div className="space-y-4">
              {suggestions.map((suggestion) => (
                <div key={suggestion.id}
                  className="border-2 border-gray-100 
                  rounded-xl p-4 hover:border-blue-200
                  transition duration-200">
                  <div className="flex justify-between 
                  items-start mb-2">
                    <h3 className="font-bold text-gray-800">
                      {suggestion.title}
                    </h3>
                    <span className={`px-3 py-1 rounded-full 
                    text-xs font-bold ${
                      suggestion.status === 'unread'
                      ? 'bg-yellow-100 text-yellow-600'
                      : suggestion.status === 'read'
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-green-100 text-green-600'
                    }`}>
                      {suggestion.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">
                    {suggestion.message}
                  </p>
                  <p className="text-gray-400 text-xs">
                    {new Date(suggestion.created_at)
                    .toLocaleDateString()} at {' '}
                    {new Date(suggestion.created_at)
                    .toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
