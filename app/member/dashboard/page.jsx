'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null)
  const [checkins, setCheckins] = useState([])
  const [todayCheckin, setTodayCheckin] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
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

    if (profileData?.role === 'admin') {
      router.push('/admin/dashboard')
      return
    }

    setProfile(profileData)

    // Get checkins
    const { data: checkinsData } = await supabase
      .from('checkins')
      .select('*')
      .eq('member_id', profileData.id)
      .order('created_at', { ascending: false })
      .limit(10)

    // Check today
    const today = new Date().toISOString().split('T')[0]
    const { data: todayData } = await supabase
      .from('checkins')
      .select('*')
      .eq('member_id', profileData.id)
      .eq('date', today)
      .single()

    // Get member suggestions with replies
    const { data: suggestionsData } = await supabase
      .from('suggestions')
      .select('*')
      .eq('user_id', profileData.id)
      .order('created_at', { ascending: false })

    setCheckins(checkinsData || [])
    setTodayCheckin(todayData)
    setSuggestions(suggestionsData || [])
    setLoading(false)
  }

  const handleCheckIn = async () => {
    setCheckingIn(true)
    const today = new Date().toISOString().split('T')[0]

    const { error } = await supabase
      .from('checkins')
      .insert({
        member_id: profile.id,
        check_in_time: new Date().toISOString(),
        date: today
      })

    if (!error) {
      const { data: todayData } = await supabase
        .from('checkins')
        .select('*')
        .eq('member_id', profile.id)
        .eq('date', today)
        .single()

      setTodayCheckin(todayData)

      const { data: checkinsData } = await supabase
        .from('checkins')
        .select('*')
        .eq('member_id', profile.id)
        .order('created_at', { ascending: false })
        .limit(10)

      setCheckins(checkinsData || [])
    }
    setCheckingIn(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // ✅ Delete own account
  const handleDeleteAccount = async () => {
    setDeleting(true)
    setDeleteError('')

    // Verify password first
    const { error: signInError } = await supabase.auth
      .signInWithPassword({
        email: profile.email,
        password: deletePassword
      })

    if (signInError) {
      setDeleteError('Wrong password. Please try again!')
      setDeleting(false)
      return
    }

    // Delete checkins
    await supabase
      .from('checkins')
      .delete()
      .eq('member_id', profile.id)

    // Delete suggestions
    await supabase
      .from('suggestions')
      .delete()
      .eq('user_id', profile.id)

    // Delete profile
    await supabase
      .from('profiles')
      .delete()
      .eq('id', profile.id)

    // Sign out
    await supabase.auth.signOut()
    router.push('/login')
    setDeleting(false)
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

  const repliedSuggestions = suggestions.filter(
    s => s.admin_reply
  )

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50
        flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl
          p-6 w-full max-w-sm">
            <div className="text-center mb-4">
              <div className="bg-red-100 rounded-full p-4
              w-16 h-16 mx-auto mb-3 flex items-center
              justify-center">
                <span className="text-3xl">⚠️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                Delete Account?
              </h3>
              <p className="text-gray-500 mt-2 text-sm">
                This will permanently delete your account
                and all your data. This cannot be undone!
              </p>
            </div>

            {/* Password Confirm */}
            <div className="mb-4">
              <label className="block text-gray-700
              font-semibold mb-2 text-sm">
                Enter your password to confirm:
              </label>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full border-2 border-gray-300 p-3
                rounded-lg text-gray-900 focus:border-red-500
                focus:outline-none"
                placeholder="Enter your password"
              />
            </div>

            {deleteError && (
              <div className="bg-red-100 text-red-600 p-3
              rounded-lg mb-4 text-sm font-medium">
                ⚠️ {deleteError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeletePassword('')
                  setDeleteError('')
                }}
                className="flex-1 bg-gray-100 text-gray-700
                py-3 rounded-xl font-semibold
                hover:bg-gray-200 transition duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting || !deletePassword}
                className="flex-1 bg-red-600 text-white
                py-3 rounded-xl font-semibold
                hover:bg-red-700 transition duration-200
                disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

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
              <h1 className="font-bold text-base leading-tight">
                Group Management
              </h1>
              <p className="text-blue-200 text-xs">
                Member Portal
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-3">
            <p className="text-blue-200 text-sm">
              Welcome, {profile?.full_name}
            </p>
            <button
              onClick={handleLogout}
              className="bg-white text-blue-600 px-3 py-2
              rounded-lg font-semibold hover:bg-blue-50
              transition duration-200 text-sm"
            >
              🚪 Logout
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden bg-white text-blue-600
            p-2 rounded-lg"
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6" fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round"
                  strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6" fill="none"
                viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round"
                  strokeLinejoin="round" strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-blue-700 px-4 pb-4
          flex flex-col gap-2">
            <p className="text-blue-200 text-sm py-2
            border-b border-blue-500">
              👤 {profile?.full_name}
            </p>
            <button
              onClick={handleLogout}
              className="bg-white text-blue-600 px-4 py-3
              rounded-lg font-semibold text-left"
            >
              🚪 Logout
            </button>
            <button
              onClick={() => {
                setShowDeleteModal(true)
                setMenuOpen(false)
              }}
              className="bg-red-500 text-white px-4 py-3
              rounded-lg font-semibold text-left"
            >
              🗑️ Delete My Account
            </button>
          </div>
        )}
      </nav>

      <div className="p-4 md:p-6">

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6 mb-4 md:mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-3 md:p-4 
            rounded-full flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 md:h-10 md:w-10 text-white"
                fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path strokeLinecap="round"
                  strokeLinejoin="round" strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018
                  0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-xl md:text-2xl font-bold 
              text-gray-800">
                {profile?.full_name}
              </h2>
              <p className="text-gray-500 text-sm">
                {profile?.position}
              </p>
              <p className="text-gray-400 text-xs">
                {profile?.email}
              </p>
              <p className="text-gray-400 text-xs">
                📞 {profile?.phone}
              </p>
            </div>
            {/* Delete Account - Desktop */}
            <button
              onClick={() => setShowDeleteModal(true)}
              className="hidden md:block bg-red-50 text-red-600
              border border-red-200 px-4 py-2 rounded-lg
              text-sm font-semibold hover:bg-red-100
              transition duration-200"
            >
              🗑️ Delete Account
            </button>
          </div>
        </div>

        {/* Check In Card */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6 mb-4 md:mb-6 text-center">
          <h2 className="text-lg md:text-xl font-bold 
          text-gray-800 mb-1">
            Today's Attendance
          </h2>
          <p className="text-gray-500 mb-4 text-sm">
            {new Date().toDateString()}
          </p>

          {todayCheckin ? (
            <div>
              <div className="bg-green-100 text-green-600
              p-4 rounded-xl mb-2">
                <p className="text-2xl mb-1">✅</p>
                <p className="font-bold text-lg">Checked In!</p>
                <p className="text-sm">
                  Time: {new Date(todayCheckin.check_in_time)
                    .toLocaleTimeString()}
                </p>
              </div>
              <p className="text-gray-400 text-sm">
                You have already checked in today
              </p>
            </div>
          ) : (
            <div>
              <div className="bg-red-100 text-red-500
              p-4 rounded-xl mb-4">
                <p className="text-2xl mb-1">❌</p>
                <p className="font-bold">Not Checked In Yet</p>
              </div>
              <button
                onClick={handleCheckIn}
                disabled={checkingIn}
                className="bg-green-500 text-white px-8 py-4
                rounded-xl font-bold text-lg
                hover:bg-green-600 transition duration-200
                disabled:opacity-50 w-full"
              >
                {checkingIn ? (
                  <span className="flex items-center 
                  justify-center gap-2">
                    <svg className="animate-spin h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25"
                        cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Checking In...
                  </span>
                ) : (
                  '✅ Check In Now'
                )}
              </button>
            </div>
          )}
        </div>

        {/* Suggestions Button */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6 mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-bold 
          text-gray-800 mb-2">
            💡 Suggestions
          </h2>
          <p className="text-gray-500 mb-4 text-sm">
            Have an idea or feedback? Share it with the admin!
          </p>
          <button
            onClick={() => router.push('/member/suggestions')}
            className="w-full bg-blue-600 text-white p-3
            rounded-lg hover:bg-blue-700 font-bold
            transition duration-200"
          >
            💡 Submit a Suggestion
          </button>
        </div>

        {/* Admin Replies Section */}
        {repliedSuggestions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md
          p-4 md:p-6 mb-4 md:mb-6">
            <h2 className="text-lg md:text-xl font-bold
            text-gray-800 mb-4">
              📬 Admin Replies ({repliedSuggestions.length})
            </h2>
            <div className="space-y-4">
              {repliedSuggestions.map((suggestion) => (
                <div key={suggestion.id}
                  className="border border-gray-200 
                  rounded-xl p-4">
                  {/* Suggestion */}
                  <div className="mb-3">
                    <p className="font-bold text-gray-800 text-sm">
                      💡 {suggestion.title}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      {suggestion.message}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      🗓️ {new Date(suggestion.created_at)
                        .toLocaleDateString()}
                    </p>
                  </div>
                  {/* Admin Reply */}
                  <div className="bg-green-50 border-l-4
                  border-green-500 rounded-lg p-3">
                    <p className="text-green-700 font-bold 
                    text-xs mb-1">
                      ✅ Admin Reply:
                    </p>
                    <p className="text-green-800 text-sm">
                      {suggestion.admin_reply}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Checkins */}
        <div className="bg-white rounded-2xl shadow-md 
        p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-bold
          text-gray-800 mb-4">
            📅 My Recent Check-ins ({checkins.length})
          </h2>
          {checkins.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📭</p>
              <p className="text-gray-400">No check-ins yet</p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden space-y-2">
                {checkins.map((checkin, index) => (
                  <div key={checkin.id}
                    className="flex justify-between items-center
                    border border-gray-200 rounded-xl p-3
                    bg-gray-50">
                    <div>
                      <p className="font-semibold text-gray-800
                      text-sm">
                        📅 {new Date(checkin.check_in_time)
                          .toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-600 text-sm">
                        🕐 {new Date(checkin.check_in_time)
                          .toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                      </p>
                      <span className="bg-green-100 text-green-600
                      text-xs px-2 py-0.5 rounded-full font-bold">
                        ✅ Present
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="p-3 text-gray-600">#</th>
                      <th className="p-3 text-gray-600">Date</th>
                      <th className="p-3 text-gray-600">Time</th>
                      <th className="p-3 text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkins.map((checkin, index) => (
                      <tr key={checkin.id}
                        className="border-b border-gray-100">
                        <td className="p-3 text-gray-500">
                          {index + 1}
                        </td>
                        <td className="p-3 text-gray-800 
                        font-medium">
                          {new Date(checkin.check_in_time)
                            .toLocaleDateString()}
                        </td>
                        <td className="p-3 text-gray-600">
                          {new Date(checkin.check_in_time)
                            .toLocaleTimeString()}
                        </td>
                        <td className="p-3">
                          <span className="bg-green-100
                          text-green-600 px-3 py-1 rounded-full
                          text-xs font-bold">
                            ✅ Present
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}