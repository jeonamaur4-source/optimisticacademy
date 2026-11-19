'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Award, Eye, FileText, Hash, Pencil, Plus, Printer, Search, Trash2 } from 'lucide-react'
import { CertificateDocument } from '@/components/app/CertificateDocument'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { generateCertificateHTML, generateMarksheetHTML, printHTML } from '@/lib/printUtils'
import { buildModuleMarks, calculateMarksheetTotals, parseModules, type ModuleMarks } from '@/lib/resultMarks'

type Certificate = {
  id: string
  studentId: string
  courseId: string
  certificateNo: string
  issueDate: string
  grade: string
  status: string
  student?: { id: string; studentName: string; accountNo: string; email: string }
  course?: { id: string; courseName: string }
}

const GRADES = ['A+', 'A', 'B+', 'B', 'C']
const STATUSES = ['ISSUED', 'REVOKED']
const todayStr = () => new Date().toISOString().slice(0, 10)

// The standalone print HTML is separate from the React preview, so apply
// certificate-only page sizing and remove its badge strip here. Marksheet HTML
// is not passed through this function and remains portrait/unchanged.
function prepareLandscapeCertificate(html: string): string {
  const landscapeStyles = `
    @page { size: A4 landscape !important; margin: 0 !important; }
    html, body { width: 297mm !important; height: 210mm !important; overflow: hidden !important; }
    .cert-page { width: 297mm !important; height: 210mm !important; }
    .cert-border { height: 202mm !important; }
    .cert-feature-badges { display: none !important; }
  `
  return html
    .replace('</style>', `${landscapeStyles}</style>`)
    .replace(/\s*<div class="cert-feature-badges">[\s\S]*?<\/div>/, '')
}

