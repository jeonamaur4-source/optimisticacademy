'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  Printer,
  Pencil,
  Trash2,
  Award,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Hash,
  FileText,
  Save,
  X,
} from 'lucide-react'
import { CertificateDocument } from '@/components/app/CertificateDocument'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { generateCertificateHTML, generateMarksheetHTML, printHTML } from '@/lib/printUtils'

type Certificate = {
  id: string
  studentId: string
  courseId: string
  certificateNo: string
  issueDate: string
  grade: string
  status: string
  template: string
  createdAt: string
  updatedAt: string
  student?: { id: string; studentName: string; accountNo: string; email: string }
  course?: { id: string; courseName: string }
}

type EditableMark = {
  id?: string        // exam result ID if exists
  name: string       // Subject name
  moduleName: string // Module name for display
  theoryTotal: number
  theoryObtained: number
  practicalTotal: number
  practicalObtained: number
  totalObtained: number
}

const GRADES = ['A+', 'A', 'B+', 'B', 'C']
const STATUSES = ['ISSUED', 'REVOKED']

const gradeColor = (grade: string) => {
  if (grade === 'A+') return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
  if (grade === 'A') return 'bg-green-100 text-green-700 hover:bg-green-100'
  if (grade === 'B+') return 'bg-lime-100 text-lime-700 hover:bg-lime-100'
  if (grade === 'B') return 'bg-amber-100 text-amber-700 hover:bg-amber-100'
  return 'bg-orange-100 text-orange-700 hover:bg-orange-100'
}

const todayStr = () => new Date().toISOString().slice(0, 10)

