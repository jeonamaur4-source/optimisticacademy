'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import type { SessionUser } from '@/lib/types'
import Landing from '@/components/app/Landing'
import Login from '@/components/app/Login'
import AppShell from '@/components/app/AppShell'
import AdminDashboard from '@/components/app/admin/AdminDashboard'
import AdminStudents from '@/components/app/admin/AdminStudents'
import AdminStudentDetail from '@/components/app/admin/AdminStudentDetail'
import AdminCourses from '@/components/app/admin/AdminCourses'
import AdminDates from '@/components/app/admin/AdminDates'
import AdminCertificates from '@/components/app/admin/AdminCertificates'
import AdminExams from '@/components/app/admin/AdminExams'
import AdminVideos from '@/components/app/admin/AdminVideos'
import AdminLiveSessions from '@/components/app/admin/AdminLiveSessions'
import AdminAttendance from '@/components/app/admin/AdminAttendance'
import AdminFeeReceipts from '@/components/app/admin/AdminFeeReceipts'
import StudentDashboard from '@/components/app/student/StudentDashboard'
import StudentProfile from '@/components/app/student/StudentProfile'
import StudentCourses from '@/components/app/student/StudentCourses'
import StudentExams from '@/components/app/student/StudentExams'
import StudentCertificates from '@/components/app/student/StudentCertificates'
import StudentVideos from '@/components/app/student/StudentVideos'
import StudentLive from '@/components/app/student/StudentLive'
import StudentPracticeTest from '@/components/app/student/StudentPracticeTest'
import StudentFeeReceipts from '@/components/app/student/StudentFeeReceipts'
import VerifyCertificate from '@/components/app/VerifyCertificate'
import { Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

type LiveSession = {
  id: string
  title: string
  description?: string | null
  hostName: string
  roomId: string
  status: string
  scheduledAt?: string
  meetingLink?: string | null
}

function AutoJoinHandler({
  roomId,
  user: _user,
  onClose,
}: {
  roomId: string
  user: SessionUser
  onClose: () => void
}) {
  const [session, setSession] = useState<LiveSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .listLiveSessions()
      .then((res: any) => {
        if (cancelled) return
        const sessions: LiveSession[] = res.liveSessions || res || []
        const found = sessions.find((s) => s.roomId === roomId)
        if (found) {
          setSession(found)
        } else {
          setError(
            'Live session not found. It may have ended or the link is invalid.',
          )
        }
      })
      .catch(() => {
        if (cancelled) return
        setError('Failed to load live session. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [roomId])

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-sm w-full text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3 text-orange-500" />
          <p className="text-gray-700 font-medium">Finding live session...</p>
          <p className="text-xs text-gray-400 mt-1">Room: {roomId}</p>
        </div>
      </div>
    )
  }

  if (error || !session) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-sm w-full text-center">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 text-red-500" />
          <p className="text-gray-700 font-medium mb-1">
            Cannot join session
          </p>
          <p className="text-xs text-gray-500 mb-4">
            {error || 'Unknown error'}
          </p>
          <Button onClick={onClose} className="bg-orange-500 hover:bg-orange-600 text-white">
            Close
          </Button>
        </div>
      </div>
    )
  }

  // Only allow joining if session is LIVE
  if (session.status !== 'LIVE') {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-sm w-full text-center">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
          <p className="text-gray-700 font-medium mb-1">
            Session not live yet
          </p>
          <p className="text-xs text-gray-500 mb-4">
            This session is currently{' '}
            <span className="font-semibold">{session.status}</span>. Please wait
            for the host to start it.
          </p>
          <Button onClick={onClose} className="bg-orange-500 hover:bg-orange-600 text-white">
            Close
          </Button>
        </div>
      </div>
    )
  }

  // Session is LIVE - open meeting link in new tab (Vercel-compatible)
  if (session.meetingLink) {
    // Open meeting link and close handler
    if (typeof window !== 'undefined') {
      window.open(session.meetingLink, '_blank', 'noopener,noreferrer')
    }
    // Auto-close after opening
    setTimeout(onClose, 100)
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-8 max-w-sm w-full text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3 text-emerald-500" />
          <p className="text-gray-700 font-medium">Opening live session...</p>
          <p className="text-xs text-gray-400 mt-1">
            The meeting link has been opened in a new tab.
          </p>
          <Button
            onClick={onClose}
            className="mt-4 bg-orange-500 hover:bg-orange-600 text-white"
          >
            Close
          </Button>
        </div>
      </div>
    )
  }

  // LIVE but no meeting link set
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-8 max-w-sm w-full text-center">
        <AlertCircle className="w-10 h-10 mx-auto mb-3 text-red-500" />
        <p className="text-gray-700 font-medium mb-1">
          No meeting link set
        </p>
        <p className="text-xs text-gray-500 mb-4">
          This live session does not have a meeting link (Google Meet / Zoom / YouTube).
          Please contact your teacher.
        </p>
        <Button onClick={onClose} className="bg-orange-500 hover:bg-orange-600 text-white">
          Close
        </Button>
      </div>
    </div>
  )
}

