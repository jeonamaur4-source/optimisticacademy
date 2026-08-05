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
  SlidersHorizontal,
} from 'lucide-react'
import { CertificateDocument } from '@/components/app/CertificateDocument'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { generateCertificateHTML, generateMarksheetHTML, printHTML } from '@/lib/printUtils'
import { buildModuleMarks, calculateMarksheetTotals, type ModuleMarks, parseModules } from '@/lib/resultMarks'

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

  const [marksOpen, setMarksOpen] = useState(false)
  const [marksCert, setMarksCert] = useState<Certificate | null>(null)
  const [marksResultId, setMarksResultId] = useState<string | null>(null)
  const [marksModules, setMarksModules] = useState<{ name: string; subjects: string[] }[]>([])
  const [moduleMarks, setModuleMarks] = useState<ModuleMarks>({})
  const [marksSaving, setMarksSaving] = useState(false)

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

  const calculatedGrade = (() => {
    if (!viewCert) return 'A'
    const matchedEnrollmentCourse = studentData?.enrollments?.find((e: any) => (e.courseId || e.course?.id) === (viewCert.course?.id || viewCert.courseId))?.course
    const courseModules = (() => {
      try {
        const modulesStr = viewCert.course?.modules || matchedEnrollmentCourse?.modules
        return modulesStr ? JSON.parse(modulesStr) : []
      } catch {
        return []
      }
    })()
    const results = studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId))
    const finalMarks = buildModuleMarks(courseModules, results)
    const totals = calculateMarksheetTotals(finalMarks)
    return totals.obtained > 0 ? totals.grade : viewCert.grade
  })()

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

  const openView = (cert: Certificate) => {
    setViewCert(cert)
    setViewMode('certificate')
    setViewOpen(true)
    // Fetch full student data for marksheet asynchronously without blocking the UI thread
    setTimeout(async () => {
      try {
        const response = await api.getStudent(cert.studentId)
        setStudentData((response as any).student || response)
      } catch {
        setStudentData(null)
      }
    }, 0)
  }

  const openMarksEditor = async (cert: Certificate) => {
    try {
      const [studentRes, resultsRes] = await Promise.all([
        api.getStudent(cert.studentId),
        api.listExamResults({ studentId: cert.studentId }),
      ])
      const student = (studentRes as any).student || studentRes
      const course = student?.enrollments?.find((e: any) => e.courseId === cert.courseId)?.course || cert.course
      const modules = parseModules(course?.modules)
      const results = (resultsRes as any).results || []
      const result = results.find((r: any) => r.exam?.courseId === cert.courseId || r.exam?.course?.id === cert.courseId)
      setMarksCert(cert)
      setMarksResultId(result?.id || null)
      setMarksModules(modules)

      const marksArray = buildModuleMarks(modules, result)
      const marksDict: ModuleMarks = {}
      marksArray.forEach((m) => {
        marksDict[m.moduleName || m.name] = {
          theoryTotal: m.theoryTotal ?? 60,
          theoryObtained: m.theoryObtained ?? 0,
          practicalTotal: m.practicalTotal ?? 40,
          practicalObtained: m.practicalObtained ?? 0
        }
      })
      setModuleMarks(marksDict)
      setMarksOpen(true)
    } catch (e: any) {
      toast.error(e.message || 'Failed to load marks')
    }
  }

  const saveMarks = async () => {
    setMarksSaving(true)
    try {
      const id = marksResultId || 'new'
      await api.updateExamResultMarks(id, {
        moduleMarks,
        studentId: marksCert?.studentId,
        courseId: marksCert?.courseId,
      })
      toast.success('Theory and practical marks updated')
      setMarksOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to update marks')
    } finally {
      setMarksSaving(false)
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
    const matchedEnrollmentCourse = studentData?.enrollments?.find((e: any) => (e.courseId || e.course?.id) === (viewCert.course?.id || viewCert.courseId))?.course
    const courseGroup = viewCert.course?.courseGroup || matchedEnrollmentCourse?.courseGroup || ''
    const duration = viewCert.course?.duration || matchedEnrollmentCourse?.duration || 180
    const courseModules = (() => {
      try {
        const modulesStr = viewCert.course?.modules || matchedEnrollmentCourse?.modules
        return modulesStr ? JSON.parse(modulesStr) : []
      } catch {
        return []
      }
    })()

    if (viewMode === 'certificate') {
      const html = generateCertificateHTML({
        studentName: viewCert.student?.studentName || '',
        fatherName: studentData?.fatherName || '',
        courseName: viewCert.course?.courseName || '',
        courseGroup,
        duration,
        grade: calculatedGrade,
        certificateNo: viewCert.certificateNo,
        accountNo: viewCert.student?.accountNo || '',
        issueDate: viewCert.issueDate,
        admissionDate: studentData?.admissionDate || '',
        dob: studentData?.dob || '',
        image: studentData?.image,
      })
      printHTML(html)
    } else {
      const html = generateMarksheetHTML({
        studentName: viewCert.student?.studentName || '',
        fatherName: studentData?.fatherName || '',
        courseName: viewCert.course?.courseName || '',
        courseGroup,
        duration,
        certificateNo: viewCert.certificateNo,
        accountNo: viewCert.student?.accountNo || '',
        issueDate: viewCert.issueDate,
        admissionDate: studentData?.admissionDate || '',
        dob: studentData?.dob || '',
        image: studentData?.image,
        modules: courseModules,
        result: studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
        moduleMarks: buildModuleMarks(
          courseModules,
          studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
        ),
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
        subtitle="Generate, view, print, and manage student completion certificates"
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
                          {cert.course?.courseName || 'â€”'}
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
                            onClick={() => openMarksEditor(cert)}
                            className="h-8 w-8 p-0 text-purple-600 hover:bg-purple-50"
                            title="Edit Theory / Practical Marks"
                          >
                            <SlidersHorizontal className="w-4 h-4" />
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

      {/* Module-wise marks editor */}
      <Dialog open={marksOpen} onOpenChange={setMarksOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>EDIT THEORY & PRACTICAL MARKS</DialogTitle>
            <DialogDescription>Change the marks for each course module. The total, percentage, grade and result are recalculated automatically.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {marksModules.map((module) => {
              const m = moduleMarks[module.name] || { theoryTotal: 0, theoryObtained: 0, practicalTotal: 0, practicalObtained: 0 }
              const update = (key: keyof typeof m, value: string) => setModuleMarks((prev) => ({ ...prev, [module.name]: { ...m, [key]: Number(value) || 0 } }))
              return <div key={module.name} className="rounded-lg border p-3">
                <div className="font-semibold text-gray-800">{module.name}</div>
                <div className="text-xs text-gray-500 mb-3">{module.subjects.join(', ')}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div><Label>Theory Max</Label><Input type="number" value={m.theoryTotal} onChange={(e) => update('theoryTotal', e.target.value)} /></div>
                  <div><Label>Theory Obtained</Label><Input type="number" value={m.theoryObtained} onChange={(e) => update('theoryObtained', e.target.value)} /></div>
                  <div><Label>Practical Max</Label><Input type="number" value={m.practicalTotal} onChange={(e) => update('practicalTotal', e.target.value)} /></div>
                  <div><Label>Practical Obtained</Label><Input type="number" value={m.practicalObtained} onChange={(e) => update('practicalObtained', e.target.value)} /></div>
                </div>
              </div>
            })}
            <div className="rounded-lg bg-orange-50 p-3 text-sm">
              {(() => { const t = calculateMarksheetTotals(moduleMarks); return <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-semibold"><span>Total: {t.total}</span><span>Obtained: {t.obtained}</span><span>{t.percentage.toFixed(2)}%</span><span>{t.grade} / {t.result}</span></div> })()}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button variant="outline" onClick={() => setMarksOpen(false)}>CLOSE</Button>
            <Button onClick={saveMarks} disabled={marksSaving} className="bg-purple-600 hover:bg-purple-700 text-white">{marksSaving ? 'SAVING...' : 'SAVE MARKS'}</Button>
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
                        courseGroup: viewCert.course?.courseGroup || studentData?.enrollments?.find((e: any) => (e.courseId || e.course?.id) === (viewCert.course?.id || viewCert.courseId))?.course?.courseGroup || '',
                        duration: viewCert.course?.duration || studentData?.enrollments?.find((e: any) => (e.courseId || e.course?.id) === (viewCert.course?.id || viewCert.courseId))?.course?.duration || 180,
                        grade: calculatedGrade,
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
              {viewMode === 'marksheet' && studentData && (() => {
                const matchedEnrollmentCourse = studentData?.enrollments?.find((e: any) => (e.courseId || e.course?.id) === (viewCert.course?.id || viewCert.courseId))?.course
                const courseGroup = viewCert.course?.courseGroup || matchedEnrollmentCourse?.courseGroup || ''
                const duration = viewCert.course?.duration || matchedEnrollmentCourse?.duration || 180
                const courseModules = (() => {
                  try {
                    const modulesStr = viewCert.course?.modules || matchedEnrollmentCourse?.modules
                    return modulesStr ? JSON.parse(modulesStr) : []
                  } catch {
                    return []
                  }
                })()
                return (
                  <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                    <div className="overflow-x-auto">
                      <MarksheetDocument
                        data={{
                          studentName: viewCert.student?.studentName || '',
                          fatherName: studentData?.fatherName || '',
                          courseName: viewCert.course?.courseName || '',
                          courseGroup,
                          duration,
                          certificateNo: viewCert.certificateNo,
                          accountNo: viewCert.student?.accountNo || '',
                          issueDate: viewCert.issueDate,
                          admissionDate: studentData?.admissionDate || '',
                          dob: studentData?.dob || '',
                          image: studentData?.image,
                          modules: courseModules,
                          result: studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                          moduleMarks: buildModuleMarks(
                            courseModules,
                            studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                          ),
                        }}
                      />
                    </div>
                  </div>
                )
              })()}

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




