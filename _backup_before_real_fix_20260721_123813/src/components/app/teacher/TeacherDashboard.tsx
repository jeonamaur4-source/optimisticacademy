'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import {
  Users,
  FileText,
  Video,
  Wifi,
  Calendar,
  Loader2,
} from 'lucide-react'

export default function TeacherDashboard() {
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
    { label: 'Students', icon: Users, color: 'from-amber-400 to-amber-600', view: 'teacher-students' as const, count: stats?.totalStudents },
    { label: 'Exams', icon: FileText, color: 'from-rose-400 to-rose-600', view: 'teacher-exams' as const, count: stats?.totalExams },
    { label: 'Attendance', icon: Calendar, color: 'from-teal-400 to-teal-600', view: 'teacher-attendance' as const },
    { label: 'Videos', icon: Video, color: 'from-sky-400 to-sky-600', view: 'teacher-videos' as const, count: stats?.totalVideos },
    { label: 'Live Sessions', icon: Wifi, color: 'from-violet-400 to-violet-600', view: 'teacher-live' as const, count: stats?.totalLiveSessions },
  ]

  return (
    <div>
      <PageHeader
        title="Teacher Dashboard"
        subtitle="Manage students, exams, attendance, and live sessions"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {tiles.map((tile, i) => (
            <button key={i} onClick={() => setView(tile.view)} className="group">
              <Card className={`bg-gradient-to-br ${tile.color} text-white border-0 shadow-md hover:shadow-xl transition-all group-hover:scale-[1.02] cursor-pointer`}>
                <CardContent className="p-5 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
                    <tile.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-sm font-semibold">{tile.label}</div>
                  {tile.count !== undefined && (
                    <div className="text-2xl font-bold mt-1">{tile.count}</div>
                  )}
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
