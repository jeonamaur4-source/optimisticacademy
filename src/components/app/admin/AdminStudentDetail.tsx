'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { api, ApiError } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageBreadcrumb } from '@/components/app/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  ArrowLeft,
  Pencil,
  IdCard,
  Printer,
  Plus,
  Trash2,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  Users,
  Award,
  FileText,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
import { generateIDCardHTML, generateCertificateHTML, printHTML } from '@/lib/printUtils'

const avatarColors = [
  'from-orange-400 to-amber-600',
  'from-emerald-400 to-emerald-600',
  'from-sky-400 to-sky-600',
  'from-violet-400 to-violet-600',
  'from-rose-400 to-rose-600',
  'from-teal-400 to-teal-600',
  'from-yellow-400 to-yellow-600',
]

function initialsOf(name: string) {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function colorFor(name: string) {
  const sum = (name || 'U').split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return avatarColors[sum % avatarColors.length]
}

function formatDate(d?: string) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return d
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatDateTime(d?: string) {
  if (!d) return '-'
  const date = new Date(d)
  if (isNaN(date.getTime())) return d
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const paymentTypeLabels: Record<string, string> = {
  ONE_TIME: 'One Time Fee',
  THREE_INSTALLMENT: 'Three Installment Fee',
  MONTHLY: 'Every Month Fee',
}

const paymentTypeAmounts: Record<string, (c: any) => number> = {
  ONE_TIME: (c) => c.totalFee,
  THREE_INSTALLMENT: (c) => Math.round((c.totalFee || 0) / 3),
  MONTHLY: (c) => Math.round((c.tuitionFee || 0) / (c.duration || 1)),
}

export default function AdminStudentDetail() {
  const { selectedStudentId, setView, setSelectedStudentId } = useAppStore()

  const [student, setStudent] = useState<any>(null)
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [enrollOpen, setEnrollOpen] = useState(false)
  const [idCardOpen, setIdCardOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Edit form
  const [editForm, setEditForm] = useState<any>({})

  // Enrollment form
  const [enrollGroup, setEnrollGroup] = useState<string>('')
  const [enrollCourseId, setEnrollCourseId] = useState<string>('')
  const [enrollPayment, setEnrollPayment] = useState<string>('ONE_TIME')
  const [customPaidAmount, setCustomPaidAmount] = useState<string>('')

  // Delete enrollment
  const [deleteEnrollTarget, setDeleteEnrollTarget] = useState<any>(null)
  const [deletingEnroll, setDeletingEnroll] = useState(false)

  const editFileInputRef = useRef<HTMLInputElement>(null)

  // Convert file to base64 for edit form
  const handleEditFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setEditField('image', reader.result as string)
    }
    reader.onerror = () => toast.error('Failed to read image')
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const fetchStudent = async () => {
    if (!selectedStudentId) {
      setView('admin-students')
      return
    }
    setLoading(true)
    try {
      const res: any = await api.getStudent(selectedStudentId)
      setStudent(res?.student || null)
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to load student'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const fetchCourses = async () => {
    try {
      const res: any = await api.listCourses()
      setCourses(res?.courses || [])
    } catch {
      // silent
    }
  }

  // Refetch whenever the selected student changes. fetchStudent reads
  // selectedStudentId from closure, which is the only thing we depend on.
  useEffect(() => {
    fetchStudent()
    fetchCourses()
  }, [selectedStudentId])

  // Unique course groups
  const courseGroups = useMemo(() => {
    const set = new Set<string>()
    courses.forEach((c) => set.add(c.courseGroup))
    return Array.from(set).sort()
  }, [courses])

  const filteredCourses = useMemo(() => {
    if (!enrollGroup) return []
    return courses.filter((c) => c.courseGroup === enrollGroup)
  }, [enrollGroup, courses])

  const selectedCourse = useMemo(() => {
    return courses.find((c) => c.id === enrollCourseId)
  }, [courses, enrollCourseId])

  const parsedModules: { name: string; subjects: string[] }[] = useMemo(() => {
    if (!selectedCourse?.modules) return []
    try {
      const m = JSON.parse(selectedCourse.modules)
      return Array.isArray(m) ? m : []
    } catch {
      return []
    }
  }, [selectedCourse])

  const paymentAmount = selectedCourse
    ? (paymentTypeAmounts[enrollPayment] || paymentTypeAmounts.ONE_TIME)(selectedCourse)
    : 0

  // Reset paid amount (start EMPTY) when course or payment type changes.
  // Admin enters the fee manually.
  useEffect(() => {
    setCustomPaidAmount('')
  }, [enrollCourseId, enrollPayment])

  // Open edit dialog prefilled
  const openEdit = () => {
    if (!student) return
    setEditForm({
      studentName: student.studentName || '',
      fatherName: student.fatherName || '',
      motherName: student.motherName || '',
      dob: student.dob || '',
      mobile: student.mobile || '',
      email: student.email || '',
      aadhaar: student.aadhaar || '',
      address: student.address || '',
      admissionDate: student.admissionDate || '',
      image: student.image || '',
      status: student.status || 'ACTIVE',
      password: '',
    })
    setEditOpen(true)
  }

  const handleEditSubmit = async () => {
    if (!student) return
    if (!editForm.studentName.trim() || !editForm.mobile.trim() || !editForm.email.trim()) {
      toast.error('Student Name, Mobile and Email are required')
      return
    }
    setSubmitting(true)
    try {
      const updatePayload: any = {
        studentName: editForm.studentName.trim(),
        fatherName: editForm.fatherName.trim(),
        motherName: editForm.motherName.trim(),
        dob: editForm.dob,
        mobile: editForm.mobile.trim(),
        email: editForm.email.trim(),
        aadhaar: editForm.aadhaar.trim(),
        address: editForm.address.trim(),
        admissionDate: editForm.admissionDate,
        image: editForm.image.trim() || null,
        status: editForm.status,
      }
      if (editForm.password && editForm.password.trim().length >= 4) {
        updatePayload.password = editForm.password.trim()
      }
      await api.updateStudent(student.id, updatePayload)
      toast.success('Student updated successfully')
      setEditOpen(false)
      fetchStudent()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to update student'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEnrollSubmit = async () => {
    if (!student || !enrollCourseId) {
      toast.error('Please select a course')
      return
    }
    const paid = parseFloat(customPaidAmount)
    if (isNaN(paid) || paid < 0) {
      toast.error('Please enter a valid paid amount')
      return
    }
    setSubmitting(true)
    try {
      await api.createEnrollment({
        studentId: student.id,
        courseId: enrollCourseId,
        paymentType: enrollPayment,
        paidAmount: paid,
      })
      toast.success('Enrollment created successfully')
      setEnrollOpen(false)
      setEnrollGroup('')
      setEnrollCourseId('')
      setEnrollPayment('ONE_TIME')
      setCustomPaidAmount('')
      fetchStudent()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to create enrollment'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteEnrollment = async () => {
    if (!deleteEnrollTarget) return
    setDeletingEnroll(true)
    try {
      await api.deleteEnrollment(deleteEnrollTarget.id)
      toast.success('Enrollment removed')
      setDeleteEnrollTarget(null)
      fetchStudent()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to remove enrollment'
      toast.error(msg)
    } finally {
      setDeletingEnroll(false)
    }
  }

  const goBack = () => {
    setSelectedStudentId(null)
    setView('admin-students')
  }

  const handlePrintIdCard = async () => {
    if (!student) return
    const html = await generateIDCardHTML({
      studentName: student.studentName,
      fatherName: student.fatherName,
      accountNo: student.accountNo,
      dob: student.dob,
      admissionDate: student.admissionDate,
      courseName: primaryCourseName,
      image: student.image,
    })
    printHTML(html)
  }

  const setEditField = (k: string, v: string) => {
    setEditForm((f: any) => ({ ...f, [k]: v }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
          <p className="text-sm">Loading student profile...</p>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <p className="text-gray-500">Student not found.</p>
        <Button onClick={goBack} className="bg-gradient-to-r from-orange-500 to-amber-600 text-white">
          Back to Students
        </Button>
      </div>
    )
  }

  const isActive = student.status === 'ACTIVE'
  const firstEnrollment = student.enrollments?.[0]
  const primaryCourseName =
    firstEnrollment?.course?.courseName || 'Not Enrolled'

  return (
    <div>
      {/* Breadcrumb */}
      <PageBreadcrumb
        items={[
          { label: 'Dashboard', onClick: () => setView('admin-dashboard') },
          { label: 'Students', onClick: goBack },
          { label: student.studentName },
        ]}
      />

      <Button
        variant="ghost"
        onClick={goBack}
        className="mb-4 -ml-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Students
      </Button>

      {/* Profile Header Card */}
      <Card className="border-0 shadow-sm mb-6 overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-gradient-to-r from-orange-500 to-amber-600 h-20" />
          <div className="px-6 pb-6 -mt-12">
            <div className="flex flex-col lg:flex-row lg:items-end gap-4">
              <Avatar className="w-24 h-24 border-4 border-white shadow-md">
                {student.image ? (
                  <AvatarImage src={student.image} alt={student.studentName} />
                ) : null}
                <AvatarFallback
                  className={`bg-gradient-to-br ${colorFor(student.studentName)} text-white text-2xl font-bold`}
                >
                  {initialsOf(student.studentName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-2xl font-bold text-gray-800">{student.studentName}</h2>
                  <Badge
                    className={
                      isActive
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }
                  >
                    {isActive ? 'ACTIVE' : 'INACTIVE'}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 flex-wrap">
                  <span className="font-mono">{student.accountNo}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Admitted {formatDate(student.admissionDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5" />
                    {primaryCourseName}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={openEdit}
                  className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white"
                >
                  <Pencil className="w-4 h-4 mr-1" />
                  Edit Student
                </Button>
                <Button
                  onClick={() => setIdCardOpen(true)}
                  className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
                >
                  <IdCard className="w-4 h-4 mr-1" />
                  Generate ID Card
                </Button>
                <Button
                  onClick={handlePrintIdCard}
                  variant="outline"
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                >
                  <Printer className="w-4 h-4 mr-1" />
                  Print ID Card
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
              <User className="w-5 h-5 text-orange-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
              <InfoField label="Father Name" value={student.fatherName} />
              <InfoField label="Mother Name" value={student.motherName} />
              <InfoField label="Date Of Birth" value={formatDate(student.dob)} />
              <InfoField label="Admission Date" value={formatDate(student.admissionDate)} />
              <InfoField
                label="Mobile No."
                value={student.mobile}
                icon={<Phone className="w-3.5 h-3.5 text-gray-400" />}
              />
              <InfoField
                label="Email Id"
                value={student.email}
                icon={<Mail className="w-3.5 h-3.5 text-gray-400" />}
              />
              <InfoField label="Aadhaar Number" value={student.aadhaar} />
              <InfoField label="Account No." value={student.accountNo} />
              <div className="sm:col-span-2">
                <InfoField
                  label="Address"
                  value={student.address}
                  icon={<MapPin className="w-3.5 h-3.5 text-gray-400" />}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
              <GraduationCap className="w-5 h-5 text-amber-500" />
              Academic Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <StatRow
              icon={<BookOpen className="w-4 h-4 text-sky-500" />}
              label="Enrolled Courses"
              value={student.enrollments?.length || 0}
            />
            <StatRow
              icon={<FileText className="w-4 h-4 text-rose-500" />}
              label="Exams Taken"
              value={student.examResults?.length || 0}
            />
            <StatRow
              icon={<Award className="w-4 h-4 text-emerald-500" />}
              label="Certificates"
              value={student.certificates?.length || 0}
            />
            <Separator />
            <div className="text-xs text-gray-500">
              Joined on{' '}
              <span className="font-medium text-gray-700">
                {formatDateTime(student.createdAt || student.admissionDate)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enrolled Courses */}
      <Card className="border-0 shadow-sm mt-6">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
            <BookOpen className="w-5 h-5 text-sky-500" />
            Enrolled Courses
          </CardTitle>
          <Button
            onClick={() => setEnrollOpen(true)}
            size="sm"
            className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            ENROLL IN COURSE
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          {student.enrollments?.length ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Course Group</TableHead>
                  <TableHead className="font-semibold text-gray-700">Course Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Payment Type</TableHead>
                  <TableHead className="font-semibold text-gray-700">Paid Amount</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {student.enrollments.map((en: any) => (
                  <TableRow key={en.id} className="hover:bg-sky-50/40">
                    <TableCell className="text-gray-700">
                      {en.course?.courseGroup || '-'}
                    </TableCell>
                    <TableCell className="font-medium text-gray-800">
                      {en.course?.courseName || '-'}
                    </TableCell>
                    <TableCell className="text-gray-700">
                      <Badge variant="outline" className="border-sky-200 text-sky-700 bg-sky-50">
                        {paymentTypeLabels[en.paymentType] || en.paymentType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-700">
                      ₹{Number(en.paidAmount || 0).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          en.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : en.status === 'COMPLETED'
                              ? 'bg-sky-100 text-sky-700 border border-sky-200 hover:bg-sky-100'
                              : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-100'
                        }
                      >
                        {en.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteEnrollTarget(en)}
                        className="h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        title="Remove Enrollment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-2">
              <BookOpen className="w-10 h-10 opacity-50" />
              <p className="text-sm">Not enrolled in any course yet.</p>
              <Button
                size="sm"
                onClick={() => setEnrollOpen(true)}
                className="bg-gradient-to-r from-orange-500 to-amber-600 text-white mt-2"
              >
                <Plus className="w-4 h-4 mr-1" /> Enroll Now
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Exam Results */}
      <Card className="border-0 shadow-sm mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
            <FileText className="w-5 h-5 text-rose-500" />
            Exam Results
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {student.examResults?.length ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Exam Title</TableHead>
                  <TableHead className="font-semibold text-gray-700">Course</TableHead>
                  <TableHead className="font-semibold text-gray-700">Score</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700">Taken On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {student.examResults.map((r: any) => (
                  <TableRow key={r.id} className="hover:bg-rose-50/40">
                    <TableCell className="font-medium text-gray-800">
                      {r.exam?.title || '-'}
                    </TableCell>
                    <TableCell className="text-gray-700">
                      {r.exam?.course?.courseName || '-'}
                    </TableCell>
                    <TableCell className="text-gray-700">
                      {r.score} / {r.exam?.totalMarks || '-'}
                    </TableCell>
                    <TableCell>
                      {r.status === 'PASS' ? (
                        <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-100">
                          <CheckCircle2 className="w-3 h-3 mr-1" /> PASS
                        </Badge>
                      ) : (
                        <Badge className="bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-100">
                          <XCircle className="w-3 h-3 mr-1" /> FAIL
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-700">{formatDateTime(r.takenAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-2">
              <FileText className="w-10 h-10 opacity-50" />
              <p className="text-sm">No exam results yet.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Certificates */}
      <Card className="border-0 shadow-sm mt-6 mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
            <Award className="w-5 h-5 text-emerald-500" />
            Certificates
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {student.certificates?.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {student.certificates.map((c: any) => (
                <div
                  key={c.id}
                  className="border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white rounded-lg p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between">
                    <Award className="w-8 h-8 text-emerald-500" />
                    <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-100">
                      {c.grade || 'A'}
                    </Badge>
                  </div>
                  <div className="font-semibold text-gray-800 text-sm">
                    {c.course?.courseName || 'Course'}
                  </div>
                  <div className="text-xs text-gray-500 font-mono">{c.certificateNo}</div>
                  <div className="text-xs text-gray-500">Issued: {formatDate(c.issueDate)}</div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      const course = student.enrollments?.find((e: any) => e.courseId === c.courseId)?.course
                      printHTML(await generateCertificateHTML({
                        studentName: student.studentName,
                        fatherName: student.fatherName,
                        courseName: c.course?.courseName || '',
                        courseGroup: course?.courseGroup || '',
                        duration: course?.duration || 180,
                        grade: c.grade,
                        certificateNo: c.certificateNo,
                        accountNo: student.accountNo,
                        issueDate: c.issueDate,
                        admissionDate: student.admissionDate,
                        dob: student.dob,
                        image: student.image,
                      }))
                    }}
                    className="mt-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  >
                    <Printer className="w-3.5 h-3.5 mr-1" /> Print
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400 gap-2">
              <Award className="w-10 h-10 opacity-50" />
              <p className="text-sm">No certificates issued yet.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Student Dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => !submitting && setEditOpen(o)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">Edit Student</DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-gray-700">Student Name *</Label>
              <Input
                value={editForm.studentName || ''}
                onChange={(e) => setEditField('studentName', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Father Name</Label>
              <Input
                value={editForm.fatherName || ''}
                onChange={(e) => setEditField('fatherName', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Mother Name</Label>
              <Input
                value={editForm.motherName || ''}
                onChange={(e) => setEditField('motherName', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Date Of Birth</Label>
              <Input
                type="date"
                value={editForm.dob || ''}
                onChange={(e) => setEditField('dob', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Mobile No. *</Label>
              <Input
                value={editForm.mobile || ''}
                onChange={(e) => setEditField('mobile', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Email Id *</Label>
              <Input
                type="email"
                value={editForm.email || ''}
                onChange={(e) => setEditField('email', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Aadhaar Number</Label>
              <Input
                value={editForm.aadhaar || ''}
                onChange={(e) => setEditField('aadhaar', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Admission Date</Label>
              <Input
                type="date"
                value={editForm.admissionDate || ''}
                onChange={(e) => setEditField('admissionDate', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Status</Label>
              <Select
                value={editForm.status || 'ACTIVE'}
                onValueChange={(v) => setEditField('status', v)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Change Login Password</Label>
              <Input
                type="text"
                value={editForm.password || ''}
                onChange={(e) => setEditField('password', e.target.value)}
                placeholder="Leave blank to keep current password"
              />
              <p className="text-xs text-gray-500">
                Student logs in with Email + this password. Min 4 characters.
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-gray-700">Student Photo (optional)</Label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-orange-200 bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {editForm.image ? (
                    <img src={editForm.image} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    ref={editFileInputRef}
                    onChange={handleEditFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => editFileInputRef.current?.click()}
                    className="border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {editForm.image ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                  {editForm.image && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setEditField('image', '')}
                      className="ml-2 text-rose-600 hover:bg-rose-50"
                    >
                      Remove
                    </Button>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Upload a photo from your device (JPG, PNG, max 2MB).
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-gray-700">Address</Label>
              <Textarea
                value={editForm.address || ''}
                onChange={(e) => setEditField('address', e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2 border-t mt-2">
            <Button
              variant="outline"
              onClick={() => setEditOpen(false)}
              disabled={submitting}
              className="border-rose-300 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Updating...
                </>
              ) : (
                'UPDATE'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enrollment Dialog */}
      <Dialog open={enrollOpen} onOpenChange={(o) => !submitting && setEnrollOpen(o)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">
              Enroll In Course
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-gray-700">Course Group</Label>
              <Select
                value={enrollGroup}
                onValueChange={(v) => {
                  setEnrollGroup(v)
                  setEnrollCourseId('')
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select course group" />
                </SelectTrigger>
                <SelectContent>
                  {courseGroups.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Course Name</Label>
              <Select
                value={enrollCourseId}
                onValueChange={setEnrollCourseId}
                disabled={!enrollGroup}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCourses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.courseName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedCourse && (
            <>
              {/* Fee Details */}
              <div className="border rounded-lg bg-gray-50 p-4">
                <h4 className="text-sm font-bold text-gray-700 mb-3">Fee Details</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <FeeField
                    label="Duration (days)"
                    value={String(selectedCourse.duration || 0)}
                  />
                  <FeeField
                    label="Admission Fee"
                    value={`₹${Number(selectedCourse.admissionFee || 0).toLocaleString('en-IN')}`}
                  />
                  <FeeField
                    label="Tuition Fee"
                    value={`₹${Number(selectedCourse.tuitionFee || 0).toLocaleString('en-IN')}`}
                  />
                  <FeeField
                    label="Total Fee"
                    value={`₹${Number(selectedCourse.totalFee || 0).toLocaleString('en-IN')}`}
                    highlight
                  />
                </div>
                {/* Editable Paid Amount */}
                <div className="mt-4 p-3 rounded-md bg-white border border-orange-200">
                  <Label className="text-xs font-bold text-gray-700 mb-1.5 block">
                    Paid Amount (₹) <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={customPaidAmount}
                    onChange={(e) => setCustomPaidAmount(e.target.value)}
                    placeholder={selectedCourse ? `Enter paid amount (suggested: ₹${paymentAmount.toLocaleString('en-IN')})` : 'Select a course first'}
                    className="text-lg font-bold text-emerald-700"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the fee amount the student has paid. Suggested: ₹{paymentAmount.toLocaleString('en-IN')} (you can enter any amount).
                  </p>
                </div>
              </div>

              {/* Payment Options */}
              <div className="border rounded-lg p-4">
                <h4 className="text-sm font-bold text-gray-700 mb-3">Payment Options</h4>
                <RadioGroup
                  value={enrollPayment}
                  onValueChange={setEnrollPayment}
                  className="space-y-2"
                >
                  <label
                    className={`flex items-center justify-between gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                      enrollPayment === 'ONE_TIME'
                        ? 'border-orange-300 bg-orange-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="ONE_TIME" />
                      <div>
                        <div className="text-sm font-medium text-gray-800">One Time Fee</div>
                        <div className="text-xs text-gray-500">Pay full amount upfront</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-emerald-600">
                      ₹{Number(selectedCourse.totalFee || 0).toLocaleString('en-IN')}
                    </div>
                  </label>
                  <label
                    className={`flex items-center justify-between gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                      enrollPayment === 'THREE_INSTALLMENT'
                        ? 'border-orange-300 bg-orange-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="THREE_INSTALLMENT" />
                      <div>
                        <div className="text-sm font-medium text-gray-800">
                          Three Installment Fee
                        </div>
                        <div className="text-xs text-gray-500">Pay in 3 equal parts</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-emerald-600">
                      ₹{Math.round(Number(selectedCourse.totalFee || 0) / 3).toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-normal text-gray-500">x 3</span>
                    </div>
                  </label>
                  <label
                    className={`flex items-center justify-between gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                      enrollPayment === 'MONTHLY'
                        ? 'border-orange-300 bg-orange-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="MONTHLY" />
                      <div>
                        <div className="text-sm font-medium text-gray-800">Every Month Fee</div>
                        <div className="text-xs text-gray-500">
                          Monthly installment over {selectedCourse.duration || 0} months
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-emerald-600">
                      ₹
                      {Math.round(
                        Number(selectedCourse.tuitionFee || 0) / (selectedCourse.duration || 1),
                      ).toLocaleString('en-IN')}{' '}
                      <span className="text-xs font-normal text-gray-500">/month</span>
                    </div>
                  </label>
                </RadioGroup>
                <div className="mt-3 p-3 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <span className="text-sm text-gray-700">Amount to be paid now:</span>
                  <span className="text-lg font-bold text-emerald-700">
                    ₹{paymentAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Modules */}
              {parsedModules.length > 0 && (
                <div className="border rounded-lg p-4">
                  <h4 className="text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-sky-500" />
                    Course Modules & Subjects
                  </h4>
                  <Accordion type="single" collapsible className="w-full">
                    {parsedModules.map((m, i) => (
                      <AccordionItem key={i} value={`m-${i}`}>
                        <AccordionTrigger className="text-sm hover:no-underline">
                          <span className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-xs font-bold">
                              {i + 1}
                            </span>
                            <span className="font-medium text-gray-800">{m.name}</span>
                          </span>
                        </AccordionTrigger>
                        <AccordionContent>
                          {m.subjects && m.subjects.length > 0 ? (
                            <ul className="grid sm:grid-cols-2 gap-1 ml-8">
                              {m.subjects.map((sub, j) => (
                                <li
                                  key={j}
                                  className="text-sm text-gray-600 flex items-center gap-1.5"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                                  {sub}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-gray-400 ml-8">No subjects listed.</p>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}
            </>
          )}

          <DialogFooter className="gap-2 pt-2 border-t mt-2">
            <Button
              variant="outline"
              onClick={() => setEnrollOpen(false)}
              disabled={submitting}
              className="border-rose-300 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleEnrollSubmit}
              disabled={submitting || !enrollCourseId}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Enrolling...
                </>
              ) : (
                'SUBMIT'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ID Card Modal */}
      <Dialog open={idCardOpen} onOpenChange={setIdCardOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto print-ancestor" showCloseButton>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-800">Student ID Card</DialogTitle>
          </DialogHeader>

          {/* ID Card - print only this */}
          <div className="flex justify-center py-2">
            <div
              id="print-area"
              className="print-area w-[340px] bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden"
            >
              {/* Green Header */}
              <div className="bg-gradient-to-r from-emerald-600 to-green-700 text-white p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-sm leading-tight">The Optimistic Academy</div>
                  <div className="text-[10px] opacity-90">Dhanaula, Punjab</div>
                </div>
                <div className="text-right text-[10px] opacity-90 leading-tight">
                  <div>Ph: 98765-43210</div>
                  <div>info@optimisticacademy.com</div>
                </div>
              </div>

              {/* Body */}
              <div className="p-3 flex gap-3">
                {/* Photo */}
                <div className="flex-shrink-0">
                  <div className="w-20 h-24 rounded-md border-2 border-emerald-300 overflow-hidden bg-gray-100">
                    {student.image ? (
                      <img
                        src={student.image}
                        alt={student.studentName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${colorFor(student.studentName)} flex items-center justify-center text-white text-2xl font-bold`}
                      >
                        {initialsOf(student.studentName)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Fields */}
                <div className="flex-1 space-y-1 text-[11px]">
                  <IdField label="Name" value={student.studentName} />
                  <IdField label="Father" value={student.fatherName} />
                  <IdField label="Account No." value={student.accountNo} />
                  <IdField label="D.O.B" value={formatDate(student.dob)} />
                  <IdField label="Admission" value={formatDate(student.admissionDate)} />
                </div>
              </div>

              {/* Course + QR */}
              <div className="px-3 pb-3 flex items-center justify-between gap-3">
                <div className="flex-1 text-[11px]">
                  <IdField label="Course" value={primaryCourseName} />
                </div>
                <div className="w-16 h-16 bg-white border border-gray-200 rounded p-1 flex-shrink-0">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(student.accountNo)}`}
                    alt="QR Code"
                    className="w-full h-full"
                  />
                </div>
              </div>

              {/* Gray Footer */}
              <div className="bg-gray-800 text-white text-[9px] p-2 text-center leading-tight">
                Near Leaf Store, Bangahar Patti Road, Dhanaula, Punjab. 148105
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2 border-t">
            <Button
              variant="outline"
              onClick={() => setIdCardOpen(false)}
              className="border-rose-300 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handlePrintIdCard}
              className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white"
            >
              <Printer className="w-4 h-4 mr-1" /> PRINT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Enrollment Confirmation */}
      <AlertDialog
        open={!!deleteEnrollTarget}
        onOpenChange={(o) => !deletingEnroll && !o && setDeleteEnrollTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-rose-600">Remove Enrollment</AlertDialogTitle>
            <AlertDialogDescription>
              Remove{' '}
              <span className="font-semibold text-gray-800">
                {deleteEnrollTarget?.course?.courseName}
              </span>{' '}
              from this student? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingEnroll}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteEnrollment}
              disabled={deletingEnroll}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {deletingEnroll ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Removing...
                </>
              ) : (
                'Remove'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Print styles - only the ID card prints */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          .print-area,
          .print-area * {
            visibility: visible !important;
          }
          .print-area {
            position: absolute !important;
            left: 50% !important;
            top: 20px !important;
            transform: translateX(-50%) !important;
            border: 1px solid #ccc !important;
            box-shadow: none !important;
          }
          @page {
            size: auto;
            margin: 0.5cm;
          }
        }
      `}</style>
    </div>
  )
}

function InfoField({
  label,
  value,
  icon,
}: {
  label: string
  value?: string
  icon?: React.ReactNode
}) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      <div className="text-sm text-gray-800 font-medium flex items-center gap-1.5 break-words">
        {icon}
        {value && value.trim() !== '' ? value : <span className="text-gray-400 font-normal">-</span>}
      </div>
    </div>
  )
}

function StatRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: number
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-lg font-bold text-gray-800">{value}</span>
    </div>
  )
}

function FeeField({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div
      className={`rounded-md p-2 ${
        highlight ? 'bg-orange-100 border border-orange-200' : 'bg-white border border-gray-200'
      }`}
    >
      <div className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</div>
      <div
        className={`text-sm font-bold ${highlight ? 'text-orange-700' : 'text-gray-800'} mt-0.5`}
      >
        {value}
      </div>
    </div>
  )
}

function IdField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1">
      <span className="font-bold text-gray-600 min-w-[55px]">{label}:</span>
      <span className="text-gray-800 font-medium break-words">{value || '-'}</span>
    </div>
  )
}
