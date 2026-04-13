'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null)
  const [checkins, setCheckins] = useState([])
  const [todayCheckin, setTodayCheckin] = useState(null)
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(false)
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

    // Get profile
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

    // Get this members checkins
    const { data: checkinsData } = await supabase
      .from('checkins')
      .select('*')
      .eq('member_id', profileData.id)
      .order('created_at', { ascending: false })
      .limit(10)

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0]
    const { data: todayData } = await supabase
      .from('checkins')
      .select('*')
      .eq('member_id', profileData.id)
      .eq('date', today)
      .single()

    setCheckins(checkinsData || [])
    setTodayCheckin(todayData)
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
      // Refresh data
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
              Member Portal
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-blue-200 text-sm">
            Welcome, {profile?.full_name}
          </p>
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

      <div className="p-6">

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-md 
        p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-600 p-4 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" 
                className="h-10 w-10 text-white" 
                fill="none" viewBox="0 0 24 24" 
                stroke="currentColor">
                <path strokeLinecap="round" 
                  strokeLinejoin="round" strokeWidth={2} 
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 
                  0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {profile?.full_name}
              </h2>
              <p className="text-gray-500">{profile?.position}</p>
              <p className="text-gray-400 text-sm">
                {profile?.email}
              </p>
              <p className="text-gray-400 text-sm">
                {profile?.phone}
              </p>
            </div>
          </div>
        </div>

        {/* Check In Card */}
        <div className="bg-white rounded-2xl shadow-md 
        p-6 mb-6 text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Today's Attendance
          </h2>
          <p className="text-gray-500 mb-6">
            {new Date().toDateString()}
          </p>

          {todayCheckin ? (
            <div>
              <div className="bg-green-100 text-green-600 
              p-4 rounded-xl mb-4">
                <p className="text-2xl mb-1">✅</p>
                <p className="font-bold text-lg">
                  Checked In!
                </p>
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
              p-4 rounded-xl mb-6">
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
                {checkingIn ? 'Checking In...' : '✅ Check In Now'}
              </button>
            </div>
          )}
        </div>

        {/* Suggestions Button Card */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            💡 Suggestions
          </h2>
          <p className="text-gray-500 mb-4">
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

        {/* Recent Checkins */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            My Recent Check-ins
          </h2>
          {checkins.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No check-ins yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="p-3 text-gray-600">#</th>
                    <th className="p-3 text-gray-600">Date</th>
                    <th className="p-3 text-gray-600">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {checkins.map((checkin, index) => (
                    <tr key={checkin.id}
                      className="border-b border-gray-100">
                      <td className="p-3 text-gray-500">
                        {index + 1}
                      </td>
                      <td className="p-3 text-gray-800 font-medium">
                        {new Date(checkin.check_in_time)
                        .toLocaleDateString()}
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