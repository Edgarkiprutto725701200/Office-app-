 'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminSuggestions() {
  const [suggestions, setSuggestions] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchSuggestions()
  }, [])

  const fetchSuggestions = async () => {
    const { data } = await supabase
      .from('suggestions')
      .select('*, profiles(full_name, position)')
      .order('created_at', { ascending: false })

    setSuggestions(data || [])
    setLoading(false)
  }

  const markAsRead = async (id) => {
    await supabase
      .from('suggestions')
      .update({ status: 'read' })
      .eq('id', id)

    fetchSuggestions()
    if (selected?.id === id) {
      setSelected({ ...selected, status: 'read' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center 
      justify-center bg-gray-100">
        <p className="text-xl text-gray-600">Loading...</p>
      </div>
    )
  }

  const unreadCount = suggestions.filter(
    s => s.status === 'unread'
  ).length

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
              Member Suggestions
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

      <div className="p-6">

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl 
          shadow-md border-l-4 border-blue-600">
            <p className="text-gray-500 text-sm">
              Total Suggestions
            </p>
            <h2 className="text-3xl font-bold text-blue-600">
              {suggestions.length}
            </h2>
          </div>
          <div className="bg-white p-4 rounded-2xl 
          shadow-md border-l-4 border-yellow-500">
            <p className="text-gray-500 text-sm">
              Unread
            </p>
            <h2 className="text-3xl font-bold text-yellow-500">
              {unreadCount}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Suggestions List */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              All Suggestions
            </h2>

            {suggestions.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No suggestions yet
              </p>
            ) : (
              <div className="space-y-3">
                {suggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    onClick={() => {
                      setSelected(suggestion)
                      if (suggestion.status === 'unread') {
                        markAsRead(suggestion.id)
                      }
                    }}
                    className={`p-4 rounded-xl cursor-pointer
                    border-2 transition duration-200 ${
                      selected?.id === suggestion.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-100 hover:border-blue-200'
                    }`}
                  >
                    <div className="flex justify-between 
                    items-start mb-1">
                      <h3 className="font-bold text-gray-800 
                      text-sm">
                        {suggestion.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full 
                      text-xs font-bold ${
                        suggestion.status === 'unread'
                        ? 'bg-yellow-100 text-yellow-600'
                        : 'bg-blue-100 text-blue-600'
                      }`}>
                        {suggestion.status}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs">
                      From: {suggestion.profiles?.full_name}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      {new Date(suggestion.created_at)
                      .toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected Suggestion Detail */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Suggestion Detail
            </h2>

            {!selected ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-4">💡</p>
                <p className="text-gray-400">
                  Click a suggestion to view details
                </p>
              </div>
            ) : (
              <div>
                <div className="flex justify-between 
                items-start mb-4">
                  <h3 className="text-xl font-bold 
                  text-gray-800">
                    {selected.title}
                  </h3>
                  <span className={`px-3 py-1 rounded-full 
                  text-xs font-bold ${
                    selected.status === 'unread'
                    ? 'bg-yellow-100 text-yellow-600'
                    : 'bg-blue-100 text-blue-600'
                  }`}>
                    {selected.status}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-800 leading-relaxed">
                    {selected.message}
                  </p>
                </div>

                <div className="border-t pt-4">
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">From:</span>{' '}
                    {selected.profiles?.full_name}
                  </p>
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">
                      Position:
                    </span>{' '}
                    {selected.profiles?.position}
                  </p>
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">Date:</span>{' '}
                    {new Date(selected.created_at)
                    .toLocaleDateString()} at{' '}
                    {new Date(selected.created_at)
                    .toLocaleTimeString()}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
