'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminApprovals() {
  const [pending, setPending] = useState([])
  const [approved, setApproved] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    const { data: pendingData } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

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

  // ✅ Delete member completely
  const handleDelete = async (member) => {
    setDeleting(true)
    
    // Delete checkins first
    await supabase
      .from('checkins')
      .delete()
      .eq('user_id', member.id)

    // Delete suggestions
    await supabase
      .from('suggestions')
      .delete()
      .eq('user_id', member.id)

    // Delete profile
    await supabase
      .from('profiles')
      .delete()
      .eq('id', member.id)

    setDeleteConfirm(null)
    setDeleting(false)
    fetchMembers()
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

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50
        flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl
          p-6 w-full max-w-sm">
            <div className="text-center mb-4">
              <div className="bg-red-100 rounded-full p-4
              w-16 h-16 mx-auto mb-3 flex items-center
              justify-center">
                <span className="text-3xl">🗑️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                Delete Member?
              </h3>
              <p className="text-gray-500 mt-2 text-sm">
                Are you sure you want to delete
              </p>
              <p className="font-bold text-red-600 text-lg">
                {deleteConfirm.full_name}
              </p>
              <p className="text-gray-400 text-xs mt-1">
                This will permanently delete their account,
                check-ins and all data!
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-gray-100 text-gray-700
                py-3 rounded-xl font-semibold
                hover:bg-gray-200 transition duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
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
              <h1 className="font-bold text-base">
                Group Management
              </h1>
              <p className="text-blue-200 text-xs">
                Member Approvals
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

        {/* Pending Members */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6 mb-4 md:mb-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg md:text-xl font-bold
            text-gray-800">
              ⏳ Pending Approvals
            </h2>
            {pending.length > 0 && (
              <span className="bg-yellow-500 text-white
              text-xs rounded-full px-2 py-1 font-bold">
                {pending.length}
              </span>
            )}
          </div>

          {pending.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">✅</p>
              <p className="text-gray-400">
                No pending approvals
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {pending.map((member, index) => (
                  <div key={member.id}
                    className="border-2 border-yellow-200
                    rounded-xl p-4 bg-yellow-50">
                    <div className="flex justify-between
                    items-start mb-3">
                      <div>
                        <p className="font-bold text-gray-800">
                          {index + 1}. {member.full_name}
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {member.email}
                        </p>
                        <p className="text-gray-500 text-xs">
                          📞 {member.phone}
                        </p>
                        <p className="text-gray-500 text-xs">
                          💼 {member.position}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          🗓️ {new Date(member.created_at)
                            .toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(member.id)}
                        className="flex-1 bg-green-500 text-white
                        py-2 rounded-lg text-sm font-semibold
                        hover:bg-green-600 transition duration-200"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => handleReject(member.id)}
                        className="flex-1 bg-red-500 text-white
                        py-2 rounded-lg text-sm font-semibold
                        hover:bg-red-600 transition duration-200"
                      >
                        ❌ Reject
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(member)}
                        className="bg-gray-700 text-white
                        px-3 py-2 rounded-lg text-sm font-semibold
                        hover:bg-gray-800 transition duration-200"
                      >
                        🗑️
                      </button>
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
                      <th className="p-3 text-gray-600">Name</th>
                      <th className="p-3 text-gray-600">Email</th>
                      <th className="p-3 text-gray-600">Phone</th>
                      <th className="p-3 text-gray-600">Position</th>
                      <th className="p-3 text-gray-600">Registered</th>
                      <th className="p-3 text-gray-600">Actions</th>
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
                            <button
                              onClick={() =>
                                setDeleteConfirm(member)}
                              className="bg-gray-700 text-white
                              px-3 py-1 rounded-lg text-sm
                              hover:bg-gray-800 font-semibold
                              transition duration-200"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Approved Members */}
        <div className="bg-white rounded-2xl shadow-md
        p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-bold
          text-gray-800 mb-4">
            ✅ Approved Members ({approved.length})
          </h2>

          {approved.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📭</p>
              <p className="text-gray-400">
                No approved members yet
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {approved.map((member, index) => (
                  <div key={member.id}
                    className="border border-gray-200
                    rounded-xl p-4 bg-gray-50">
                    <div className="flex justify-between
                    items-start mb-3">
                      <div>
                        <p className="font-bold text-gray-800">
                          {index + 1}. {member.full_name}
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {member.email}
                        </p>
                        <p className="text-gray-500 text-xs">
                          📞 {member.phone}
                        </p>
                        <p className="text-gray-500 text-xs">
                          💼 {member.position}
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
                    {/* Delete Button for approved members */}
                    <button
                      onClick={() => setDeleteConfirm(member)}
                      className="w-full bg-red-50 text-red-600
                      border border-red-200 py-2 rounded-lg
                      text-sm font-semibold hover:bg-red-100
                      transition duration-200"
                    >
                      🗑️ Remove Member
                    </button>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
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
                      <th className="p-3 text-gray-600">Status</th>
                      <th className="p-3 text-gray-600">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approved.map((member, index) => (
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
                        <td className="p-3">
                          <span className="bg-green-100
                          text-green-600 px-3 py-1 rounded-full
                          text-xs font-bold">
                            ✅ Approved
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() =>
                              setDeleteConfirm(member)}
                            className="bg-red-500 text-white
                            px-3 py-1 rounded-lg text-sm
                            hover:bg-red-600 font-semibold
                            transition duration-200"
                          >
                            🗑️ Remove
                          </button>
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