export default function Home() {
  const { user, token, view, setUser, setView } = useAppStore()
  const [checking, setChecking] = useState(() => !!token)
  const [joinRoomId, setJoinRoomId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    return params.get('join')
  })
  const [verifyMode, setVerifyMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const params = new URLSearchParams(window.location.search)
    return params.has('verify')
  })

  // Check session on mount
  useEffect(() => {
    if (!token) return
    let cancelled = false
    // Fallback timeout - if API doesn't respond in 6s, show landing page
    const fallback = setTimeout(() => {
      if (!cancelled) {
        setUser(null, null)
        setView('landing')
        setChecking(false)
      }
    }, 6000)
    api
      .me()
      .then((res) => {
        if (cancelled) return
        clearTimeout(fallback)
        setUser(res.user, token)
        if (res.user.role === 'ADMIN' && view === 'landing') {
          setView('admin-dashboard')
        } else if (res.user.role === 'STUDENT' && view === 'landing') {
          setView('student-dashboard')
        }
      })
      .catch(() => {
        if (cancelled) return
        clearTimeout(fallback)
        setUser(null, null)
        setView('landing')
      })
      .finally(() => {
        if (!cancelled) {
          clearTimeout(fallback)
          setChecking(false)
        }
      })
    return () => {
      cancelled = true
      clearTimeout(fallback)
    }
  }, [])

  // Detect ?join=ROOM_ID URL parameter for auto-joining a live session
  // (read once on mount via useState initializer above)

  const clearJoinParam = () => {
    setJoinRoomId(null)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('join')
      window.history.replaceState({}, '', url.toString())
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-orange-700 font-medium">
            Loading The Optimistic Academy...
          </p>
        </div>
      </div>
    )
  }

  // Verify mode (accessible without login - for QR code verification)
  if (verifyMode || view === 'verify') {
    return (
      <VerifyCertificate
        onBack={() => {
          setVerifyMode(false)
          setView('landing')
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href)
            url.searchParams.delete('verify')
            window.history.replaceState({}, '', url.toString())
          }
        }}
      />
    )
  }

  // Not logged in
  if (!user) {
    if (view === 'login') return <Login />
    return <Landing />
  }

  // Logged in - render based on view
  const isAdmin = user.role === 'ADMIN'

  const renderView = () => {
    if (isAdmin) {
      switch (view) {
        case 'admin-dashboard': return <AdminDashboard />
        case 'admin-students': return <AdminStudents />
        case 'admin-student-detail': return <AdminStudentDetail />
        case 'admin-courses': return <AdminCourses />
        case 'admin-dates': return <AdminDates />
        case 'admin-certificates': return <AdminCertificates />
        case 'admin-exams': return <AdminExams />
        case 'admin-videos': return <AdminVideos />
        case 'admin-live': return <AdminLiveSessions />
        case 'admin-attendance': return <AdminAttendance />
        case 'admin-fee-receipts': return <AdminFeeReceipts />
        default: return <AdminDashboard />
      }
    } else {
      switch (view) {
        case 'student-dashboard': return <StudentDashboard />
        case 'student-profile': return <StudentProfile />
        case 'student-courses': return <StudentCourses />
        case 'student-exams': return <StudentExams />
        case 'student-certificates': return <StudentCertificates />
        case 'student-videos': return <StudentVideos />
        case 'student-live': return <StudentLive />
        case 'student-practice': return <StudentPracticeTest />
        case 'student-fee-receipts': return <StudentFeeReceipts />
        default: return <StudentDashboard />
      }
    }
  }

  return (
    <>
      <AppShell>{renderView()}</AppShell>
      {joinRoomId && user && (
        <AutoJoinHandler
          roomId={joinRoomId}
          user={user}
          onClose={clearJoinParam}
        />
      )}
    </>
  )
}
