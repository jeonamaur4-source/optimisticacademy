'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  FileText,
  Clock,
  Award,
  X,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  HelpCircle,
} from 'lucide-react'

type Question = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
}

type Exam = {
  id: string
  title: string
  courseId: string
  description: string | null
  duration: number
  totalMarks: number
  questions: string | Question[]
  createdAt: string
  updatedAt: string
  course?: { id: string; courseName: string }
}

type ExamResult = {
  id: string
  studentId: string
  examId: string
  score: number
  status: string
  answers: string | null
  takenAt: string
  student?: { id: string; studentName: string; accountNo: string; email: string }
}

const emptyQuestion = (): Question => ({
  id: Math.random().toString(36).slice(2, 11),
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  marks: 1,
})

export default function AdminExams() {
  const [exams, setExams] = useState<Exam[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Exam | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Form state
  const [form, setForm] = useState({
    title: '',
    courseId: '',
    description: '',
    duration: '60',
    totalMarks: '100',
  })
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()])

  // View state
  const [viewExam, setViewExam] = useState<any>(null)
  const [results, setResults] = useState<ExamResult[]>([])
  const [loadingResults, setLoadingResults] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [examsRes, coursesRes] = await Promise.all([
        api.listExams(),
        api.listCourses(),
      ])
      setExams((examsRes as any).exams || [])
      setCourses((coursesRes as any).courses || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load exams')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filter
  const filtered = exams.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase())
  )

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const openCreate = () => {
    setEditing(null)
    setForm({
      title: '',
      courseId: courses[0]?.id || '',
      description: '',
      duration: '60',
      totalMarks: '100',
    })
    setQuestions([emptyQuestion()])
    setFormOpen(true)
  }

  const openEdit = (exam: Exam) => {
    setEditing(exam)
    // Parse questions
    let parsedQuestions: Question[] = []
    try {
      const raw =
        typeof exam.questions === 'string'
          ? JSON.parse(exam.questions)
          : exam.questions
      if (Array.isArray(raw)) {
        parsedQuestions = raw.map((q: any) => ({
          id: q.id || Math.random().toString(36).slice(2, 11),
          question: q.question || '',
          options: Array.isArray(q.options) ? q.options : ['', '', '', ''],
          correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
          marks: typeof q.marks === 'number' ? q.marks : 1,
        }))
      }
    } catch {
      parsedQuestions = []
    }
    if (parsedQuestions.length === 0) parsedQuestions = [emptyQuestion()]

    setForm({
      title: exam.title,
      courseId: exam.courseId,
      description: exam.description || '',
      duration: String(exam.duration),
      totalMarks: String(exam.totalMarks),
    })
    setQuestions(parsedQuestions)
    setFormOpen(true)
  }

  const openView = async (exam: Exam) => {
    setViewOpen(true)
    setViewExam(null)
    setResults([])
    setLoadingResults(true)
    try {
      const [examRes, resultsRes] = await Promise.all([
        api.getExam(exam.id),
        api.listExamResults({ examId: exam.id }),
      ])
      setViewExam((examRes as any).exam)
      setResults((resultsRes as any).results || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load exam details')
    } finally {
      setLoadingResults(false)
    }
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter exam title')
      return
    }
    if (!form.courseId) {
      toast.error('Please select a course')
      return
    }
    if (questions.length === 0) {
      toast.error('Please add at least one question')
      return
    }
    // Validate each question
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question.trim()) {
        toast.error(`Question ${i + 1}: Please enter question text`)
        return
      }
      if (q.options.some((o) => !o.trim())) {
        toast.error(`Question ${i + 1}: Please fill all 4 options`)
        return
      }
    }

    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        courseId: form.courseId,
        description: form.description.trim(),
        duration: Number(form.duration) || 60,
        totalMarks: Number(form.totalMarks) || 100,
        questions: questions.map((q) => ({
          id: q.id,
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()),
          correctAnswer: q.correctAnswer,
          marks: Number(q.marks) || 1,
        })),
      }
      if (editing) {
        await api.updateExam(editing.id, payload)
        toast.success('Exam updated successfully')
      } else {
        await api.createExam(payload)
        toast.success('Exam created successfully')
      }
      setFormOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to save exam')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteExam(deleteId)
      toast.success('Exam deleted successfully')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete exam')
    }
  }

  // Question helpers
  const addQuestion = () => setQuestions((q) => [...q, emptyQuestion()])
  const removeQuestion = (id: string) =>
    setQuestions((q) => (q.length === 1 ? q : q.filter((x) => x.id !== id)))
  const updateQuestion = (id: string, patch: Partial<Question>) =>
    setQuestions((q) => q.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const updateOption = (id: string, idx: number, value: string) =>
    setQuestions((q) =>
      q.map((x) =>
        x.id === id
          ? { ...x, options: x.options.map((o, i) => (i === idx ? value : o)) }
          : x
      )
    )

  const parseQuestions = (raw: any): Question[] => {
    if (!raw) return []
    try {
      const arr = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (!Array.isArray(arr)) return []
      return arr
    } catch {
      return []
    }
  }

  return (
    <div>
      <PageHeader
        title="Exams Management"
        subtitle="Create, edit, and manage examinations with MCQ questions"
        action={
          <Button
            onClick={openCreate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            CREATE EXAM
          </Button>
        }
      />

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search exams by title..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Show</span>
              <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPage(1) }}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[5, 10, 25, 50].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-500">entries</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Exam Title</TableHead>
                  <TableHead className="font-semibold text-gray-700">Course</TableHead>
                  <TableHead className="font-semibold text-gray-700">Duration (mins)</TableHead>
                  <TableHead className="font-semibold text-gray-700">Total Marks</TableHead>
                  <TableHead className="font-semibold text-gray-700">Questions</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-gray-400">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      No exams found
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((exam) => {
                    const qCount = parseQuestions(exam.questions).length
                    return (
                      <TableRow key={exam.id} className="hover:bg-orange-50/40">
                        <TableCell className="font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-md bg-rose-100 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4 text-rose-600" />
                            </div>
                            <div>
                              <div className="font-medium">{exam.title}</div>
                              {exam.description && (
                                <div className="text-xs text-gray-500 truncate max-w-[200px]">
                                  {exam.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
                            {exam.course?.courseName || '—'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1 text-gray-700">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {exam.duration}
                          </span>
                        </TableCell>
                        <TableCell className="font-semibold text-gray-800">{exam.totalMarks}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1 text-gray-700">
                            <ListChecks className="w-3.5 h-3.5 text-gray-400" />
                            {qCount}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openView(exam)}
                              className="h-8 w-8 p-0 text-sky-600 hover:bg-sky-50"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEdit(exam)}
                              className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleteId(exam.id)}
                              className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-4 pt-3 border-t">
              <p className="text-sm text-gray-500">
                Showing {(page - 1) * pageSize + 1} to{' '}
                {Math.min(page * pageSize, filtered.length)} of {filtered.length} entries
              </p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium text-gray-700">
                  Page {page} of {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-left">
              {editing ? 'EDIT EXAM' : 'CREATE EXAM'}
            </DialogTitle>
            <DialogDescription className="text-left sr-only">
              {editing ? 'Edit exam details and questions' : 'Create a new exam with MCQ questions'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Basic info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Exam Title <span className="text-red-500">*</span></Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Computer Basics Final Exam"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Course <span className="text-red-500">*</span></Label>
                <Select
                  value={form.courseId}
                  onValueChange={(v) => setForm({ ...form, courseId: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.courseName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Duration (minutes) <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  min={1}
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Total Marks <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  min={1}
                  value={form.totalMarks}
                  onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Description</Label>
              <Textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of the exam..."
              />
            </div>

            {/* Questions builder */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-orange-500" />
                    Questions ({questions.length})
                  </h3>
                  <p className="text-xs text-gray-500">Build MCQ questions with 4 options each</p>
                </div>
                <Button
                  type="button"
                  onClick={addQuestion}
                  size="sm"
                  className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  ADD QUESTION
                </Button>
              </div>

              <div className="space-y-4 max-h-[40vh] overflow-y-auto custom-scroll pr-1">
                {questions.map((q, qIdx) => (
                  <div key={q.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center">
                          {qIdx + 1}
                        </span>
                        <span className="font-medium text-gray-700 text-sm">Question</span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeQuestion(q.id)}
                        disabled={questions.length === 1}
                        className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 disabled:opacity-30"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <Input
                      value={q.question}
                      onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                      placeholder="Enter question text..."
                      className="mb-3"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center flex-shrink-0 ${
                              q.correctAnswer === oIdx
                                ? 'bg-emerald-500 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <Input
                            value={opt}
                            onChange={(e) => updateOption(q.id, oIdx, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                            className="text-sm h-8"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600">Correct Answer</Label>
                        <Select
                          value={String(q.correctAnswer)}
                          onValueChange={(v) => updateQuestion(q.id, { correctAnswer: Number(v) })}
                        >
                          <SelectTrigger className="w-full h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {q.options.map((_, i) => (
                              <SelectItem key={i} value={String(i)}>
                                {String.fromCharCode(65 + i)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-gray-600">Marks</Label>
                        <Input
                          type="number"
                          min={1}
                          value={q.marks}
                          onChange={(e) => updateQuestion(q.id, { marks: Number(e.target.value) })}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button
              variant="destructive"
              onClick={() => setFormOpen(false)}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {submitting ? 'SAVING...' : 'SUBMIT'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-left">EXAM DETAILS</DialogTitle>
          </DialogHeader>

          {!viewExam ? (
            <div className="py-12 text-center text-gray-400">
              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              Loading exam...
            </div>
          ) : (
            <div className="space-y-4">
              {/* Exam info */}
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-100">
                <h3 className="text-lg font-bold text-gray-800">{viewExam.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{viewExam.description || 'No description'}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                  <div className="bg-white rounded-md p-2 text-center">
                    <p className="text-xs text-gray-500">Course</p>
                    <p className="text-sm font-semibold text-gray-800">{viewExam.course?.courseName || '—'}</p>
                  </div>
                  <div className="bg-white rounded-md p-2 text-center">
                    <p className="text-xs text-gray-500">Duration</p>
                    <p className="text-sm font-semibold text-gray-800">{viewExam.duration} min</p>
                  </div>
                  <div className="bg-white rounded-md p-2 text-center">
                    <p className="text-xs text-gray-500">Total Marks</p>
                    <p className="text-sm font-semibold text-gray-800">{viewExam.totalMarks}</p>
                  </div>
                  <div className="bg-white rounded-md p-2 text-center">
                    <p className="text-xs text-gray-500">Questions</p>
                    <p className="text-sm font-semibold text-gray-800">
                      {parseQuestions(viewExam.questions).length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Questions list */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-orange-500" />
                  Questions
                </h4>
                <div className="space-y-3 max-h-[35vh] overflow-y-auto custom-scroll pr-1">
                  {parseQuestions(viewExam.questions).map((q, i) => (
                    <div key={q.id || i} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-start gap-2 mb-2">
                        <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {i + 1}
                        </span>
                        <p className="font-medium text-gray-800 text-sm flex-1">{q.question}</p>
                        <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                          {q.marks} marks
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 ml-8">
                        {q.options.map((opt: string, oIdx: number) => (
                          <div
                            key={oIdx}
                            className={`text-xs px-2 py-1.5 rounded border ${
                              q.correctAnswer === oIdx
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-medium'
                                : 'bg-gray-50 border-gray-200 text-gray-600'
                            }`}
                          >
                            <span className="font-bold mr-1">{String.fromCharCode(65 + oIdx)}.</span>
                            {opt}
                            {q.correctAnswer === oIdx && (
                              <span className="ml-1 text-emerald-600">✓ Correct</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Results */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-500" />
                  Student Results ({results.length})
                </h4>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold text-gray-700">Student</TableHead>
                        <TableHead className="font-semibold text-gray-700">Account No.</TableHead>
                        <TableHead className="font-semibold text-gray-700">Score</TableHead>
                        <TableHead className="font-semibold text-gray-700">Status</TableHead>
                        <TableHead className="font-semibold text-gray-700">Taken At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingResults ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-6 text-gray-400">
                            Loading results...
                          </TableCell>
                        </TableRow>
                      ) : results.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-6 text-gray-400">
                            No students have taken this exam yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        results.map((r) => (
                          <TableRow key={r.id}>
                            <TableCell className="font-medium text-gray-800">
                              {r.student?.studentName || 'Unknown'}
                            </TableCell>
                            <TableCell className="text-gray-600 text-xs">
                              {r.student?.accountNo || '—'}
                            </TableCell>
                            <TableCell className="font-semibold">
                              {r.score} / {viewExam.totalMarks}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className={
                                  r.status === 'PASS'
                                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-red-100 text-red-700 hover:bg-red-100'
                                }
                              >
                                {r.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-gray-500 text-xs">
                              {new Date(r.takenAt).toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button
              variant="destructive"
              onClick={() => setViewOpen(false)}
              className="bg-red-600 hover:bg-red-700"
            >
              CLOSE
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the exam and all related exam results.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>CANCEL</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              DELETE
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
