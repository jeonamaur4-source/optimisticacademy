'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import {
  PlayCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  ListChecks,
  Award,
  Brain,
  ArrowRight,
} from 'lucide-react'

type Question = {
  id: string
  question: string
  options: string[]
  marks: number
}

type GradedResult = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  studentAnswer: number | null
  isCorrect: boolean
  marks: number
}

type TestState = 'idle' | 'loading' | 'taking' | 'submitting' | 'results'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

const resultColor = (pct: number) => {
  if (pct >= 80) return { text: 'text-emerald-600', bg: 'from-emerald-500 to-green-600', label: 'Excellent!' }
  if (pct >= 60) return { text: 'text-amber-600', bg: 'from-amber-500 to-orange-600', label: 'Good Job!' }
  if (pct >= 40) return { text: 'text-orange-600', bg: 'from-orange-500 to-rose-500', label: 'Needs Improvement' }
  return { text: 'text-red-600', bg: 'from-red-500 to-rose-600', label: 'Keep Practicing' }
}

export default function StudentPracticeTest() {
  const { user } = useAppStore()
  const [state, setState] = useState<TestState>('idle')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, number | null>>({})
  const [results, setResults] = useState<GradedResult[]>([])
  const [summary, setSummary] = useState<{
    totalMarks: number
    obtainedMarks: number
    percentage: number
    totalQuestions: number
    correctCount: number
  } | null>(null)

  const startTest = async () => {
    setState('loading')
    setQuestions([])
    setAnswers({})
    setResults([])
    setSummary(null)
    try {
      const res = await api.getPracticeTest()
      const qs = (res?.questions || []) as Question[]
      if (qs.length === 0) {
        toast.error('No practice questions available. Please enroll in a course first.')
        setState('idle')
        return
      }
      // Initialize answers as null (unanswered)
      const init: Record<string, number | null> = {}
      qs.forEach((q) => {
        init[q.id] = null
      })
      setQuestions(qs)
      setAnswers(init)
      setState('taking')
      toast.success(`Practice test started with ${qs.length} questions`)
    } catch (e: any) {
      toast.error(e.message || 'Failed to start practice test')
      setState('idle')
    }
  }

  const submitTest = async () => {
    // Only send non-null answers; unanswered ones are sent as undefined which the
    // server treats as null.
    setState('submitting')
    try {
      const cleanAnswers: Record<string, number> = {}
      for (const k of Object.keys(answers)) {
        if (typeof answers[k] === 'number') {
          cleanAnswers[k] = answers[k] as number
        }
      }
      const res = await api.submitPracticeTest({
        questions: questions.map((q) => ({
          id: q.id,
          question: q.question,
          options: q.options,
          marks: q.marks,
        })),
        answers: cleanAnswers,
      })
      setResults(res.results)
      setSummary({
        totalMarks: res.totalMarks,
        obtainedMarks: res.obtainedMarks,
        percentage: res.percentage,
        totalQuestions: res.totalQuestions,
        correctCount: res.correctCount,
      })
      setState('results')
      toast.success(`Test submitted! Score: ${res.percentage}%`)
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit test')
      setState('taking')
    }
  }

  const tryAgain = () => {
    setState('idle')
    setQuestions([])
    setAnswers({})
    setResults([])
    setSummary(null)
  }

  const answeredCount = Object.values(answers).filter((v) => v !== null && v !== undefined).length

  // ----- IDLE -----
  if (state === 'idle') {
    return (
      <div>
        <PageHeader
          title="Practice Test"
          subtitle="Daily practice questions for self-evaluation"
        />
        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
          <CardContent className="p-8 sm:p-12 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center mb-5">
              <Brain className="w-10 h-10 text-orange-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Ready for practice?
            </h2>
            <p className="text-gray-500 max-w-md mx-auto mb-6 text-sm">
              Test your knowledge with 10 randomly selected questions from your enrolled courses.
              No timer — take your time and learn at your own pace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <ListChecks className="w-4 h-4 text-orange-500" />
                10 Questions
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Instant Feedback
              </div>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <RotateCcw className="w-4 h-4 text-amber-500" />
                Unlimited Retries
              </div>
            </div>
            <Button
              onClick={startTest}
              size="lg"
              className="bg-green-600 hover:bg-green-700 text-white px-8"
            >
              <PlayCircle className="w-5 h-5 mr-2" />
              START PRACTICE TEST
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ----- LOADING -----
  if (state === 'loading') {
    return (
      <div>
        <PageHeader
          title="Practice Test"
          subtitle="Daily practice questions for self-evaluation"
        />
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3 text-orange-500" />
            <p className="text-gray-600 font-medium">Preparing your practice questions...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ----- RESULTS -----
  if (state === 'results' && summary) {
    const color = resultColor(summary.percentage)
    return (
      <div>
        <PageHeader
          title="Practice Test Results"
          subtitle="Review your answers and learn from mistakes"
          action={
            <Button
              onClick={tryAgain}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              TRY AGAIN
            </Button>
          }
        />

        {/* Score banner */}
        <Card className="border-0 shadow-sm overflow-hidden mb-5">
          <div className={`h-3 bg-gradient-to-r ${color.bg}`} />
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${color.bg} flex flex-col items-center justify-center text-white flex-shrink-0`}>
                <span className="text-3xl font-bold leading-none">{summary.percentage}%</span>
                <span className="text-xs opacity-90 mt-1">Score</span>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h2 className={`text-2xl font-bold ${color.text} mb-1`}>{color.label}</h2>
                <p className="text-gray-600 text-sm mb-3">
                  You answered <span className="font-bold text-gray-800">{summary.correctCount}</span> out of{' '}
                  <span className="font-bold text-gray-800">{summary.totalQuestions}</span> questions correctly.
                </p>
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {summary.correctCount} Correct
                  </Badge>
                  <Badge className="bg-red-100 text-red-700 hover:bg-red-100 gap-1">
                    <XCircle className="w-3 h-3" />
                    {summary.totalQuestions - summary.correctCount} Wrong
                  </Badge>
                  <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 gap-1">
                    <Award className="w-3 h-3" />
                    {summary.obtainedMarks} / {summary.totalMarks} marks
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Per-question results */}
        <div className="space-y-3">
          {results.map((r, idx) => {
            const correctText = r.options[r.correctAnswer]
            const studentText =
              r.studentAnswer !== null && r.studentAnswer >= 0
                ? r.options[r.studentAnswer]
                : null
            return (
              <Card
                key={r.id}
                className={`border-l-4 shadow-sm ${
                  r.isCorrect ? 'border-l-emerald-500' : 'border-l-red-500'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        r.isCorrect
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-red-100 text-red-600'
                      }`}
                    >
                      {r.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <XCircle className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-gray-400">
                          Q{idx + 1}
                        </span>
                        <Badge
                          variant="outline"
                          className={
                            r.isCorrect
                              ? 'border-emerald-300 text-emerald-700'
                              : 'border-red-300 text-red-700'
                          }
                        >
                          {r.isCorrect ? 'CORRECT' : studentText === null ? 'UNANSWERED' : 'INCORRECT'}
                        </Badge>
                        <span className="text-xs text-gray-400 ml-auto">
                          {r.marks > 0 ? `+${r.marks} marks` : '0 marks'}
                        </span>
                      </div>
                      <p className="font-semibold text-gray-800 mb-3">{r.question}</p>
                      <div className="space-y-1.5">
                        {r.options.map((opt, i) => {
                          const isCorrect = i === r.correctAnswer
                          const isStudent = i === r.studentAnswer
                          let cls = 'bg-gray-50 border-gray-200 text-gray-700'
                          if (isCorrect) {
                            cls = 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          } else if (isStudent && !isCorrect) {
                            cls = 'bg-red-50 border-red-300 text-red-800'
                          }
                          return (
                            <div
                              key={i}
                              className={`flex items-center gap-2 px-3 py-2 rounded-md border text-sm ${cls}`}
                            >
                              <span className="font-bold w-5">{LETTERS[i]}.</span>
                              <span className="flex-1">{opt}</span>
                              {isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                              )}
                              {isStudent && !isCorrect && (
                                <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                              )}
                            </div>
                          )
                        })}
                      </div>
                      {!r.isCorrect && (
                        <p className="text-xs text-gray-500 mt-2">
                          <span className="font-semibold">Correct answer:</span>{' '}
                          <span className="text-emerald-700 font-semibold">
                            {correctText || '—'}
                          </span>
                          {studentText && (
                            <>
                              {' '} &middot; <span className="font-semibold">Your answer:</span>{' '}
                              <span className="text-red-700 font-semibold">{studentText}</span>
                            </>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="flex justify-center mt-6">
          <Button
            onClick={tryAgain}
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            TRY AGAIN
          </Button>
        </div>
      </div>
    )
  }

  // ----- TAKING (or SUBMITTING) -----
  const progressPct = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0

  return (
    <div>
      <PageHeader
        title="Practice Test"
        subtitle="Daily practice questions for self-evaluation"
        action={
          <Button
            variant="outline"
            onClick={tryAgain}
            className="text-red-600 border-red-300 hover:bg-red-50"
          >
            Exit Test
          </Button>
        }
      />

      {/* Progress bar */}
      <Card className="border-0 shadow-sm mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-gray-600 font-medium">
              {answeredCount} of {questions.length} answered
            </span>
            <span className="text-orange-600 font-semibold">
              {Math.round(progressPct)}%
            </span>
          </div>
          <Progress value={progressPct} className="h-2" />
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const selected = answers[q.id]
          return (
            <Card key={q.id} className="border-0 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 mb-1">{q.question}</p>
                    <p className="text-xs text-gray-400">{q.marks} marks</p>
                  </div>
                </div>

                <div className="space-y-2 ml-11">
                  {q.options.map((opt, i) => {
                    const isSelected = selected === i
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setAnswers((p) => ({ ...p, [q.id]: i }))}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md border-2 text-left transition-all ${
                          isSelected
                            ? 'bg-orange-50 border-orange-500 text-orange-900 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-700 hover:border-orange-300 hover:bg-orange-50/40'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                            isSelected
                              ? 'border-orange-500 bg-orange-500 text-white'
                              : 'border-gray-300 text-gray-500'
                          }`}
                        >
                          {LETTERS[i]}
                        </span>
                        <span className="flex-1 text-sm font-medium">{opt}</span>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Submit bar (sticky on mobile) */}
      <div className="sticky bottom-0 mt-4 -mx-4 sm:mx-0 px-4 sm:px-0 py-3 bg-white/95 backdrop-blur border-t sm:border sm:rounded-lg sm:shadow-md border-gray-200 z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-gray-600">
            {answeredCount === questions.length ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                All questions answered
              </span>
            ) : (
              <span>
                <span className="font-bold text-orange-600">{questions.length - answeredCount}</span>{' '}
                question{questions.length - answeredCount !== 1 ? 's' : ''} left
              </span>
            )}
          </div>
          <Button
            onClick={submitTest}
            disabled={state === 'submitting' || answeredCount === 0}
            className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
          >
            {state === 'submitting' ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                SUBMITTING...
              </>
            ) : (
              <>
                SUBMIT TEST
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
