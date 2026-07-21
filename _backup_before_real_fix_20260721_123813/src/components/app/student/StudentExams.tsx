'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { api, ApiError } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  FileText,
  Loader2,
  Clock,
  Award,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  X,
  Timer,
  ListChecks,
} from 'lucide-react'
import { toast } from 'sonner'

type ExamQuestion = {
  id: string
  question: string
  options: string[]
  marks: number
}

type Exam = {
  id: string
  title: string
  courseId: string
  description?: string | null
  duration: number
  totalMarks: number
  questions: ExamQuestion[] | string
  course?: { id: string; courseName: string }
  attempt?: { id: string; score: number; status: string; takenAt: string } | null
}

type ExamResult = {
  id: string
  score: number
  status: string
  takenAt: string
  exam?: {
    id: string
    title: string
    totalMarks: number
    course?: { courseName: string }
  }
}

type Enrollment = {
  id: string
  course?: { id: string }
}

type SubmitResult = {
  score: number
  status: string
  totalMarks: number
  passThreshold: number
  gradedAnswers: { questionId: string; selectedOption: number; correct: boolean; marksAwarded: number }[]
}

export default function StudentExams() {
  const { user, selectedExamId, setSelectedExamId } = useAppStore()
  const [exams, setExams] = useState<Exam[]>([])
  const [results, setResults] = useState<ExamResult[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)

  // Exam taking state
  const [takingExam, setTakingExam] = useState<Exam | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null)
  const [loadingExam, setLoadingExam] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadAll = useCallback(() => {
    if (!user?.studentId) {
      setLoading(false)
      return
    }
    setLoading(true)
    Promise.all([
      api.listExams({ studentId: user.studentId }),
      api.listExamResults({ studentId: user.studentId }),
      api.listEnrollments(user.studentId),
    ])
      .then(([exRes, rsRes, enRes]: any[]) => {
        setExams(exRes.exams || [])
        setResults(rsRes.results || [])
        setEnrollments(enRes.enrollments || [])
      })
      .catch(() => toast.error('Failed to load exams'))
      .finally(() => setLoading(false))
  }, [user?.studentId])

  useEffect(() => {
    loadAll()
    const refresh = () => loadAll()
    window.addEventListener('focus', refresh)
    const timer = window.setInterval(refresh, 30000)
    return () => {
      window.removeEventListener('focus', refresh)
      window.clearInterval(timer)
    }
  }, [loadAll])

  // Available exams: those from enrolled courses without an attempt
  const enrolledCourseIds = new Set(
    enrollments.map((e) => e.course?.id).filter(Boolean) as string[],
  )
  const takenExamIds = new Set(results.map((r) => r.exam?.id).filter(Boolean) as string[])
  const availableExams = exams.filter(
    (e) => enrolledCourseIds.has(e.courseId) && !takenExamIds.has(e.id) && !e.attempt,
  )

  const fmtDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return iso
    }
  }

  const startExam = async (examId: string) => {
    setLoadingExam(true)
    setSelectedExamId(examId)
    try {
      const res: any = await api.getExam(examId)
      const ex: Exam = res.exam
      if (!ex) throw new Error('Exam not found')
      let qs: ExamQuestion[] = []
      if (Array.isArray(ex.questions)) qs = ex.questions
      else {
        try {
          qs = JSON.parse(ex.questions as string)
        } catch {
          qs = []
        }
      }
      setTakingExam({ ...ex, questions: qs })
      setAnswers({})
      setTimeLeft(ex.duration * 60)
      setSubmitResult(null)
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to load exam'
      toast.error(msg)
      setSelectedExamId(null)
    } finally {
      setLoadingExam(false)
    }
  }

  const submitExam = useCallback(
    async (auto = false) => {
      if (!takingExam || !user?.studentId) return
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      setSubmitting(true)
      try {
        const answerArr = (takingExam.questions as ExamQuestion[]).map((q) => ({
          questionId: q.id,
          selectedOption: answers[q.id] ?? -1,
        }))
        const res: any = await api.submitExam(takingExam.id, {
          studentId: user.studentId,
          answers: answerArr,
        })
        setSubmitResult({
          score: res.score,
          status: res.status,
          totalMarks: res.totalMarks,
          passThreshold: res.passThreshold,
          gradedAnswers: res.gradedAnswers || [],
        })
        if (auto) toast.info('Time up! Exam auto-submitted.')
        loadAll()
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : 'Failed to submit exam'
        toast.error(msg)
      } finally {
        setSubmitting(false)
      }
    },
    [takingExam, answers, user?.studentId, loadAll],
  )

  // Timer effect
  useEffect(() => {
    if (!takingExam || submitResult) return
    if (timeLeft <= 0) {
      // Auto submit
      submitExam(true)
      return
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current)
            timerRef.current = null
          }
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [takingExam, submitResult])

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (takingExam && timeLeft === 0 && !submitResult && !submitting) {
      submitExam(true)
    }
  }, [timeLeft, takingExam, submitResult, submitting])

  const closeExam = () => {
    if (submitResult) {
      // Just close result view, then close whole exam
      setTakingExam(null)
      setSubmitResult(null)
      setAnswers({})
      setTimeLeft(0)
      setSelectedExamId(null)
      return
    }
    // Confirm before closing if exam in progress
    if (
      window.confirm(
        'Are you sure you want to leave? Your progress will be lost.',
      )
    ) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      setTakingExam(null)
      setSubmitResult(null)
      setAnswers({})
      setTimeLeft(0)
      setSelectedExamId(null)
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const answeredCount = takingExam
    ? (takingExam.questions as ExamQuestion[]).filter((q) => answers[q.id] !== undefined).length
    : 0
  const totalQuestions = takingExam ? (takingExam.questions as ExamQuestion[]).length : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading exams...
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="My Exams"
        subtitle="Take available exams and view your results"
      />

      {/* Available Exams */}
      <div className="mb-8">
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-rose-500" />
          Available Exams
          {availableExams.length > 0 && (
            <Badge className="bg-rose-100 text-rose-700">{availableExams.length}</Badge>
          )}
        </h2>
        {availableExams.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No pending exams</p>
              <p className="text-xs text-gray-400">
                You are all caught up! Check back later for new exams.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableExams.map((ex) => (
              <Card key={ex.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-rose-500" />
                    </div>
                    <Badge className="bg-amber-100 text-amber-700">PENDING</Badge>
                  </div>
                  <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">
                    {ex.title}
                  </h3>
                  {ex.course?.courseName && (
                    <p className="text-xs text-gray-500 mb-3">{ex.course.courseName}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      {ex.duration} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      {ex.totalMarks} marks
                    </span>
                    <span className="flex items-center gap-1">
                      <ListChecks className="w-3.5 h-3.5 text-sky-500" />
                      {Array.isArray(ex.questions)
                        ? ex.questions.length
                        : (() => {
                            try {
                              return JSON.parse(ex.questions as string).length
                            } catch {
                              return 0
                            }
                          })()}{' '}
                      Qs
                    </span>
                  </div>
                  <Button
                    onClick={() => startExam(ex.id)}
                    disabled={loadingExam && selectedExamId === ex.id}
                    className="w-full bg-gradient-to-r from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white"
                  >
                    {loadingExam && selectedExamId === ex.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                    START EXAM
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Completed Exams */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-500" />
          Completed Exams
        </h2>
        {results.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-8 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No exam attempts yet</p>
              <p className="text-xs text-gray-400">
                Your completed exam results will appear here
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">Exam</TableHead>
                      <TableHead className="font-semibold">Course</TableHead>
                      <TableHead className="font-semibold">Score</TableHead>
                      <TableHead className="font-semibold">Result</TableHead>
                      <TableHead className="font-semibold">Date Taken</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((r) => {
                      const total = r.exam?.totalMarks || 100
                      const pct = Math.round((r.score / total) * 100)
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium text-gray-800">
                            {r.exam?.title || 'Exam'}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {r.exam?.course?.courseName || '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            <span className="font-semibold text-gray-800">{r.score}</span>
                            <span className="text-gray-400">/{total}</span>
                            <span className="text-xs text-gray-400 ml-1">({pct}%)</span>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                r.status === 'PASS'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-red-100 text-red-700'
                              }
                            >
                              {r.status === 'PASS' ? (
                                <CheckCircle2 className="w-3 h-3 mr-0.5" />
                              ) : (
                                <XCircle className="w-3 h-3 mr-0.5" />
                              )}
                              {r.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-500">
                            {fmtDateTime(r.takenAt)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Exam Taking Full-screen Modal */}
      {takingExam && (
        <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <FileText className="w-5 h-5 text-orange-400 flex-shrink-0" />
              <div className="min-w-0">
                <h3 className="font-bold text-sm truncate">{takingExam.title}</h3>
                {takingExam.course?.courseName && (
                  <p className="text-xs text-gray-400 truncate">
                    {takingExam.course.courseName}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-mono font-bold text-sm ${
                  timeLeft < 60
                    ? 'bg-red-500/20 text-red-300 animate-pulse'
                    : 'bg-white/10 text-white'
                }`}
              >
                <Timer className="w-4 h-4" />
                {formatTime(timeLeft)}
              </div>
              <div className="text-xs text-gray-400 hidden sm:block">
                {answeredCount}/{totalQuestions} answered
              </div>
              <Button
                size="sm"
                onClick={closeExam}
                variant="ghost"
                className="text-white hover:bg-white/10 hover:text-white"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Exit</span>
              </Button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto custom-scroll">
            <div className="max-w-3xl mx-auto p-4 sm:p-6">
              {submitResult ? (
                <ResultView
                  result={submitResult}
                  exam={takingExam}
                  onClose={closeExam}
                />
              ) : (
                <>
                  {/* Exam info bar */}
                  <Card className="border-0 shadow-sm mb-4 bg-orange-50">
                    <CardContent className="p-4 flex flex-wrap items-center gap-4 text-sm">
                      <span className="flex items-center gap-1.5 text-gray-700">
                        <Clock className="w-4 h-4 text-amber-500" />
                        Duration: <strong>{takingExam.duration} min</strong>
                      </span>
                      <span className="flex items-center gap-1.5 text-gray-700">
                        <Award className="w-4 h-4 text-emerald-500" />
                        Total Marks: <strong>{takingExam.totalMarks}</strong>
                      </span>
                      <span className="flex items-center gap-1.5 text-gray-700">
                        <ListChecks className="w-4 h-4 text-sky-500" />
                        Questions: <strong>{totalQuestions}</strong>
                      </span>
                      <span className="ml-auto text-xs text-gray-500">
                        Pass: 40%
                      </span>
                    </CardContent>
                  </Card>

                  {/* Questions */}
                  <div className="space-y-4">
                    {(takingExam.questions as ExamQuestion[]).map((q, idx) => (
                      <Card key={q.id} className="border-0 shadow-sm">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3 mb-4">
                            <span className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                              {idx + 1}
                            </span>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-800 leading-relaxed">
                                {q.question}
                              </p>
                              <span className="text-[10px] text-gray-400 mt-0.5 inline-block">
                                {q.marks} marks
                              </span>
                            </div>
                          </div>
                          <div className="space-y-2 pl-10">
                            {q.options.map((opt, oi) => {
                              const selected = answers[q.id] === oi
                              return (
                                <label
                                  key={oi}
                                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                    selected
                                      ? 'border-orange-500 bg-orange-50'
                                      : 'border-gray-200 hover:bg-gray-50'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`q-${q.id}`}
                                    checked={selected}
                                    onChange={() =>
                                      setAnswers((a) => ({ ...a, [q.id]: oi }))
                                    }
                                    className="w-4 h-4 accent-orange-500"
                                  />
                                  <span
                                    className={`text-sm ${selected ? 'font-medium text-orange-700' : 'text-gray-700'}`}
                                  >
                                    {opt}
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Submit Bar */}
                  <div className="sticky bottom-0 mt-6 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-white border-t border-gray-200 flex items-center justify-between gap-3">
                    <div className="text-sm text-gray-600">
                      <span className="font-bold text-gray-800">{answeredCount}</span>
                      <span className="text-gray-400">/{totalQuestions} answered</span>
                      {answeredCount < totalQuestions && (
                        <span className="text-xs text-amber-600 ml-2 flex items-center gap-1 sm:inline-flex">
                          <AlertTriangle className="w-3 h-3" />
                          {totalQuestions - answeredCount} unanswered
                        </span>
                      )}
                    </div>
                    <Button
                      onClick={() => submitExam(false)}
                      disabled={submitting}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      SUBMIT EXAM
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ResultView({
  result,
  exam,
  onClose,
}: {
  result: SubmitResult
  exam: Exam
  onClose: () => void
}) {
  const pct = Math.round((result.score / result.totalMarks) * 100)
  const passed = result.status === 'PASS'
  return (
    <Card className="border-0 shadow-sm max-w-md mx-auto mt-8">
      <CardContent className="p-8 text-center">
        <div
          className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
            passed
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-red-100 text-red-600'
          }`}
        >
          {passed ? (
            <CheckCircle2 className="w-12 h-12" />
          ) : (
            <XCircle className="w-12 h-12" />
          )}
        </div>
        <h2 className={`text-2xl font-bold mb-1 ${passed ? 'text-emerald-600' : 'text-red-600'}`}>
          {passed ? 'PASSED!' : 'FAILED'}
        </h2>
        <p className="text-sm text-gray-500 mb-6">{exam.title}</p>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-orange-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-500 uppercase">Score</p>
            <p className="text-lg font-bold text-orange-600">{result.score}</p>
          </div>
          <div className="bg-sky-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-500 uppercase">Total</p>
            <p className="text-lg font-bold text-sky-600">{result.totalMarks}</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-[10px] text-gray-500 uppercase">Percentage</p>
            <p className="text-lg font-bold text-emerald-600">{pct}%</p>
          </div>
        </div>

        <div
          className={`text-sm p-3 rounded-lg mb-6 ${
            passed
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          Pass threshold: {Math.round(result.passThreshold)} marks (40%)
        </div>

        <Button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
        >
          Back to Exams
        </Button>
      </CardContent>
    </Card>
  )
}
