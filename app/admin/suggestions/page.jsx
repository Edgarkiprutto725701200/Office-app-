'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminSuggestions() {
  const [suggestions, setSuggestions] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState('')
  const [replying, setReplying] = useState(false)
  const [replySuccess, setReplySuccess] = useState(false)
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

  const handleSelectSuggestion = (suggestion) => {
    setSelected(suggestion)
    setReply(suggestion.admin_reply || '')
    setReplySuccess(false)
    if (suggestion.status === 'unread') {
      markAsRead(suggestion.id)
    }
  }

  const handleReply = async () => {
    if (!reply.trim()) return
    setReplying(true)

    const { error } = await supabase
      .from('suggestions')
      .update({ 
        admin_reply: reply,
        status: 'replied'
      })
      .eq('id', selected.id)

    if (!error) {
      setReplySuccess(true)
      setSelected({ 
        ...selected, 
        admin_reply: reply,
        status: 'replied'
      })
      fetchSuggestions()
    }
    setReplying(false)
  }

  const handleDeleteReply = async () => {
    await supabase
      .from('suggestions')
      .update({ 
        admin_reply: null,
        status: 'read'
      })
      .eq('id', selected.id)

    setReply('')
    setReplySuccess(false)
    setSelected({ 
      ...selected, 
      admin_reply: null,
      status: 'read'
    })
    fetchSuggestions()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center
      justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12
          border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  const unreadCount = suggestions.filter(
    s => s.status === 'unread'
  ).length

  const repliedCount = suggestions.filter(
    s => s.status === 'replied'
  ).length

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7 flex-shrink-0" fill="none"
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
              <h1 className="font-bold text-base">
                Group Management
              </h1>
              <p className="text-blue-200 text-xs">
                Member Suggestions
              </p>
            </div>
          </div>
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="bg-white text-blue-600 px-3 py-2
            rounded-lg font-semibold hover:bg-blue-50
            transition duration-200 text-sm"
          >
            ← Dashboard
          </button>
        </div>
      </nav>

      <div className="p-4 md:p-6">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 md:gap-4 mb-4 
        md:mb-6">
          <div className="bg-white p-3 md:p-4 rounded-2xl
          shadow-md border-l-4 border-blue-600">
            <p className="text-gray-500 text-xs md:text-sm">
              Total
            </p>
            <h2 className="text-2xl md:text-3xl font-bold 
            text-blue-600">
              {suggestions.length}
            </h2>
          </div>
          <div className="bg-white p-3 md:p-4 rounded-2xl
          shadow-md border-l-4 border-yellow-500">
            <p className="text-gray-500 text-xs md:text-sm">
              Unread
            </p>
            <h2 className="text-2xl md:text-3xl font-bold 
            text-yellow-500">
              {unreadCount}
            </h2>
          </div>
          <div className="bg-white p-3 md:p-4 rounded-2xl
          shadow-md border-l-4 border-green-500">
            <p className="text-gray-500 text-xs md:text-sm">
              Replied
            </p>
            <h2 className="text-2xl md:text-3xl font-bold 
            text-green-500">
              {repliedCount}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 
        md:gap-6">

          {/* Suggestions List */}
          <div className="bg-white rounded-2xl shadow-md 
          p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-bold 
            text-gray-800 mb-4">
              💡 All Suggestions
            </h2>

            {suggestions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-gray-400">
                  No suggestions yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {suggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    onClick={() => 
                      handleSelectSuggestion(suggestion)}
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
                      text-sm flex-1 mr-2">
                        {suggestion.title}
                      </h3>
                      <span className={`px-2 py-1 rounded-full
                      text-xs font-bold flex-shrink-0 ${
                        suggestion.status === 'unread'
                        ? 'bg-yellow-100 text-yellow-600'
                        : suggestion.status === 'replied'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-blue-100 text-blue-600'
                      }`}>
                        {suggestion.status === 'unread' 
                          ? '🔴 unread'
                          : suggestion.status === 'replied'
                          ? '✅ replied'
                          : '👁️ read'}
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs">
                      👤 {suggestion.profiles?.full_name}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      🗓️ {new Date(suggestion.created_at)
                        .toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Suggestion Detail + Reply */}
          <div className="bg-white rounded-2xl shadow-md 
          p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-bold 
            text-gray-800 mb-4">
              📋 Suggestion Detail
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
                {/* Title & Status */}
                <div className="flex justify-between
                items-start mb-4">
                  <h3 className="text-lg font-bold
                  text-gray-800 flex-1 mr-2">
                    {selected.title}
                  </h3>
                  <span className={`px-3 py-1 rounded-full
                  text-xs font-bold flex-shrink-0 ${
                    selected.status === 'unread'
                    ? 'bg-yellow-100 text-yellow-600'
                    : selected.status === 'replied'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-blue-100 text-blue-600'
                  }`}>
                    {selected.status}
                  </span>
                </div>

                {/* Message */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <p className="text-gray-800 leading-relaxed
                  text-sm">
                    {selected.message}
                  </p>
                </div>

                {/* Member Info */}
                <div className="border-t pt-3 mb-4">
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">👤 From:</span>{' '}
                    {selected.profiles?.full_name}
                  </p>
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">
                      💼 Position:
                    </span>{' '}
                    {selected.profiles?.position}
                  </p>
                  <p className="text-gray-600 text-sm">
                    <span className="font-semibold">
                      🗓️ Date:
                    </span>{' '}
                    {new Date(selected.created_at)
                      .toLocaleDateString()} at{' '}
                    {new Date(selected.created_at)
                      .toLocaleTimeString()}
                  </p>
                </div>

                {/* Existing Reply */}
                {selected.admin_reply && (
                  <div className="bg-green-50 border-2 
                  border-green-200 rounded-xl p-4 mb-4">
                    <div className="flex justify-between 
                    items-center mb-2">
                      <p className="font-bold text-green-700 
                      text-sm">
                        ✅ Your Reply:
                      </p>
                      <button
                        onClick={handleDeleteReply}
                        className="text-red-400 hover:text-red-600
                        text-xs font-semibold"
                      >
                        🗑️ Delete Reply
                      </button>
                    </div>
                    <p className="text-green-800 text-sm
                    leading-relaxed">
                      {selected.admin_reply}
                    </p>
                  </div>
                )}

                {/* Reply Success */}
                {replySuccess && (
                  <div className="bg-green-100 text-green-700
                  p-3 rounded-xl mb-4 text-sm font-medium">
                    ✅ Reply sent successfully!
                  </div>
                )}

                {/* Reply Box */}
                <div className="border-t pt-4">
                  <label className="block font-bold 
                  text-gray-700 mb-2 text-sm">
                    📝 {selected.admin_reply 
                      ? 'Update Reply:' 
                      : 'Write a Reply:'}
                  </label>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={3}
                    className="w-full border-2 border-gray-300
                    p-3 rounded-xl text-gray-800 text-sm
                    focus:border-blue-500 focus:outline-none
                    resize-none"
                    placeholder="Type your reply to this 
                    suggestion..."
                  />
                  <button
                    onClick={handleReply}
                    disabled={replying || !reply.trim()}
                    className="w-full mt-2 bg-blue-600 
                    text-white py-3 rounded-xl font-bold
                    hover:bg-blue-700 transition duration-200
                    disabled:opacity-50 
                    disabled:cursor-not-allowed"
                  >
                    {replying ? (
                      <span className="flex items-center 
                      justify-center gap-2">
                        <svg className="animate-spin h-4 w-4"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" 
                            cx="12" cy="12" r="10"
                            stroke="currentColor" 
                            strokeWidth="4"/>
                          <path className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"/>
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      selected.admin_reply 
                        ? '✏️ Update Reply' 
                        : '📤 Send Reply'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}