export default function AdminCertificates() {
  const [certs, setCerts] = useState<Certificate[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // ✅ NEW: Edit Marks Dialog state
  const [marksEditOpen, setMarksEditOpen] = useState(false)
  const [editableMarks, setEditableMarks] = useState<EditableMark[]>([])

  // Form state (create)
  const [form, setForm] = useState({
    studentId: '',
    courseId: '',
    grade: 'A',
    issueDate: todayStr(),
  })

  // Edit state
  const [editForm, setEditForm] = useState<{
    id: string
    grade: string
    issueDate: string
    status: string
  } | null>(null)

  // View state
  const [viewCert, setViewCert] = useState<Certificate | null>(null)
  const [viewMode, setViewMode] = useState<'certificate' | 'marksheet'>('certificate')
  const [studentData, setStudentData] = useState<any>(null)
  const [examResults, setExamResults] = useState<any[]>([])  // Store exam results for marksheet

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [certsRes, studentsRes, coursesRes] = await Promise.all([
        api.listCertificates(),
        api.listStudents({ limit: 1000 }),
        api.listCourses(),
      ])
      setCerts((certsRes as any).certificates || [])
      setStudents((studentsRes as any).students || [])
      setCourses((coursesRes as any).courses || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load certificates')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filter
  const filtered = certs.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.student?.studentName?.toLowerCase().includes(q) ||
      c.certificateNo?.toLowerCase().includes(q) ||
      c.course?.courseName?.toLowerCase().includes(q)
    )
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const openCreate = () => {
    setForm({
      studentId: students[0]?.id || '',
      courseId: courses[0]?.id || '',
      grade: 'A',
      issueDate: todayStr(),
    })
    setFormOpen(true)
  }

  const openEdit = (cert: Certificate) => {
    setEditForm({
      id: cert.id,
      grade: cert.grade,
      issueDate: cert.issueDate,
      status: cert.status,
    })
    setEditOpen(true)
  }

  const openView = async (cert: Certificate) => {
    setViewCert(cert)
    setViewMode('certificate')
    setViewOpen(true)
    // Fetch full student data for marksheet
    try {
      const student = await api.getStudent(cert.studentId)
      setStudentData(student)
    } catch {
      setStudentData(null)
    }
    // Fetch actual exam results for this student
    try {
      const results = await api.listExamResults({ studentId: cert.studentId })
      setExamResults((results as any)?.results || [])
    } catch {
      setExamResults([])
    }
  }

  // ✅ NEW: Open marks editor with current exam results
  const openMarksEditor = async () => {
    if (!viewCert) return
    
    // Convert exam results to editable format
    let marks: EditableMark[] = []
    
    if (examResults.length > 0) {
      marks = examResults.map((result: any) => ({
        id: result.id,
        name: result.exam?.title || result.exam?.course?.courseName || 'Subject',
        moduleName: result.exam?.moduleName || '',
        theoryTotal: 60,
        theoryObtained: Math.round((result.score ?? 0) * 0.6),
        practicalTotal: 40,
        practicalObtained: Math.round((result.score ?? 0) * 0.4),
        totalObtained: result.score ?? 0,
      }))
    } else {
      // If no exam results, create entries from modules
      const modules = (() => {
        try {
          const c = studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course
          return c?.modules ? JSON.parse(c.modules) : []
        } catch {
          return []
        }
      })()
      
      let sno = 1
      modules.forEach((mod: any) => {
        mod.subjects?.forEach((sub: string) => {
          marks.push({
            name: sub,
            moduleName: mod.name,
            theoryTotal: 60,
            theoryObtained: 0,
            practicalTotal: 40,
            practicalObtained: 0,
            totalObtained: 0,
          })
          sno++
        })
      })
    }
    
    setEditableMarks(marks)
    setMarksEditOpen(true)
  }

  // ✅ NEW: Update a single mark field
  const updateMark = (index: number, field: keyof EditableMark, value: number) => {
    setEditableMarks(prev => {
      const updated = [...prev]
      updated[index] = { ...updated[index], [field]: value }
      // Auto-calculate total
      updated[index].totalObtained = updated[index].theoryObtained + updated[index].practicalObtained
      return updated
    })
  }

  // ✅ NEW: Save edited marks
  const handleSaveMarks = async () => {
    if (!viewCert) return
    setSubmitting(true)
    
    try {
      // Call API to save/update exam results
      await api.updateExamMarks({
        studentId: viewCert.studentId,
        courseId: viewCert.courseId,
        marks: editableMarks.map(m => ({
          subjectName: m.name,
          moduleName: m.moduleName,
          theoryTotal: m.theoryTotal,
          theoryObtained: m.theoryObtained,
          practicalTotal: m.practicalTotal,
          practicalObtained: m.practicalObtained,
          totalObtained: m.totalObtained,
        })),
      })
      
      toast.success('Marks updated successfully!')
      setMarksEditOpen(false)
      
      // Refresh exam results
      const results = await api.listExamResults({ studentId: viewCert.studentId })
      setExamResults((results as any)?.results || [])
      
    } catch (e: any) {
      toast.error(e.message || 'Failed to save marks')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCreate = async () => {
    if (!form.studentId) {
      toast.error('Please select a student')
      return
    }
    if (!form.courseId) {
      toast.error('Please select a course')
      return
    }
    setSubmitting(true)
    try {
      await api.createCertificate({
        studentId: form.studentId,
        courseId: form.courseId,
        grade: form.grade,
        issueDate: form.issueDate,
      })
      toast.success('Certificate generated successfully')
      setFormOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to generate certificate')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!editForm) return
    setSubmitting(true)
    try {
      await api.updateCertificate(editForm.id, {
        grade: editForm.grade,
        issueDate: editForm.issueDate,
        status: editForm.status,
      })
      toast.success('Certificate updated successfully')
      setEditOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to update certificate')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteCertificate(deleteId)
      toast.success('Certificate deleted successfully')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete certificate')
    }
  }

  const handlePrint = () => {
    if (!viewCert) return
    if (viewMode === 'certificate') {
      const html = generateCertificateHTML({
        studentName: viewCert.student?.studentName || '',
        fatherName: studentData?.fatherName || '',
        courseName: viewCert.course?.courseName || '',
        courseGroup: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.courseGroup || '',
        duration: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.duration || 180,
        grade: viewCert.grade,
        certificateNo: viewCert.certificateNo,
        accountNo: viewCert.student?.accountNo || '',
        issueDate: viewCert.issueDate,
        admissionDate: studentData?.admissionDate || '',
        dob: studentData?.dob || '',
        image: studentData?.image,
      })
      printHTML(html)
    } else {
      // Convert exam results to subjectMarks format with module names
      const subjectMarksFromExam = examResults.map((result: any) => {
        const totalMarks = result.exam?.totalMarks || 100
        const obtainedMarks = result.score ?? 0
        return {
          name: result.exam?.title || result.exam?.course?.courseName || 'Subject',
          moduleName: result.exam?.moduleName || '',
          theoryTotal: 60,
          theoryObtained: Math.round(obtainedMarks * 0.6),
          practicalTotal: 40,
          practicalObtained: Math.round(obtainedMarks * 0.4),
          totalObtained: obtainedMarks,
        }
      })

      const html = generateMarksheetHTML({
        studentName: viewCert.student?.studentName || '',
        fatherName: studentData?.fatherName || '',
        courseName: viewCert.course?.courseName || '',
        courseGroup: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.courseGroup || '',
        duration: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.duration || 180,
        certificateNo: viewCert.certificateNo,
        accountNo: viewCert.student?.accountNo || '',
        issueDate: viewCert.issueDate,
        admissionDate: studentData?.admissionDate || '',
        dob: studentData?.dob || '',
        image: studentData?.image,
        modules: (() => {
          try {
            const c = studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course
            return c?.modules ? JSON.parse(c.modules) : []
          } catch {
            return []
          }
        })(),
        subjectMarks: subjectMarksFromExam.length > 0 ? subjectMarksFromExam : undefined,
      })
      printHTML(html)
    }
  }

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return d
    }
  }

  return (
    <div>
      <PageHeader
        title="Certificates Management"
        subtitle="Generate, view, print, edit marks, and manage student completion certificates"
        action={
          <Button
            onClick={openCreate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            GENERATE CERTIFICATE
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
                placeholder="Search by student name or cert no..."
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
                  <TableHead className="font-semibold text-gray-700">Certificate No.</TableHead>
                  <TableHead className="font-semibold text-gray-700">Student Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Course Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Issue Date</TableHead>
                  <TableHead className="font-semibold text-gray-700">Grade</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paged.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-gray-400">
                      <Award className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      No certificates found
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((cert) => (
                    <TableRow key={cert.id} className="hover:bg-emerald-50/40">
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-700">
                          <Hash className="w-3 h-3 text-gray-400" />
                          {cert.certificateNo}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-gray-800">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {(cert.student?.studentName || '?').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium">{cert.student?.studentName || 'Unknown'}</div>
                            <div className="text-xs text-gray-500">{cert.student?.accountNo}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100">
                          {cert.course?.courseName || '—'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">{formatDate(cert.issueDate)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={gradeColor(cert.grade)}>
                          {cert.grade}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            cert.status === 'ISSUED'
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-red-100 text-red-700 hover:bg-red-100'
                          }
                        >
                          {cert.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openView(cert)}
                            className="h-8 w-8 p-0 text-sky-600 hover:bg-sky-50"
                            title="View / Print"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openView(cert)}
                            className="h-8 w-8 p-0 text-emerald-600 hover:bg-emerald-50"
                            title="Print"
                          >
                            <Printer className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEdit(cert)}
                            className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteId(cert.id)}
                            className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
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

      {/* Generate Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-left">GENERATE CERTIFICATE</DialogTitle>
            <DialogDescription className="text-left sr-only">
              Generate a new certificate for a student
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Student <span className="text-red-500">*</span></Label>
              <Select
                value={form.studentId}
                onValueChange={(v) => setForm({ ...form, studentId: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.studentName} ({s.accountNo})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Grade <span className="text-red-500">*</span></Label>
                <Select
                  value={form.grade}
                  onValueChange={(v) => setForm({ ...form, grade: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Issue Date <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                />
              </div>
            </div>
          </div>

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
              onClick={handleCreate}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {submitting ? 'GENERATING...' : 'SUBMIT'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-left">EDIT CERTIFICATE</DialogTitle>
            <DialogDescription className="text-left sr-only">
              Edit certificate grade, issue date, or status
            </DialogDescription>
          </DialogHeader>

          {editForm && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Grade</Label>
                <Select
                  value={editForm.grade}
                  onValueChange={(v) => setEditForm({ ...editForm, grade: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Issue Date</Label>
                <Input
                  type="date"
                  value={editForm.issueDate}
                  onChange={(e) => setEditForm({ ...editForm, issueDate: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Status</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(v) => setEditForm({ ...editForm, status: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button
              variant="destructive"
              onClick={() => setEditOpen(false)}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleEdit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {submitting ? 'SAVING...' : 'SUBMIT'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View / Print Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-y-auto print-ancestor">
          <DialogHeader>
            <DialogTitle className="text-left">
              {viewMode === 'certificate' ? 'CERTIFICATE PREVIEW' : 'MARKSHEET PREVIEW'}
            </DialogTitle>
          </DialogHeader>

          {viewCert && (
            <div className="space-y-4">
              {/* Mode toggle */}
              <div className="flex gap-2 no-print">
                <Button
                  size="sm"
                  variant={viewMode === 'certificate' ? 'default' : 'outline'}
                  onClick={() => setViewMode('certificate')}
                  className={viewMode === 'certificate' ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white' : ''}
                >
                  <Award className="w-4 h-4 mr-1" />
                  Certificate
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === 'marksheet' ? 'default' : 'outline'}
                  onClick={() => setViewMode('marksheet')}
                  className={viewMode === 'marksheet' ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white' : ''}
                >
                  <FileText className="w-4 h-4 mr-1" />
                  Marksheet
                </Button>
                {/* ✅ NEW: Edit Marks button (only show in marksheet mode) */}
                {viewMode === 'marksheet' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={openMarksEditor}
                    className="text-purple-600 border-purple-300 hover:bg-purple-50"
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit Marks
                  </Button>
                )}
              </div>

              {/* Certificate Document */}
              {viewMode === 'certificate' && (
                <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                  <div className="overflow-x-auto">
                    <CertificateDocument
                      data={{
                        studentName: viewCert.student?.studentName || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.courseGroup || '',
                        duration: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.duration || 180,
                        grade: viewCert.grade,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Marksheet Document */}
              {viewMode === 'marksheet' && studentData && (
                <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                  <div className="overflow-x-auto">
                    <MarksheetDocument
                      data={{
                        studentName: viewCert.student?.studentName || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.courseGroup || '',
                        duration: studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course?.duration || 180,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                        modules: (() => {
                          try {
                            const c = studentData?.enrollments?.find((e: any) => e.courseId === viewCert.courseId)?.course
                            return c?.modules ? JSON.parse(c.modules) : []
                          } catch {
                            return []
                          }
                        })(),
                        // Pass actual exam marks with correct field names
                        subjectMarks: examResults.length > 0 ? examResults.map((result: any) => ({
                          name: result.exam?.title || result.exam?.course?.courseName || 'Subject',
                          moduleName: result.exam?.moduleName || '',
                          theoryTotal: 60,
                          theoryObtained: Math.round((result.score ?? 0) * 0.6),
                          practicalTotal: 40,
                          practicalObtained: Math.round((result.score ?? 0) * 0.4),
                          totalObtained: result.score ?? 0,
                        })) : undefined,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Print button (hidden on print) */}
              <div className="flex justify-end gap-2 pt-3 border-t no-print">
                <Button
                  variant="destructive"
                  onClick={() => setViewOpen(false)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  CLOSE
                </Button>
                <Button
                  onClick={handlePrint}
                  className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
                >
                  <Printer className="w-4 h-4 mr-1" />
                  PRINT {viewMode === 'certificate' ? 'CERTIFICATE' : 'MARKSHEET'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ✅ NEW: Edit Marks Dialog */}
      <Dialog open={marksEditOpen} onOpenChange={setMarksEditOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-left flex items-center gap-2">
              <Pencil className="w-5 h-5 text-purple-600" />
              EDIT MARKS - MODULE WISE
            </DialogTitle>
            <DialogDescription className="text-left">
              Edit Theory and Practical marks for each subject. Changes will be saved immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Student Info Header */}
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">{viewCert?.student?.studentName}</p>
                <p className="text-sm text-gray-500">Enrollment: {viewCert?.student?.accountNo} | Course: {viewCert?.course?.courseName}</p>
              </div>
              <Badge className="bg-purple-100 text-purple-700">
                {editableMarks.length} Subjects
              </Badge>
            </div>

            {/* Marks Table - Editable */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-purple-50">
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Subject (Module)</TableHead>
                    <TableHead className="text-center" colSpan={2}>Theory (60)</TableHead>
                    <TableHead className="text-center" colSpan={2}>Practical (40)</TableHead>
                    <TableHead className="text-center w-24">Total</TableHead>
                  </TableRow>
                  <TableRow className="bg-gray-50">
                    <TableHead></TableHead>
                    <TableHead></TableHead>
                    <TableHead className="text-center text-xs font-normal">Total</TableHead>
                    <TableHead className="text-center text-xs font-normal">Obtained</TableHead>
                    <TableHead className="text-center text-xs font-normal">Total</TableHead>
                    <TableHead className="text-center text-xs font-normal">Obtained</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {editableMarks.map((mark, idx) => (
                    <TableRow key={idx} className="hover:bg-purple-50/30">
                      <TableCell className="font-bold text-gray-500">{idx + 1}</TableCell>
                      <TableCell>
                        <div className="font-medium text-gray-800">{mark.name}</div>
                        <div className="text-xs text-gray-500">({mark.moduleName})</div>
                      </TableCell>
                      <TableCell className="text-center text-gray-500">{mark.theoryTotal}</TableCell>
                      <TableCell className="w-24">
                        <Input
                          type="number"
                          min={0}
                          max={mark.theoryTotal}
                          value={mark.theoryObtained}
                          onChange={(e) => updateMark(idx, 'theoryObtained', Math.min(mark.theoryTotal, Math.max(0, Number(e.target.value) || 0)))}
                          className="text-center h-9"
                        />
                      </TableCell>
                      <TableCell className="text-center text-gray-500">{mark.practicalTotal}</TableCell>
                      <TableCell className="w-24">
                        <Input
                          type="number"
                          min={0}
                          max={mark.practicalTotal}
                          value={mark.practicalObtained}
                          onChange={(e) => updateMark(idx, 'practicalObtained', Math.min(mark.practicalTotal, Math.max(0, Number(e.target.value) || 0)))}
                          className="text-center h-9"
                        />
                      </TableCell>
                      <TableCell className="text-center font-bold text-purple-600 bg-purple-50">
                        {mark.totalObtained}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-3 gap-4 bg-gradient-to-r from-purple-50 to-orange-50 rounded-lg p-4">
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase">Grand Total</p>
                <p className="text-xl font-bold text-gray-800">
                  {editableMarks.reduce((sum, m) => sum + m.theoryTotal + m.practicalTotal, 0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase">Obtained</p>
                <p className="text-xl font-bold text-green-600">
                  {editableMarks.reduce((sum, m) => sum + m.totalObtained, 0)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500 uppercase">Percentage</p>
                <p className={`text-xl font-bold ${
                  ((editableMarks.reduce((sum, m) => sum + m.totalObtained, 0) / (editableMarks.reduce((sum, m) => sum + m.theoryTotal + m.practicalTotal, 0) || 1)) * 100) >= 40 
                    ? 'text-green-600' 
                    : 'text-red-600'
                }`}>
                  {Math.round((editableMarks.reduce((sum, m) => sum + m.totalObtained, 0) / (editableMarks.reduce((sum, m) => sum + m.theoryTotal + m.practicalTotal, 0) || 1)) * 100)}%
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button
                variant="outline"
                onClick={() => setMarksEditOpen(false)}
                disabled={submitting}
              >
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
              <Button
                onClick={handleSaveMarks}
                disabled={submitting}
                className="bg-gradient-to-r from-purple-500 to-pink-600 text-white"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1" />
                    Save Marks
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Certificate?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the certificate record.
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
