 'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminApprovals() {
  const [pending, setPending] = useState([])
  const [approved, setApproved] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    // Fetch pending members
    const { data: pendingData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    // Fetch approved members
    const { data: approvedData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    setPending(pendingData || [])
    setApproved(approvedData || [])
    setLoading(false)
  }

  const handleApprove = async (id) => {
    await supabase
      .from('profiles')
      .update({ status: 'approved' })
      .eq('id', id)

    fetchMembers()
  }

  const handleReject = async (id) => {
    await supabase
      .from('profiles')
      .update({ status: 'rejected' })
      .eq('id', id)

    fetchMembers()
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
              Member Approvals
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

        {/* Pending Members */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              Pending Approvals
            </h2>
            {pending.length > 0 && (
              <span className="bg-yellow-500 text-white 
              text-xs rounded-full px-2 py-1 font-bold">
                {pending.length}
              </span>
            )}
          </div>

          {pending.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No pending approvals
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="p-3 text-gray-600">#</th>
                    <th className="p-3 text-gray-600">Name</th>
                    <th className="p-3 text-gray-600">Email</th>
                    <th className="p-3 text-gray-600">Phone</th>
                    <th className="p-3 text-gray-600">
                      Position
                    </th>
                    <th className="p-3 text-gray-600">
                      Registered
                    </th>
                    <th className="p-3 text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((member, index) => (
                    <tr key={member.id}
                      className="border-b border-gray-100">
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
                      <td className="p-3 text-gray-400 text-sm">
                        {new Date(member.created_at)
                        .toLocaleDateString()}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => 
                              handleApprove(member.id)}
                            className="bg-green-500 text-white 
                            px-3 py-1 rounded-lg text-sm
                            hover:bg-green-600 font-semibold
                            transition duration-200"
                          >
                            ✅ Approve
                          </button>
                          <button
                            onClick={() => 
                              handleReject(member.id)}
                            className="bg-red-500 text-white 
                            px-3 py-1 rounded-lg text-sm
                            hover:bg-red-600 font-semibold
                            transition duration-200"
                          >
                            ❌ Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Approved Members */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Approved Members
          </h2>

          {approved.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No approved members yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="p-3 text-gray-600">#</th>
                    <th className="p-3 text-gray-600">Name</th>
                    <th className="p-3 text-gray-600">Email</th>
                    <th className="p-3 text-gray-600">Phone</th>
                    <th className="p-3 text-gray-600">
                      Position
                    </th>
                    <th className="p-3 text-gray-600">Role</th>
                    <th className="p-3 text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {approved.map((member, index) => (
                    <tr key={member.id}
                      className="border-b border-gray-100">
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
                      <td className="p-3">
                        <span className="bg-green-100 
                        text-green-600 px-3 py-1 rounded-full 
                        text-xs font-bold">
                          ✅ approved
                        </span>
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
