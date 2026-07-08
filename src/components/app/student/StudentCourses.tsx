'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  BookOpen,
  Loader2,
  Clock,
  Wallet,
  CheckCircle2,
  Info,
  Layers,
} from 'lucide-react'

type Enrollment = {
  id: string
  status: string
  paymentType: string
  paidAmount: number
  enrolledAt: string
  course: {
    id: string
    courseName: string
    courseGroup: string
    duration: number
    admissionFee: number
    tuitionFee: number
    totalFee: number
    modules: string
  }
}

type Course = {
  id: string
  courseName: string
  courseGroup: string
  duration: number
  totalFee: number
  modules: string
  _count?: { enrollments: number }
}

type Module = { name: string; subjects: string[] }

export default function StudentCourses() {
  const { user } = useAppStore()
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.studentId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false)
      return
    }
    Promise.all([
      api.listEnrollments(user.studentId),
      api.listCourses(),
    ])
      .then(([enrRes, couRes]: any[]) => {
        setEnrollments(enrRes.enrollments || [])
        setCourses(couRes.courses || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user?.studentId])

  const parseModules = (m: string): Module[] => {
    try {
      return JSON.parse(m)
    } catch {
      return []
    }
  }

  const feeProgress = (enr: Enrollment) => {
    const total = enr.course?.totalFee || 0
    const paid = enr.paidAmount || 0
    if (total === 0) return 100
    return Math.min(100, Math.round((paid / total) * 100))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading courses...
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="My Courses"
        subtitle="Courses you are currently enrolled in"
      />

      {enrollments.length === 0 ? (
        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-1">No active enrollments</p>
            <p className="text-sm text-gray-400">
              Contact the academy office to enroll in a course
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          {enrollments.map((enr) => {
            const c = enr.course
            if (!c) return null
            const modules = parseModules(c.modules)
            const progress = feeProgress(enr)
            return (
              <Card key={enr.id} className="border-0 shadow-sm overflow-hidden">
                {/* Card Header */}
                <div className="bg-gradient-to-r from-sky-500 to-cyan-600 text-white p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base leading-tight">{c.courseName}</h3>
                      <p className="text-xs text-white/80 mt-0.5">{c.courseGroup}</p>
                    </div>
                    <Badge className="bg-white/20 text-white border-0">
                      {enr.status}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-4">
                  {/* Quick Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-amber-50 rounded-lg p-2 text-center">
                      <Clock className="w-4 h-4 text-amber-500 mx-auto mb-0.5" />
                      <p className="text-[10px] text-gray-500">Duration</p>
                      <p className="text-xs font-semibold text-gray-800">{c.duration}d</p>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-2 text-center">
                      <Wallet className="w-4 h-4 text-emerald-500 mx-auto mb-0.5" />
                      <p className="text-[10px] text-gray-500">Total Fee</p>
                      <p className="text-xs font-semibold text-gray-800">₹{c.totalFee}</p>
                    </div>
                    <div className="bg-sky-50 rounded-lg p-2 text-center">
                      <CheckCircle2 className="w-4 h-4 text-sky-500 mx-auto mb-0.5" />
                      <p className="text-[10px] text-gray-500">Paid</p>
                      <p className="text-xs font-semibold text-gray-800">₹{enr.paidAmount}</p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center justify-between mb-3 p-2 rounded-md bg-gray-50">
                    <span className="text-xs text-gray-600 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-violet-500" />
                      Progress
                    </span>
                    <Badge
                      className={
                        enr.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }
                    >
                      {enr.status === 'COMPLETED' ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>

                  {/* Fee Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Fee Payment</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          progress >= 100
                            ? 'bg-emerald-500'
                            : progress >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                      <span>Paid: ₹{enr.paidAmount}</span>
                      <span>Total: ₹{c.totalFee}</span>
                    </div>
                  </div>

                  {/* Modules Accordion */}
                  {modules.length > 0 && (
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="modules" className="border-0">
                        <AccordionTrigger className="text-sm font-semibold text-gray-700 py-2 hover:no-underline">
                          <span className="flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-orange-500" />
                            Course Modules ({modules.length})
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2 pt-1">
                            {modules.map((m, i) => (
                              <div
                                key={i}
                                className="border border-gray-100 rounded-md p-2 bg-gray-50"
                              >
                                <p className="text-xs font-semibold text-gray-700 mb-1">
                                  {m.name}
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {m.subjects.map((s, j) => (
                                    <span
                                      key={j}
                                      className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600"
                                    >
                                      {s}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Available Courses Section */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-orange-500" />
            Available Courses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200">
            <Info className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Note:</span> Students cannot
              self-enroll. Please contact the academy office to enroll in a new course.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {courses.map((c) => (
              <div
                key={c.id}
                className="border border-gray-200 rounded-lg p-3 hover:shadow-sm transition-shadow"
              >
                <h4 className="text-sm font-semibold text-gray-800 mb-1">
                  {c.courseName}
                </h4>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {c.duration}d
                  </span>
                  <span className="flex items-center gap-1">
                    <Wallet className="w-3 h-3" />₹{c.totalFee}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">{c.courseGroup}</p>
              </div>
            ))}
          </div>
          {courses.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">
              No courses available
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
