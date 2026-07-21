'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/app/AppShell'
import {
  Users,
  FileText,
  Award,
  Video,
  Wifi,
  Calendar,
  BookOpen,
  TrendingUp,
  Clock,
  ChevronRight,
  UserPlus,
} from 'lucide-react'

export default function AdminDashboard() {
  const setView = useAppStore((s) => s.setView)
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.dashboard()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const tiles = [
    { label: 'Students', icon: Users, color: 'from-amber-400 to-amber-600', view: 'admin-students' as const, count: stats?.totalStudents },
    { label: 'Exams', icon: FileText, color: 'from-rose-400 to-rose-600', view: 'admin-exams' as const, count: stats?.totalExams },
    { label: 'Certificates', icon: Award, color: 'from-emerald-400 to-emerald-600', view: 'admin-certificates' as const, count: stats?.totalCertificates },
    { label: 'Videos', icon: Video, color: 'from-sky-400 to-sky-600', view: 'admin-videos' as const, count: stats?.totalVideos },
    { label: 'Live Sessions', icon: Wifi, color: 'from-violet-400 to-violet-600', view: 'admin-live' as const, count: stats?.totalLiveSessions },
    { label: 'Important Dates', icon: Calendar, color: 'from-yellow-400 to-yellow-600', view: 'admin-dates' as const, count: stats?.upcomingDates?.length },
    { label: 'Courses', icon: BookOpen, color: 'from-orange-400 to-orange-600', view: 'admin-students' as const, count: stats?.totalCourses },
    { label: 'Add Student', icon: UserPlus, color: 'from-teal-400 to-teal-600', view: 'admin-students' as const },
  ]

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Welcome back! Here's an overview of your academy"
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Total Courses', value: stats?.totalCourses || 0, icon: BookOpen, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Certificates', value: stats?.totalCertificates || 0, icon: Award, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Live Sessions', value: stats?.totalLiveSessions || 0, icon: Wifi, color: 'text-violet-500', bg: 'bg-violet-50' },
        ].map((s, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{s.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{loading ? '...' : s.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Dashboard Tiles Grid - like the reference image */}
      <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Access</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        {tiles.map((tile, i) => (
          <button
            key={i}
            onClick={() => setView(tile.view)}
            className="group"
          >
            <Card className={`bg-gradient-to-br ${tile.color} text-white border-0 shadow-md hover:shadow-xl transition-all group-hover:scale-[1.02] cursor-pointer overflow-hidden relative`}>
              <CardContent className="p-5 flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3 backdrop-blur-sm">
                  <tile.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-sm font-semibold leading-tight">{tile.label}</div>
                {tile.count !== undefined && (
                  <div className="text-2xl font-bold mt-1">{loading ? '...' : tile.count}</div>
                )}
                <ChevronRight className="w-4 h-4 mt-2 opacity-0 group-hover:opacity-100 transition-opacity" />
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      {/* Recent Students & Upcoming Dates */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                Recent Students
              </h3>
              <button
                onClick={() => setView('admin-students')}
                className="text-xs text-orange-600 hover:underline font-medium"
              >
                View All
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scroll">
              {loading ? (
                <p className="text-sm text-gray-400 text-center py-4">Loading...</p>
              ) : stats?.recentStudents?.length ? (
                stats.recentStudents.map((s: any) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      useAppStore.getState().setSelectedStudentId(s.id)
                      setView('admin-student-detail')
                    }}
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold">
                      {s.studentName.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{s.studentName}</div>
                      <div className="text-xs text-gray-500">{s.accountNo}</div>
                    </div>
                    <span className="text-xs text-gray-400">{s.admissionDate}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No students yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-yellow-500" />
                Upcoming Dates
              </h3>
              <button
                onClick={() => setView('admin-dates')}
                className="text-xs text-orange-600 hover:underline font-medium"
              >
                View All
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto custom-scroll">
              {loading ? (
                <p className="text-sm text-gray-400 text-center py-4">Loading...</p>
              ) : stats?.upcomingDates?.length ? (
                stats.upcomingDates.map((d: any) => (
                  <div key={d.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                    <div className="w-10 h-10 rounded-lg bg-yellow-50 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-yellow-600 leading-none">
                        {new Date(d.date).getDate()}
                      </span>
                      <span className="text-[10px] text-yellow-500 leading-none mt-0.5">
                        {new Date(d.date).toLocaleString('en', { month: 'short' })}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800 truncate">{d.title}</div>
                      <div className="text-xs text-gray-500 truncate">{d.description}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      d.type === 'EXAM' ? 'bg-rose-100 text-rose-700' :
                      d.type === 'HOLIDAY' ? 'bg-sky-100 text-sky-700' :
                      d.type === 'RESULT' ? 'bg-emerald-100 text-emerald-700' :
                      d.type === 'ADMISSION' ? 'bg-amber-100 text-amber-700' :
                      'bg-violet-100 text-violet-700'
                    }`}>
                      {d.type}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">No upcoming dates</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
