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
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    fetchData()
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    } else {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('email', user.email)
        .single()
      
      if (profile?.role !== 'admin') {
        router.push('/member/dashboard')
      }
      setAdminName(profile?.full_name)
    }
  }

  const fetchData = async () => {
    // Fetch all approved members
    const { data: membersData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    // Fetch todays checkins
    const today = new Date().toISOString().split('T')[0]
    const { data: checkinsData } = await supabase
      .from('checkins')
      .select('*, profiles(full_name)')
      .eq('date', today)

    // Fetch unread suggestions count
    const { data: suggestionsData } = await supabase
      .from('suggestions')
      .select('id')
      .eq('status', 'unread')

    // Fetch pending members count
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

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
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
              Admin Panel
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-blue-200 text-sm">
            Welcome, {adminName}
          </p>

          {/* Approvals Button */}
          <button
            onClick={() => router.push('/admin/approvals')}
            className="bg-white text-blue-600 px-4 py-2 
            rounded-lg font-semibold hover:bg-blue-50
            transition duration-200 flex items-center gap-2"
          >
            👥 Approvals
            {pendingCount > 0 && (
              <span className="bg-yellow-500 text-white 
              text-xs rounded-full px-2 py-0.5">
                {pendingCount}
              </span>
            )}
          </button>

          {/* Suggestions Button */}
          <button
            onClick={() => router.push('/admin/suggestions')}
            className="bg-white text-blue-600 px-4 py-2 
            rounded-lg font-semibold hover:bg-blue-50
            transition duration-200 flex items-center gap-2"
          >
            💡 Suggestions
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white 
              text-xs rounded-full px-2 py-0.5">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="bg-white text-blue-600 px-4 py-2 
            rounded-lg font-semibold hover:bg-blue-50
            transition duration-200"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="p-6">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 
        gap-6 mb-6">
          
          {/* Total Members */}
          <div className="bg-white p-6 rounded-2xl 
          shadow-md border-l-4 border-blue-600">
            <p className="text-gray-500 text-sm">
              Total Members
            </p>
            <h2 className="text-4xl font-bold text-blue-600 mt-1">
              {members.length}
            </h2>
            <p className="text-gray-400 text-xs mt-2">
              Approved members
            </p>
          </div>

          {/* Todays Checkins */}
          <div className="bg-white p-6 rounded-2xl 
          shadow-md border-l-4 border-green-500">
            <p className="text-gray-500 text-sm">
              Today's Check-ins
            </p>
            <h2 className="text-4xl font-bold 
            text-green-500 mt-1">
              {checkins.length}
            </h2>
            <p className="text-gray-400 text-xs mt-2">
              Checked in today
            </p>
          </div>

          {/* Absent Today */}
          <div className="bg-white p-6 rounded-2xl 
          shadow-md border-l-4 border-red-500">
            <p className="text-gray-500 text-sm">
              Absent Today
            </p>
            <h2 className="text-4xl font-bold 
            text-red-500 mt-1">
              {members.length - checkins.length}
            </h2>
            <p className="text-gray-400 text-xs mt-2">
              Not checked in
            </p>
          </div>
        </div>

        {/* Pending Members Alert */}
        {pendingCount > 0 && (
          <div 
            onClick={() => router.push('/admin/approvals')}
            className="bg-yellow-50 border-2 border-yellow-400 
            rounded-2xl p-4 mb-6 flex items-center 
            justify-between cursor-pointer
            hover:bg-yellow-100 transition duration-200"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">⏳</span>
              <div>
                <p className="font-bold text-yellow-700">
                  {pendingCount} Member(s) Waiting for Approval!
                </p>
                <p className="text-yellow-600 text-sm">
                  Click here to review and approve
                </p>
              </div>
            </div>
            <span className="text-yellow-600 font-bold">
              View →
            </span>
          </div>
        )}

        {/* Members Table */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              All Members
            </h2>
          </div>

          <div className="overflow-x-auto">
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

        {/* Todays Checkins Table */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Today's Check-ins
          </h2>
          {checkins.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No check-ins yet today
            </p>
          ) : (
            <div className="overflow-x-auto">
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
          )}
        </div>

      </div>
    </div>
  )
}