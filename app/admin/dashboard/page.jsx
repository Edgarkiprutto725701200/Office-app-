'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminDashboard() {
  const [members, setMembers] = useState([])
  const [checkins, setCheckins] = useState([])
  const [adminName, setAdminName] = useState('')
  const [unreadCount, setUnreadCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    fetchData()
  }, [])

  const checkAuth = () => {
    // ✅ Check localStorage instead of Supabase
    const adminAuth = localStorage.getItem('adminAuth')
    if (!adminAuth) {
      router.push('/admin/login')
      return
    }
    const name = localStorage.getItem('adminName')
    setAdminName(name || 'Admin')
  }

  const fetchData = async () => {
    // ✅ Just fetch data directly
    const { data: membersData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    const today = new Date().toISOString().split('T')[0]
    const { data: checkinsData } = await supabase
      .from('checkins')
      .select('*, profiles(full_name)')
      .eq('date', today)

    const { data: suggestionsData } = await supabase
      .from('suggestions')
      .select('id')
      .eq('status', 'unread')

    const { data: pendingData } = await supabase
      .from('profiles')
      .select('id')
      .eq('status', 'pending')

    setMembers(membersData || [])
    setCheckins(checkinsData || [])
    setUnreadCount(suggestionsData?.length || 0)
    setPendingCount(pendingData?.length || 0)
    setLoading(false)
  }

  const handleLogout = () => {
    // ✅ Clear localStorage
    localStorage.removeItem('adminAuth')
    localStorage.removeItem('adminName')
    router.push('/admin/login')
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

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="p-4 flex justify-between items-center">

          {/* Logo */}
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
              <p className="text-blue-200 text-xs">Admin Panel</p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-3">
            <p className="text-blue-200 text-sm">
              Welcome, {adminName}
            </p>
            <button
              onClick={() => router.push('/admin/approvals')}
              className="bg-white text-blue-600 px-3 py-2
              rounded-lg font-semibold hover:bg-blue-50
              transition duration-200 flex items-center gap-1
              text-sm"
            >
              👥 Approvals
              {pendingCount > 0 && (
                <span className="bg-yellow-500 text-white
                text-xs rounded-full px-2 py-0.5">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => router.push('/admin/suggestions')}
              className="bg-white text-blue-600 px-3 py-2
              rounded-lg font-semibold hover:bg-blue-50
              transition duration-200 flex items-center gap-1
              text-sm"
            >
              💡 Suggestions
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white
                text-xs rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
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

        {/* Mobile Dropdown Menu */}
        {menuOpen && (
          <div className="md:hidden bg-blue-700 px-4 pb-4
          flex flex-col gap-2">
            <p className="text-blue-200 text-sm py-2
            border-b border-blue-500">
              👤 Welcome, {adminName}
            </p>
            <button
              onClick={() => {
                router.push('/admin/approvals')
                setMenuOpen(false)
              }}
              className="bg-white text-blue-600 px-4 py-3
              rounded-lg font-semibold flex items-center
              justify-between"
            >
              <span>👥 Approvals</span>
              {pendingCount > 0 && (
                <span className="bg-yellow-500 text-white
                text-xs rounded-full px-2 py-1">
                  {pendingCount} pending
                </span>
              )}
            </button>
            <button
              onClick={() => {
                router.push('/admin/suggestions')
                setMenuOpen(false)
              }}
              className="bg-white text-blue-600 px-4 py-3
              rounded-lg font-semibold flex items-center
              justify-between"
            >
              <span>💡 Suggestions</span>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white
                text-xs rounded-full px-2 py-1">
                  {unreadCount} new
                </span>
              )}
            </button>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-3
              rounded-lg font-semibold text-left"
            >
              🚪 Logout
            </button>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <div className="p-4 md:p-6">

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 
        mb-4 md:mb-6">

          {/* Total Members */}
          <div className="bg-white p-3 md:p-6 rounded-2xl
          shadow-md border-l-4 border-blue-600">
            <p className="text-gray-500 text-xs md:text-sm">
              Total Members
            </p>
            <h2 className="text-3xl md:text-4xl font-bold
            text-blue-600 mt-1">
              {members.length}
            </h2>
            <p className="text-gray-400 text-xs mt-1
            hidden md:block">
              Approved members
            </p>
          </div>

          {/* Todays Checkins */}
          <div className="bg-white p-3 md:p-6 rounded-2xl
          shadow-md border-l-4 border-green-500">
            <p className="text-gray-500 text-xs md:text-sm">
              Check-ins
            </p>
            <h2 className="text-3xl md:text-4xl font-bold
            text-green-500 mt-1">
              {checkins.length}
            </h2>
            <p className="text-gray-400 text-xs mt-1
            hidden md:block">
              Checked in today
            </p>
          </div>

          {/* Absent Today */}
          <div className="bg-white p-3 md:p-6 rounded-2xl
          shadow-md border-l-4 border-red-500">
            <p className="text-gray-500 text-xs md:text-sm">
              Absent
            </p>
            <h2 className="text-3xl md:text-4xl font-bold
            text-red-500 mt-1">
              {members.length - checkins.length}
            </h2>
            <p className="text-gray-400 text-xs mt-1
            hidden md:block">
              Not checked in
            </p>
          </div>
        </div>

        {/* Pending Alert */}
        {pendingCount > 0 && (
          <div
            onClick={() => router.push('/admin/approvals')}
            className="bg-yellow-50 border-2 border-yellow-400
            rounded-2xl p-4 mb-4 md:mb-6 flex items-center
            justify-between cursor-pointer
            hover:bg-yellow-100 transition duration-200"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">⏳</span>
              <div>
                <p className="font-bold text-yellow-700 
                text-sm md:text-base">
                  {pendingCount} Member(s) Waiting Approval!
                </p>
                <p className="text-yellow-600 text-xs md:text-sm">
                  Tap here to review
                </p>
              </div>
            </div>
            <span className="text-yellow-600 font-bold text-lg">
              →
            </span>
          </div>
        )}

        {/* Members - Card view on mobile, Table on desktop */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6 mb-4 md:mb-6">
          <h2 className="text-lg md:text-xl font-bold
          text-gray-800 mb-4">
            👥 All Members ({members.length})
          </h2>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {members.map((member, index) => (
              <div key={member.id}
                className="border border-gray-200 rounded-xl
                p-3 bg-gray-50">
                <div className="flex justify-between
                items-start mb-2">
                  <div>
                    <p className="font-bold text-gray-800">
                      {index + 1}. {member.full_name}
                    </p>
                    <p className="text-gray-500 text-xs mt-0.5">
                      {member.email}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full
                  text-xs font-bold flex-shrink-0 ${
                    member.role === 'admin'
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-green-100 text-green-600'
                  }`}>
                    {member.role}
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-gray-500">
                  <span>📞 {member.phone}</span>
                  <span>💼 {member.position}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="p-3 text-gray-600">#</th>
                  <th className="p-3 text-gray-600">Name</th>
                  <th className="p-3 text-gray-600">Email</th>
                  <th className="p-3 text-gray-600">Phone</th>
                  <th className="p-3 text-gray-600">Position</th>
                  <th className="p-3 text-gray-600">Role</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member, index) => (
                  <tr key={member.id}
                    className="border-b border-gray-100
                    hover:bg-gray-50">
                    <td className="p-3 text-gray-500">
                      {index + 1}
                    </td>
                    <td className="p-3 font-semibold 
                    text-gray-800">
                      {member.full_name}
                    </td>
                    <td className="p-3 text-gray-600">
                      {member.email}
                    </td>
                    <td className="p-3 text-gray-600">
                      {member.phone}
                    </td>
                    <td className="p-3 text-gray-600">
                      {member.position}
                    </td>
                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full
                      text-xs font-bold ${
                        member.role === 'admin'
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-green-100 text-green-600'
                      }`}>
                        {member.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Checkins - Card view on mobile, Table on desktop */}
        <div className="bg-white rounded-2xl shadow-md p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-bold
          text-gray-800 mb-4">
            ✅ Today's Check-ins ({checkins.length})
          </h2>

          {checkins.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📭</p>
              <p className="text-gray-400">
                No check-ins yet today
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {checkins.map((checkin, index) => (
                  <div key={checkin.id}
                    className="border border-gray-200 rounded-xl
                    p-3 bg-green-50 flex justify-between 
                    items-center">
                    <div>
                      <p className="font-bold text-gray-800">
                        {index + 1}. {checkin.profiles?.full_name}
                      </p>
                      <p className="text-green-600 text-xs mt-0.5">
                        ✅ Checked in
                      </p>
                    </div>
                    <span className="text-gray-600 text-sm 
                    font-medium">
                      🕐 {new Date(checkin.check_in_time)
                        .toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                    </span>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="p-3 text-gray-600">#</th>
                      <th className="p-3 text-gray-600">Name</th>
                      <th className="p-3 text-gray-600">
                        Check-in Time
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkins.map((checkin, index) => (
                      <tr key={checkin.id}
                        className="border-b border-gray-100">
                        <td className="p-3 text-gray-500">
                          {index + 1}
                        </td>
                        <td className="p-3 font-semibold 
                        text-gray-800">
                          {checkin.profiles?.full_name}
                        </td>
                        <td className="p-3 text-gray-600">
                          {new Date(checkin.check_in_time)
                            .toLocaleTimeString()}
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