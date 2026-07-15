'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
} from '@/components/ui/dialog'
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  IdCard,
  Loader2,
  Printer,
  GraduationCap,
  BookOpen,
} from 'lucide-react'
import { toast } from 'sonner'
import { generateIDCardHTML, printHTML } from '@/lib/printUtils'

type Student = {
  id: string
  accountNo: string
  studentName: string
  fatherName: string
  motherName: string
  dob: string
  mobile: string
  email: string
  aadhaar: string
  address: string
  image: string | null
  admissionDate: string
  status: string
  enrollments?: {
    id: string
    status: string
    paymentType: string
    paidAmount: number
    course: {
      id: string
      courseName: string
      courseGroup: string
      duration: number
      totalFee: number
    }
  }[]
}

export default function StudentProfile() {
  const { user } = useAppStore()
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [idCardOpen, setIdCardOpen] = useState(false)

  useEffect(() => {
    if (!user?.studentId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false)
      return
    }
    api
      .getStudent(user.studentId)
      .then((res: any) => setStudent(res.student))
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [user?.studentId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading profile...
      </div>
    )
  }

  if (!student) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-12 text-center">
          <UserIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Profile not found</p>
        </CardContent>
      </Card>
    )
  }

  const initials = student.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const enrollments = student.enrollments || []

  const personalInfo = [
    { label: 'Account Number', value: student.accountNo, icon: IdCard },
    { label: 'Father Name', value: student.fatherName, icon: UserIcon },
    { label: 'Mother Name', value: student.motherName, icon: UserIcon },
    { label: 'Date of Birth', value: student.dob, icon: Calendar },
    { label: 'Aadhaar No.', value: student.aadhaar, icon: IdCard },
    { label: 'Admission Date', value: student.admissionDate, icon: Calendar },
  ]

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="View your personal and academic information"
        action={
          <Button
            onClick={() => setIdCardOpen(true)}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
          >
            <IdCard className="w-4 h-4" />
            VIEW ID CARD
          </Button>
        }
      />

      {/* Profile Header Card */}
      <Card className="border-0 shadow-sm mb-6 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-orange-500 to-amber-600" />
        <CardContent className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12">
            <Avatar className="w-24 h-24 border-4 border-white shadow-md">
              {student.image ? (
                <img
                  src={student.image}
                  alt={student.studentName}
                  className="w-full h-full object-cover"
                />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-600 text-white text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left pb-1">
              <h2 className="text-xl font-bold text-gray-800">{student.studentName}</h2>
              <p className="text-sm text-gray-500">{student.accountNo}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge
                  className={
                    student.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-700'
                  }
                >
                  {student.status}
                </Badge>
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Admitted: {student.admissionDate}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <Card className="border-0 shadow-sm lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-orange-500" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              {personalInfo.map((p) => (
                <div key={p.label} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                    <p.icon className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">{p.label}</p>
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {p.value || '-'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-gray-50 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 text-orange-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Address</p>
                <p className="text-sm font-medium text-gray-800">{student.address || '-'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Communication */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-500" />
              Communication
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-sm font-medium text-gray-800 truncate">{student.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Mobile</p>
                <p className="text-sm font-medium text-gray-800">{student.mobile}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enrolled Courses Table */}
      <Card className="border-0 shadow-sm mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-500" />
            Enrolled Courses
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {enrollments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              You are not enrolled in any course yet
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold">Course Name</TableHead>
                    <TableHead className="font-semibold">Group</TableHead>
                    <TableHead className="font-semibold">Duration</TableHead>
                    <TableHead className="font-semibold">Total Fee</TableHead>
                    <TableHead className="font-semibold">Paid</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollments.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium text-gray-800">
                        {e.course?.courseName || '-'}
                      </TableCell>
                      <TableCell className="text-sm">{e.course?.courseGroup || '-'}</TableCell>
                      <TableCell className="text-sm">{e.course?.duration} days</TableCell>
                      <TableCell className="text-sm">₹{e.course?.totalFee}</TableCell>
                      <TableCell className="text-sm">₹{e.paidAmount}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            e.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700'
                              : e.status === 'COMPLETED'
                                ? 'bg-sky-100 text-sky-700'
                                : 'bg-gray-100 text-gray-600'
                          }
                        >
                          {e.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ID Card Modal */}
      <Dialog open={idCardOpen} onOpenChange={setIdCardOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Student ID Card</DialogTitle>
          </DialogHeader>
          <div className="print-area">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-green-700 text-white p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base">The Optimistic Academy</h3>
              </div>
              <p className="text-xs text-white/90">Dhanaula, Punjab</p>
              <p className="text-[10px] text-white/80 mt-0.5">STUDENT IDENTITY CARD</p>
            </div>

            {/* Card Body */}
            <div className="p-4 bg-white">
              <div className="flex gap-4 mb-4">
                <div className="w-20 h-24 rounded-md overflow-hidden border-2 border-emerald-500 bg-gray-100 flex-shrink-0">
                  {student.image ? (
                    <img
                      src={student.image}
                      alt={student.studentName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-amber-100">
                      <span className="text-xl font-bold text-orange-500">{initials}</span>
                    </div>
                  )}
                </div>
                <div className="w-20 h-20 flex-shrink-0">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                      student.accountNo,
                    )}`}
                    alt="QR Code"
                    className="w-full h-full"
                  />
                  <p className="text-[9px] text-center text-gray-400 mt-0.5">Scan to verify</p>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Name</span>
                  <span className="font-semibold text-gray-800">{student.studentName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Account No.</span>
                  <span className="font-semibold text-gray-800">{student.accountNo}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Father</span>
                  <span className="font-semibold text-gray-800">{student.fatherName}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">DOB</span>
                  <span className="font-semibold text-gray-800">{student.dob}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Course</span>
                  <span className="font-semibold text-gray-800 text-right text-xs">
                    {enrollments[0]?.course?.courseName || 'Not Enrolled'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Mobile</span>
                  <span className="font-semibold text-gray-800">{student.mobile}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-500 text-xs">Valid Upto</span>
                  <span className="font-semibold text-gray-800">
                    {enrollments[0]?.course?.duration
                      ? `${enrollments[0].course.duration} days`
                      : '-'}
                  </span>
                </div>
              </div>

              {/* Address Footer */}
              <div className="mt-3 pt-3 border-t-2 border-emerald-500 bg-emerald-50 p-2 rounded text-center">
                <p className="text-[10px] text-gray-500">Address</p>
                <p className="text-xs text-gray-700">{student.address}</p>
              </div>
            </div>
          </div>

          <DialogFooter className="p-3 bg-gray-50 no-print">
            <Button
              onClick={async () => {
                if (!student) return
                printHTML(await generateIDCardHTML({
                  studentName: student.studentName,
                  fatherName: student.fatherName,
                  accountNo: student.accountNo,
                  dob: student.dob,
                  admissionDate: student.admissionDate,
                  courseName: student.enrollments?.[0]?.course?.courseName || 'Not Enrolled',
                  image: student.image,
                }))
              }}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              <Printer className="w-4 h-4" />
              PRINT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