export default function AdminCertificates() {
  const [certs, setCerts] = useState<Certificate[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [viewOpen, setViewOpen] = useState(false)
  const [marksOpen, setMarksOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [marksSaving, setMarksSaving] = useState(false)
  const [viewCert, setViewCert] = useState<Certificate | null>(null)
  const [viewMode, setViewMode] = useState<'certificate' | 'marksheet'>('certificate')
  const [studentData, setStudentData] = useState<any>(null)
  const [marksResultId, setMarksResultId] = useState<string | null>(null)
  const [marksModules, setMarksModules] = useState<{ name: string; subjects: string[] }[]>([])
  const [moduleMarks, setModuleMarks] = useState<ModuleMarks>({})
  const [form, setForm] = useState({ studentId: '', courseId: '', grade: 'A', issueDate: todayStr() })
  const [editForm, setEditForm] = useState<{ id: string; grade: string; issueDate: string; status: string } | null>(null)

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
    } catch (error: any) {
      toast.error(error.message || 'Failed to load certificates')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  const filtered = certs.filter((cert) => {
    const query = search.toLowerCase()
    return cert.student?.studentName?.toLowerCase().includes(query) ||
      cert.certificateNo?.toLowerCase().includes(query) ||
      cert.course?.courseName?.toLowerCase().includes(query)
  })

  const openCreate = () => {
    setForm({ studentId: students[0]?.id || '', courseId: courses[0]?.id || '', grade: 'A', issueDate: todayStr() })
    setFormOpen(true)
  }

  const openView = async (cert: Certificate) => {
    setViewCert(cert)
    setViewMode('certificate')
    setViewOpen(true)
    try {
      const response = await api.getStudent(cert.studentId)
      setStudentData((response as any).student || response)
    } catch {
      setStudentData(null)
    }
  }

  const openMarksEditor = async (cert: Certificate) => {
    try {
      const [studentRes, resultsRes] = await Promise.all([
        api.getStudent(cert.studentId),
        api.listExamResults({ studentId: cert.studentId }),
      ])
      const student = (studentRes as any).student || studentRes
      const course = student?.enrollments?.find((enrollment: any) => enrollment.courseId === cert.courseId)?.course || cert.course
      const modules = parseModules(course?.modules)
      const results = (resultsRes as any).results || []
      const result = results.find((item: any) => item.exam?.courseId === cert.courseId || item.exam?.course?.id === cert.courseId)
      setMarksResultId(result?.id || null)
      setMarksModules(modules)
      setModuleMarks(buildModuleMarks(modules, result))
      setMarksOpen(true)
    } catch (error: any) {
      toast.error(error.message || 'Failed to load marks')
    }
  }

  const handleCreate = async () => {
    if (!form.studentId || !form.courseId) {
      toast.error('Please select a student and course')
      return
    }
    setSubmitting(true)
    try {
      await api.createCertificate(form)
      toast.success('Certificate generated successfully')
      setFormOpen(false)
      void loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate certificate')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!editForm) return
    setSubmitting(true)
    try {
      await api.updateCertificate(editForm.id, { grade: editForm.grade, issueDate: editForm.issueDate, status: editForm.status })
      toast.success('Certificate updated successfully')
      setEditOpen(false)
      void loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update certificate')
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
      void loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete certificate')
    }
  }

  const saveMarks = async () => {
    if (!marksResultId) {
      toast.error('No exam result found for this course')
      return
    }
    setMarksSaving(true)
    try {
      await api.updateExamResultMarks(marksResultId, { moduleMarks })
      toast.success('Theory and practical marks updated')
      setMarksOpen(false)
      void loadData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update marks')
    } finally {
      setMarksSaving(false)
    }
  }

  const handlePrint = () => {
    if (!viewCert) return
    const enrollment = studentData?.enrollments?.find((item: any) => item.courseId === viewCert.courseId)
    const commonData = {
      studentName: viewCert.student?.studentName || '',
      fatherName: studentData?.fatherName || '',
      courseName: viewCert.course?.courseName || '',
      courseGroup: enrollment?.course?.courseGroup || '',
      duration: enrollment?.course?.duration || 180,
      certificateNo: viewCert.certificateNo,
      accountNo: viewCert.student?.accountNo || '',
      issueDate: viewCert.issueDate,
      admissionDate: studentData?.admissionDate || '',
      dob: studentData?.dob || '',
      image: studentData?.image,
    }

    if (viewMode === 'certificate') {
      const certificateHtml = generateCertificateHTML({ ...commonData, grade: viewCert.grade })
      printHTML(prepareLandscapeCertificate(certificateHtml))
      return
    }

    const modules = parseModules(enrollment?.course?.modules)
    const result = studentData?.examResults?.find((item: any) => item.exam?.courseId === viewCert.courseId)
    printHTML(generateMarksheetHTML({ ...commonData, modules, result, moduleMarks: buildModuleMarks(modules, result) }))
  }

  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    } catch {
      return date
    }
  }

  const gradeColor = (grade: string) => ({
    'A+': 'bg-emerald-100 text-emerald-700',
    A: 'bg-green-100 text-green-700',
    'B+': 'bg-lime-100 text-lime-700',
    B: 'bg-amber-100 text-amber-700',
  }[grade] || 'bg-orange-100 text-orange-700')

  return (
    <div>
      <PageHeader title="Certificates Management" subtitle="Generate, view, print, and manage student completion certificates" action={<Button onClick={openCreate} className="bg-green-600 text-white"><Plus className="mr-1 h-4 w-4" />GENERATE CERTIFICATE</Button>} />
      <Card className="border-0 shadow-sm"><CardContent className="p-4">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><Input className="pl-9" placeholder="Search by student name or cert no..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <span className="text-sm text-gray-500">{filtered.length} certificates</span>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left"><th className="p-2">Certificate No.</th><th className="p-2">Student Name</th><th className="p-2">Course Name</th><th className="p-2">Issue Date</th><th className="p-2">Grade</th><th className="p-2">Status</th><th className="p-2 text-right">Actions</th></tr></thead>
          <tbody>{loading ? <tr><td colSpan={7} className="p-6 text-center">Loading certificates...</td></tr> : filtered.length === 0 ? <tr><td colSpan={7} className="p-6 text-center text-gray-400"><Award className="mx-auto mb-2 h-8 w-8" />No certificates found</td></tr> : filtered.map((cert) => <tr key={cert.id} className="border-b hover:bg-gray-50"><td className="p-2 font-mono"><Hash className="mr-1 inline h-3 w-3" />{cert.certificateNo}</td><td className="p-2">{cert.student?.studentName || 'Unknown'}<div className="text-xs text-gray-500">{cert.student?.accountNo}</div></td><td className="p-2">{cert.course?.courseName || '—'}</td><td className="p-2">{formatDate(cert.issueDate)}</td><td className="p-2"><Badge className={gradeColor(cert.grade)}>{cert.grade}</Badge></td><td className="p-2"><Badge>{cert.status}</Badge></td><td className="p-2"><div className="flex justify-end gap-1"><Button size="sm" variant="ghost" title="View / Print" onClick={() => void openView(cert)}><Eye className="h-4 w-4" /></Button><Button size="sm" variant="ghost" title="Edit" onClick={() => { setEditForm({ id: cert.id, grade: cert.grade, issueDate: cert.issueDate, status: cert.status }); setEditOpen(true) }}><Pencil className="h-4 w-4" /></Button><Button size="sm" variant="ghost" title="Edit Theory / Practical Marks" onClick={() => void openMarksEditor(cert)}><FileText className="h-4 w-4" /></Button><Button size="sm" variant="ghost" title="Delete" onClick={() => setDeleteId(cert.id)}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}</tbody>
        </table></div>
      </CardContent></Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}><DialogContent><DialogHeader><DialogTitle>Generate Certificate</DialogTitle><DialogDescription>Select a student, course, grade, and issue date.</DialogDescription></DialogHeader><div className="space-y-3"><Label>Student</Label><select className="w-full rounded border p-2" value={form.studentId} onChange={(event) => setForm({ ...form, studentId: event.target.value })}><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.studentName} ({student.accountNo})</option>)}</select><Label>Course</Label><select className="w-full rounded border p-2" value={form.courseId} onChange={(event) => setForm({ ...form, courseId: event.target.value })}><option value="">Select course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.courseName}</option>)}</select><Label>Grade</Label><select className="w-full rounded border p-2" value={form.grade} onChange={(event) => setForm({ ...form, grade: event.target.value })}>{GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select><Label>Issue date</Label><Input type="date" value={form.issueDate} onChange={(event) => setForm({ ...form, issueDate: event.target.value })} /></div><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button><Button disabled={submitting} onClick={() => void handleCreate()}>{submitting ? 'Generating...' : 'Generate'}</Button></div></DialogContent></Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}><DialogContent><DialogHeader><DialogTitle>Edit Certificate</DialogTitle><DialogDescription>Update certificate grade, issue date, or status.</DialogDescription></DialogHeader>{editForm && <div className="space-y-3"><Label>Grade</Label><select className="w-full rounded border p-2" value={editForm.grade} onChange={(event) => setEditForm({ ...editForm, grade: event.target.value })}>{GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select><Label>Issue date</Label><Input type="date" value={editForm.issueDate} onChange={(event) => setEditForm({ ...editForm, issueDate: event.target.value })} /><Label>Status</Label><select className="w-full rounded border p-2" value={editForm.status} onChange={(event) => setEditForm({ ...editForm, status: event.target.value })}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div>}<div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button><Button disabled={submitting} onClick={() => void handleEdit()}>{submitting ? 'Saving...' : 'Save'}</Button></div></DialogContent></Dialog>

      <Dialog open={marksOpen} onOpenChange={setMarksOpen}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>EDIT THEORY & PRACTICAL MARKS</DialogTitle><DialogDescription>Change module marks; totals and results are recalculated.</DialogDescription></DialogHeader><div className="space-y-3">{marksModules.map((module) => { const mark = moduleMarks[module.name] || { theoryTotal: 0, theoryObtained: 0, practicalTotal: 0, practicalObtained: 0 }; const update = (key: keyof typeof mark, value: string) => setModuleMarks((previous) => ({ ...previous, [module.name]: { ...mark, [key]: Number(value) || 0 } })); return <div key={module.name} className="rounded border p-3"><div className="font-semibold">{module.name}</div><div className="mb-3 text-xs text-gray-500">{module.subjects.join(', ')}</div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{(['theoryTotal', 'theoryObtained', 'practicalTotal', 'practicalObtained'] as const).map((key) => <label key={key} className="text-xs">{key.replace(/([A-Z])/g, ' $1')}<Input type="number" value={mark[key]} onChange={(event) => update(key, event.target.value)} /></label>)}</div></div>})}<div className="rounded bg-orange-50 p-3 text-sm">{(() => { const totals = calculateMarksheetTotals(moduleMarks); return `Total: ${totals.total} · Obtained: ${totals.obtained} · ${totals.percentage.toFixed(2)}% · ${totals.grade} · ${totals.result}` })()}</div></div><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setMarksOpen(false)}>Close</Button><Button disabled={marksSaving} onClick={() => void saveMarks()}>{marksSaving ? 'Saving...' : 'Save marks'}</Button></div></DialogContent></Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}><DialogContent className="max-h-[95vh] overflow-y-auto sm:max-w-5xl"><DialogHeader><DialogTitle>{viewMode === 'certificate' ? 'CERTIFICATE PREVIEW' : 'MARKSHEET PREVIEW'}</DialogTitle></DialogHeader>{viewCert && <div className="space-y-4"><div className="flex gap-2"><Button variant={viewMode === 'certificate' ? 'default' : 'outline'} onClick={() => setViewMode('certificate')}>Certificate</Button><Button variant={viewMode === 'marksheet' ? 'default' : 'outline'} onClick={() => setViewMode('marksheet')}>Marksheet</Button></div>{viewMode === 'certificate' ? <div className="overflow-x-auto"><CertificateDocument data={{ studentName: viewCert.student?.studentName || '', fatherName: studentData?.fatherName || '', courseName: viewCert.course?.courseName || '', courseGroup: studentData?.enrollments?.find((item: any) => item.courseId === viewCert.courseId)?.course?.courseGroup || '', duration: studentData?.enrollments?.find((item: any) => item.courseId === viewCert.courseId)?.course?.duration || 180, grade: viewCert.grade, certificateNo: viewCert.certificateNo, accountNo: viewCert.student?.accountNo || '', issueDate: viewCert.issueDate, admissionDate: studentData?.admissionDate || '', dob: studentData?.dob || '', image: studentData?.image }} /></div> : studentData && (() => { const enrollment = studentData?.enrollments?.find((item: any) => item.courseId === viewCert.courseId); const modules = parseModules(enrollment?.course?.modules); const result = studentData?.examResults?.find((item: any) => item.exam?.courseId === viewCert.courseId); return <div className="overflow-x-auto"><MarksheetDocument data={{ studentName: viewCert.student?.studentName || '', fatherName: studentData?.fatherName || '', courseName: viewCert.course?.courseName || '', courseGroup: enrollment?.course?.courseGroup || '', duration: enrollment?.course?.duration || 180, certificateNo: viewCert.certificateNo, accountNo: viewCert.student?.accountNo || '', issueDate: viewCert.issueDate, admissionDate: studentData?.admissionDate || '', dob: studentData?.dob || '', image: studentData?.image, modules, result, moduleMarks: buildModuleMarks(modules, result) }} /></div> })()}<div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button><Button onClick={handlePrint}><Printer className="mr-1 h-4 w-4" />Print {viewMode}</Button></div></div>}</DialogContent></Dialog>

      <Dialog open={!!deleteId} onOpenChange={(open) => { if (!open) setDeleteId(null) }}><DialogContent><DialogHeader><DialogTitle>Delete certificate?</DialogTitle><DialogDescription>This action cannot be undone.</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="destructive" onClick={() => void handleDelete()}>Delete</Button></div></DialogContent></Dialog>
    </div>
  )
}
