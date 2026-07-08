'use client'

import { useEffect, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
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
import StudentDashboard from '@/components/app/student/StudentDashboard'
import StudentProfile from '@/components/app/student/StudentProfile'
import StudentCourses from '@/components/app/student/StudentCourses'
import StudentExams from '@/components/app/student/StudentExams'
import StudentCertificates from '@/components/app/student/StudentCertificates'
import StudentVideos from '@/components/app/student/StudentVideos'
import StudentLive from '@/components/app/student/StudentLive'

export default function Home() {
  const { user, token, view, setUser, setView } = useAppStore()
  const [checking, setChecking] = useState(() => !!token)

  // Check session on mount
  useEffect(() => {
    if (!token) return
    let cancelled = false
    api
      .me()
      .then((res) => {
        if (cancelled) return
        setUser(res.user, token)
        if (res.user.role === 'ADMIN' && view === 'landing') {
          setView('admin-dashboard')
        } else if (res.user.role === 'STUDENT' && view === 'landing') {
          setView('student-dashboard')
        }
      })
      .catch(() => {
        if (cancelled) return
        setUser(null, null)
        setView('landing')
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-orange-700 font-medium">Loading The Optimistic Academy...</p>
        </div>
      </div>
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
        default: return <StudentDashboard />
      }
    }
  }

  return <AppShell>{renderView()}</AppShell>
}
