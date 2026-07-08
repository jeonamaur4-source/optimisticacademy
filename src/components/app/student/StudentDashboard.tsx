'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import {
  BookOpen,
  FileText,
  Award,
  Wifi,
  User as UserIcon,
  Video,
  ChevronRight,
  Calendar,
  Loader2,
  Clock,
} from 'lucide-react'
import type { View } from '@/lib/types'

type LiveSession = {
  id: string
  title: string
  hostName: string
  scheduledAt: string
  status: string
}

type Certificate = {
  id: string
  certificateNo: string
  grade: string
  issueDate: string
  course?: { courseName: string }
}

type Enrollment = {
  id: string
  status: string
  course?: { courseName: string }
}

export default function StudentDashboard() {
  const { user, setView } = useAppStore()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .dashboard()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const myCourses = stats?.myEnrollments ?? 0
  const myCerts = stats?.myCertificates ?? 0
  const upcomingLive = (stats?.liveSessions || []).filter(
    (s: LiveSession) => s.status !== 'ENDED',
  ).length

  // Pending exams = exams from enrolled courses not yet attempted
  // Derive from enrollments + exam results count (approximation using dashboard data)
  const examResultsCount = stats?.myExamResults ?? 0

  const statCards = [
    {
      label: 'My Courses',
      value: myCourses,
      icon: BookOpen,
      color: 'text-sky-500',
      bg: 'bg-sky-50',
      view: 'student-courses' as View,
    },
    {
      label: 'My Exam Results',
      value: examResultsCount,
      icon: FileText,
      color: 'text-rose-500',
      bg: 'bg-rose-50',
      view: 'student-exams' as View,
    },
    {
      label: 'My Certificates',
      value: myCerts,
      icon: Award,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      view: 'student-certificates' as View,
    },
    {
      label: 'Upcoming Live',
      value: upcomingLive,
      icon: Wifi,
      color: 'text-violet-500',
      bg: 'bg-violet-50',
      view: 'student-live' as View,
    },
  ]

  const tiles: {
    label: string
    icon: any
    color: string
    view: View
  }[] = [
    {
      label: 'My Profile',
      icon: UserIcon,
      color: 'from-amber-400 to-amber-600',
      view: 'student-profile',
    },
    {
      label: 'My Courses',
      icon: BookOpen,
      color: 'from-sky-400 to-sky-600',
      view: 'student-courses',
    },
    {
      label: 'Take Exam',
      icon: FileText,
      color: 'from-rose-400 to-rose-600',
      view: 'student-exams',
    },
    {
      label: 'My Certificates',
      icon: Award,
      color: 'from-emerald-400 to-emerald-600',
      view: 'student-certificates',
    },
    {
      label: 'Watch Videos',
      icon: Video,
      color: 'from-sky-400 to-cyan-600',
      view: 'student-videos',
    },
    {
      label: 'Join Live Session',
      icon: Wifi,
      color: 'from-violet-400 to-violet-600',
      view: 'student-live',
    },
  ]

  const liveSessions: LiveSession[] = (stats?.liveSessions || [])
    .filter((s: LiveSession) => s.status !== 'ENDED')
    .slice(0, 4)

  const certificates: Certificate[] = (stats?.certificates || []).slice(0, 3)

  const fmtDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] || 'Student'}!`}
        subtitle="Here's an overview of your academic progress"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {loading ? '...' : s.value}
                  </p>
                </div>
                <button
                  onClick={() => setView(s.view)}
                  className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center hover:scale-110 transition-transform`}
                  aria-label={s.label}
                >
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Access Tiles */}
      <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Access</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {tiles.map((tile, i) => (
          <button key={i} onClick={() => setView(tile.view)} className="group">
            <Card
              className={`bg-gradient-to-br ${tile.color} text-white border-0 shadow-md hover:shadow-xl transition-all group-hover:scale-[1.02] cursor-pointer overflow-hidden relative`}
            >
              <CardContent className="p-4 flex flex-col items-center text-center">
                <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center mb-2 backdrop-blur-sm">
                  <tile.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-xs font-semibold leading-tight">{tile.label}</div>
                <ChevronRight className="w-3 h-3 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Upcoming Live & Recent Certificates */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Wifi className="w-5 h-5 text-violet-500" />
                Upcoming Live Sessions
              </h3>
              <button
                onClick={() => setView('student-live')}
                className="text-xs text-orange-600 hover:underline font-medium"
              >
                View All
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scroll">
              {loading ? (
                <div className="text-sm text-gray-400 text-center py-6 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Loading...
                </div>
              ) : liveSessions.length ? (
                liveSessions.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => setView('student-live')}
                  >
                    <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center flex-shrink-0">
                      <Wifi className="w-4 h-4 text-violet-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">
                        {s.title}
                      </div>
                      <div className="text-xs text-gray-500 truncate">{s.hostName}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {s.status === 'LIVE' ? (
                        <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          LIVE
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {fmtDateTime(s.scheduledAt)}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">
                  No upcoming sessions
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-500" />
                Recent Certificates
              </h3>
              <button
                onClick={() => setView('student-certificates')}
                className="text-xs text-orange-600 hover:underline font-medium"
              >
                View All
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scroll">
              {loading ? (
                <div className="text-sm text-gray-400 text-center py-6 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Loading...
                </div>
              ) : certificates.length ? (
                certificates.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => setView('student-certificates')}
                  >
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                      <Award className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">
                        {c.course?.courseName || 'Certificate'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {c.certificateNo}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 flex-shrink-0">
                      Grade {c.grade}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-6">
                  No certificates yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick tip */}
      <Card className="border-0 shadow-sm mt-6 bg-gradient-to-r from-orange-50 to-amber-50">
        <CardContent className="p-4 flex items-center gap-3">
          <Calendar className="w-5 h-5 text-orange-500 flex-shrink-0" />
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-800">Tip:</span> Check the
            Exams section regularly for new tests, and join live sessions on time
            to interact with your instructors.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
