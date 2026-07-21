'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { api, ApiError } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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
import {
  UserPlus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Users,
  Loader2,
  Upload,
  User as UserIcon,
} from 'lucide-react'
import { toast } from 'sonner'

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
  enrollments?: { course?: { courseName: string } }[]
}

const emptyForm = {
  studentName: '',
  fatherName: '',
  motherName: '',
  dob: '',
  mobile: '',
  email: '',
  aadhaar: '',
  address: '',
  admissionDate: new Date().toISOString().slice(0, 10),
  image: '',
  password: '',
}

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

export default function AdminStudents() {
  const { setView, setSelectedStudentId } = useAppStore()

  const [students, setStudents] = useState<Student[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [submitting, setSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Convert file to base64 for storage
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setField('image', reader.result as string)
    }
    reader.onerror = () => toast.error('Failed to read image')
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await api.listStudents({ search, page, limit })
      setStudents(res?.students || [])
      setTotal(res?.pagination?.total || 0)
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to load students'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }, [search, page, limit])

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput)
      setPage(1)
    }, 350)
    return () => clearTimeout(t)
  }, [searchInput])

  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = total === 0 ? 0 : (page - 1) * limit + 1
  const end = Math.min(page * limit, total)

  // Page numbers to show: current ± 2, with first/last
  const pageNumbers: number[] = []
  const from = Math.max(1, page - 2)
  const to = Math.min(totalPages, page + 2)
  for (let i = from; i <= to; i++) pageNumbers.push(i)

  const openAdd = () => {
    setEditingId(null)
    setForm({
      ...emptyForm,
      admissionDate: new Date().toISOString().slice(0, 10),
    })
    setDialogOpen(true)
  }

  const openEdit = (s: Student) => {
    setEditingId(s.id)
    setForm({
      studentName: s.studentName || '',
      fatherName: s.fatherName || '',
      motherName: s.motherName || '',
      dob: s.dob || '',
      mobile: s.mobile || '',
      email: s.email || '',
      aadhaar: s.aadhaar || '',
      address: s.address || '',
      admissionDate: s.admissionDate || new Date().toISOString().slice(0, 10),
      image: s.image || '',
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!form.studentName.trim()) {
      toast.error('Student Name is required')
      return
    }
    if (!form.mobile.trim()) {
      toast.error('Mobile No. is required')
      return
    }
    if (!form.email.trim()) {
      toast.error('Email Id is required')
      return
    }
    setSubmitting(true)
    try {
      const payload: any = {
        studentName: form.studentName.trim(),
        fatherName: form.fatherName.trim(),
        motherName: form.motherName.trim(),
        dob: form.dob,
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        aadhaar: form.aadhaar.trim(),
        address: form.address.trim(),
        admissionDate: form.admissionDate,
        image: form.image.trim() || null,
      }
      if (form.password.trim()) {
        payload.password = form.password.trim()
      }
      if (editingId) {
        await api.updateStudent(editingId, payload)
        toast.success('Student updated successfully')
      } else {
        await api.createStudent(payload)
        toast.success(
          form.password.trim()
            ? 'Student added successfully with your chosen password'
            : 'Student added successfully (default password: student123)'
        )
      }
      setDialogOpen(false)
      fetchStudents()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to save student'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteStudent(deleteTarget.id)
      toast.success('Student deleted successfully')
      setDeleteTarget(null)
      // If we deleted the last item on a page > 1, go back a page
      if (students.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        fetchStudents()
      }
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to delete student'
      toast.error(msg)
    } finally {
      setDeleting(false)
    }
  }

  const handleView = (s: Student) => {
    setSelectedStudentId(s.id)
    setView('admin-student-detail')
  }

  const setField = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
  }

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`Total ${total} student${total === 1 ? '' : 's'} enrolled`}
        action={
          <Button
            onClick={openAdd}
            className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-sm"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            ADD STUDENT
          </Button>
        }
      />

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 whitespace-nowrap">Show</span>
              <Select
                value={String(limit)}
                onValueChange={(v) => {
                  setLimit(Number(v))
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-[80px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span className="text-sm text-gray-600 whitespace-nowrap">entries</span>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name, email, mobile, account, father..."
                className="pl-9 h-9"
              />
            </div>
          </div>

          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 hover:bg-gray-50">
                <TableHead className="px-4 font-semibold text-gray-700">Student Name</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Father Name</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Mobile No.</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Account No.</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Course</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Admission Date</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700">Status</TableHead>
                <TableHead className="px-4 font-semibold text-gray-700 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Loading students...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Users className="w-10 h-10 opacity-50" />
                      <p className="text-sm">
                        {search ? 'No students match your search.' : 'No students found.'}
                      </p>
                      {!search && (
                        <Button
                          size="sm"
                          onClick={openAdd}
                          className="bg-gradient-to-r from-emerald-500 to-green-600 text-white mt-2"
                        >
                          <UserPlus className="w-4 h-4 mr-1" /> Add First Student
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                students.map((s) => {
                  const courseName =
                    s.enrollments && s.enrollments.length > 0
                      ? s.enrollments[0].course?.courseName || 'Not Enrolled'
                      : 'Not Enrolled'
                  const isActive = s.status === 'ACTIVE'
                  return (
                    <TableRow key={s.id} className="hover:bg-orange-50/40">
                      <TableCell className="px-4">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-9 h-9 border border-gray-100">
                            <AvatarFallback
                              className={`bg-gradient-to-br ${colorFor(s.studentName)} text-white text-xs font-bold`}
                            >
                              {initialsOf(s.studentName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-medium text-gray-800 truncate">{s.studentName}</div>
                            <div className="text-xs text-gray-500 truncate">{s.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 text-gray-700">{s.fatherName || '-'}</TableCell>
                      <TableCell className="px-4 text-gray-700">{s.mobile || '-'}</TableCell>
                      <TableCell className="px-4 text-gray-700 font-mono text-xs">{s.accountNo}</TableCell>
                      <TableCell className="px-4">
                        <Badge
                          variant="outline"
                          className={
                            courseName === 'Not Enrolled'
                              ? 'border-gray-200 text-gray-500 bg-gray-50'
                              : 'border-orange-200 text-orange-700 bg-orange-50'
                          }
                        >
                          {courseName}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 text-gray-700">{formatDate(s.admissionDate)}</TableCell>
                      <TableCell className="px-4">
                        <Badge
                          className={
                            isActive
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-100'
                          }
                        >
                          {isActive ? 'ACTIVE' : 'INACTIVE'}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleView(s)}
                            className="h-8 w-8 p-0 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEdit(s)}
                            className="h-8 w-8 p-0 text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteTarget(s)}
                            className="h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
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

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
            <div className="text-sm text-gray-600">
              {loading
                ? 'Loading...'
                : `Showing ${start} to ${end} of ${total} ${total === 1 ? 'entry' : 'entries'}`}
            </div>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 px-3"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">Previous</span>
              </Button>
              {from > 1 && (
                <>
                  <Button
                    size="sm"
                    variant={page === 1 ? 'default' : 'outline'}
                    onClick={() => setPage(1)}
                    className="h-8 w-8 p-0"
                  >
                    1
                  </Button>
                  {from > 2 && <span className="px-1 text-gray-400">…</span>}
                </>
              )}
              {pageNumbers.map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant={p === page ? 'default' : 'outline'}
                  onClick={() => setPage(p)}
                  className={`h-8 w-8 p-0 ${
                    p === page
                      ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white border-0'
                      : ''
                  }`}
                >
                  {p}
                </Button>
              ))}
              {to < totalPages && (
                <>
                  {to < totalPages - 1 && <span className="px-1 text-gray-400">…</span>}
                  <Button
                    size="sm"
                    variant={page === totalPages ? 'default' : 'outline'}
                    onClick={() => setPage(totalPages)}
                    className="h-8 w-8 p-0"
                  >
                    {totalPages}
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-3"
              >
                <span className="hidden sm:inline mr-1">Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !submitting && setDialogOpen(o)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-800">
              {editingId ? 'Edit Student' : 'Add Student'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Student Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                value={form.studentName}
                onChange={(e) => setField('studentName', e.target.value)}
                placeholder="e.g. Rajwinder Kaur"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Father Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                value={form.fatherName}
                onChange={(e) => setField('fatherName', e.target.value)}
                placeholder="e.g. Harpreet Singh"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Mother Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                value={form.motherName}
                onChange={(e) => setField('motherName', e.target.value)}
                placeholder="e.g. Manjeet Kaur"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Date Of Birth</Label>
              <Input
                type="date"
                value={form.dob}
                onChange={(e) => setField('dob', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Mobile No. <span className="text-rose-500">*</span>
              </Label>
              <Input
                value={form.mobile}
                onChange={(e) => setField('mobile', e.target.value)}
                placeholder="e.g. 9876543210"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Email Id (Login Username) <span className="text-rose-500">*</span>
              </Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="e.g. student@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">
                Login Password {editingId ? '(leave blank to keep current)' : '(optional)'}
              </Label>
              <Input
                type="text"
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                placeholder={editingId ? 'Enter new password to change' : 'Default: student123'}
              />
              <p className="text-xs text-gray-500">
                {editingId
                  ? 'Leave blank to keep existing password. Min 4 characters.'
                  : 'Leave blank to use default password "student123". Min 4 characters.'}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Aadhaar Number</Label>
              <Input
                value={form.aadhaar}
                onChange={(e) => setField('aadhaar', e.target.value)}
                placeholder="12-digit Aadhaar No."
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-gray-700">Admission Date</Label>
              <Input
                type="date"
                value={form.admissionDate}
                onChange={(e) => setField('admissionDate', e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-gray-700">Address</Label>
              <Textarea
                value={form.address}
                onChange={(e) => setField('address', e.target.value)}
                placeholder="Full residential address"
                rows={2}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-gray-700">Student Photo (optional)</Label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-orange-200 bg-gray-100 flex items-center justify-center flex-shrink-0">
                  {form.image ? (
                    <img src={form.image} alt="Student" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {form.image ? 'Change Photo' : 'Upload Photo'}
                  </Button>
                  {form.image && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setField('image', '')}
                      className="ml-2 text-rose-600 hover:bg-rose-50"
                    >
                      Remove
                    </Button>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Upload a photo from your device (JPG, PNG). Leave blank to use initials avatar.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2 border-t mt-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
              className="border-rose-300 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editingId ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>{editingId ? 'UPDATE' : 'SUBMIT'}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !deleting && !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-rose-600">Delete Student</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{' '}
              <span className="font-semibold text-gray-800">{deleteTarget?.studentName}</span> (
              {deleteTarget?.accountNo})? This will also remove the user account, enrollments, exam
              results and certificates. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
