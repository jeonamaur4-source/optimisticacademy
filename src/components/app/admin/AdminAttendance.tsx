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
  DialogFooter,
} from '@/components/ui/dialog'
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
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Plus,
  Calendar,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Loader2,
  Download,
} from 'lucide-react'

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE'

type AttendanceRecord = {
  id: string
  studentId: string
  date: string
  status: AttendanceStatus
  note?: string | null
  createdAt: string
  student?: {
    id: string
    studentName: string
    accountNo: string
    mobile?: string | null
    email?: string | null
  }
}

type Student = {
  id: string
  studentName: string
  accountNo: string
}

const STATUSES: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE']

const todayStr = () => new Date().toISOString().slice(0, 10)

const statusBadge = (s: AttendanceStatus) => {
  if (s === 'PRESENT') {
    return (
      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 gap-1">
        <CheckCircle2 className="w-3 h-3" />
        PRESENT
      </Badge>
    )
  }
  if (s === 'ABSENT') {
    return (
      <Badge className="bg-red-100 text-red-700 hover:bg-red-100 gap-1">
        <XCircle className="w-3 h-3" />
        ABSENT
      </Badge>
    )
  }
  return (
    <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 gap-1">
      <Clock className="w-3 h-3" />
      LATE
    </Badge>
  )
}

const formatDate = (d: string) => {
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return d
  }
}

const initials = (name: string) =>
  (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export default function AdminAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [filterStartDate, setFilterStartDate] = useState<string>(todayStr())
  const [filterEndDate, setFilterEndDate] = useState<string>(todayStr())
  const [filterStudentId, setFilterStudentId] = useState<string>('all')

  // Bulk-mark dialog
  const [markOpen, setMarkOpen] = useState(false)
  const [markDate, setMarkDate] = useState<string>(todayStr())
  const [markStatuses, setMarkStatuses] = useState<Record<string, AttendanceStatus>>({})
  const [markNotes, setMarkNotes] = useState<Record<string, string>>({})
  const [marking, setMarking] = useState(false)

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false)
  const [editRecord, setEditRecord] = useState<AttendanceRecord | null>(null)
  const [editStatus, setEditStatus] = useState<AttendanceStatus>('PRESENT')
  const [editNote, setEditNote] = useState('')
  const [saving, setSaving] = useState(false)

  // Delete
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [studentsRes] = await Promise.all([api.listStudents({ limit: 1000 })])
      setStudents((studentsRes as any).students || [])

      // Attendance filtered by selected date-range/student
      const params: { startDate?: string; endDate?: string; studentId?: string } = {}
      if (filterStartDate && filterEndDate) {
        params.startDate = filterStartDate
        params.endDate = filterEndDate
      }
      if (filterStudentId && filterStudentId !== 'all') params.studentId = filterStudentId
      const attRes = await api.listAttendance(params)
      setRecords((attRes as any).attendance || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load attendance')
    } finally {
      setLoading(false)
    }
  }, [filterStartDate, filterEndDate, filterStudentId])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openMarkDialog = () => {
    setMarkDate(todayStr())
    // Default every student to PRESENT for quick marking
    const initStatuses: Record<string, AttendanceStatus> = {}
    const initNotes: Record<string, string> = {}
    students.forEach((s) => {
      initStatuses[s.id] = 'PRESENT'
    })
    setMarkStatuses(initStatuses)
    setMarkNotes(initNotes)
    setMarkOpen(true)
  }

  const handleBulkSubmit = async () => {
    if (!markDate) {
      toast.error('Please select a date')
      return
    }
    setMarking(true)
    let created = 0
    let failed = 0
    // Sequential to avoid race / partial failures cascading
    for (const s of students) {
      const status = markStatuses[s.id]
      if (!status) continue
      try {
        await api.createAttendance({
          studentId: s.id,
          date: markDate,
          status,
          note: markNotes[s.id] || undefined,
        })
        created++
      } catch {
        failed++
      }
    }
    setMarking(false)
    setMarkOpen(false)
    if (created > 0) {
      toast.success(`Marked attendance for ${created} student${created > 1 ? 's' : ''}${failed ? ` (${failed} failed)` : ''}`)
    } else {
      toast.error('No attendance was saved')
    }
    loadData()
  }

  const openEdit = (rec: AttendanceRecord) => {
    setEditRecord(rec)
    setEditStatus(rec.status)
    setEditNote(rec.note || '')
    setEditOpen(true)
  }

  const handleEditSave = async () => {
    if (!editRecord) return
    setSaving(true)
    try {
      await api.updateAttendance(editRecord.id, {
        status: editStatus,
        note: editNote || undefined,
      })
      toast.success('Attendance updated')
      setEditOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to update attendance')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteAttendance(deleteId)
      toast.success('Attendance record deleted')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete record')
    }
  }

  const exportAttendance = () => {
    if (records.length === 0) {
      toast.error('No attendance records to export')
      return
    }

    try {
      const escapeCsv = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
      const csv = [
        ['Student Name', 'Account No.', 'Date', 'Status', 'Notes'].map(escapeCsv).join(','),
        ...records.map((r) => [
          r.student?.studentName || '',
          r.student?.accountNo || '',
          r.date,
          r.status,
          r.note || '',
        ].map(escapeCsv).join(',')),
      ].join('\n')

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url

      let filename = 'attendance_report.csv'
      if (filterStudentId && filterStudentId !== 'all') {
        const student = students.find((s) => s.id === filterStudentId)
        filename = `${(student?.studentName || 'student').replace(/[^a-z0-9]+/gi, '_')}_attendance_${filterStartDate}_to_${filterEndDate}.csv`
      } else if (filterStartDate && filterEndDate) {
        filename = `attendance_report_${filterStartDate}_to_${filterEndDate}.csv`
      }

      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Attendance Excel/CSV downloaded successfully')
    } catch (e: any) {
      toast.error(e.message || 'Failed to export attendance')
    }
  }

  const presentCount = records.filter((r) => r.status === 'PRESENT').length
  const absentCount = records.filter((r) => r.status === 'ABSENT').length
  const lateCount = records.filter((r) => r.status === 'LATE').length

  return (
    <div>
      <PageHeader
        title="Attendance Management"
        subtitle="Mark and track daily student attendance"
        action={
          <Button
            onClick={openMarkDialog}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            MARK ATTENDANCE
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Marked</p>
                <p className="text-lg font-bold text-gray-800">{records.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Present</p>
                <p className="text-lg font-bold text-emerald-700">{presentCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Late</p>
                <p className="text-lg font-bold text-amber-700">{lateCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center">
                <XCircle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Absent</p>
                <p className="text-lg font-bold text-red-700">{absentCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 mb-4">
            <div className="flex-1">
              <Label className="text-xs text-gray-500 mb-1 block">Start Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <Input
                  type="date"
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex-1">
              <Label className="text-xs text-gray-500 mb-1 block">End Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <Input
                  type="date"
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex-1">
              <Label className="text-xs text-gray-500 mb-1 block">Student</Label>
              <Select
                value={filterStudentId}
                onValueChange={(v) => setFilterStudentId(v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All students" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All students</SelectItem>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.studentName} ({s.accountNo})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setFilterStartDate(todayStr())
                setFilterEndDate(todayStr())
                setFilterStudentId('all')
              }}
              className="sm:w-auto"
            >
              Reset
            </Button>
            <Button
              variant="outline"
              onClick={exportAttendance}
              className="sm:w-auto text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <Download className="w-4 h-4 mr-1" />
              Export Excel/CSV
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Student Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Date</TableHead>
                  <TableHead className="font-semibold text-gray-700">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700">Notes</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={5}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : records.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-gray-400">
                      <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      No attendance records for this filter
                    </TableCell>
                  </TableRow>
                ) : (
                  records.map((r) => (
                    <TableRow key={r.id} className="hover:bg-orange-50/40">
                      <TableCell className="font-medium text-gray-800">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {initials(r.student?.studentName || '?')}
                          </div>
                          <div>
                            <div className="font-medium">{r.student?.studentName || 'Unknown'}</div>
                            <div className="text-xs text-gray-500">{r.student?.accountNo}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">{formatDate(r.date)}</TableCell>
                      <TableCell>{statusBadge(r.status)}</TableCell>
                      <TableCell className="text-gray-600 text-sm max-w-xs truncate" title={r.note || ''}>
                        {r.note || <span className="text-gray-300">—</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEdit(r)}
                            className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeleteId(r.id)}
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
        </CardContent>
      </Card>

      {/* Bulk-mark dialog */}
      <Dialog open={markOpen} onOpenChange={(o) => !o && setMarkOpen(false)}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Mark Attendance</DialogTitle>
            <DialogDescription>
              Select status for each student. Default is PRESENT. Click a status button to change.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-2 mb-3">
            <Label htmlFor="mark-date" className="text-sm text-gray-600 whitespace-nowrap">
              Date:
            </Label>
            <Input
              id="mark-date"
              type="date"
              value={markDate}
              onChange={(e) => setMarkDate(e.target.value)}
              className="max-w-[180px]"
            />
            <div className="ml-auto text-xs text-gray-500">
              {students.length} students
            </div>
          </div>

          <div className="overflow-y-auto flex-1 -mx-1 px-1 max-h-[55vh] custom-scroll">
            <div className="space-y-2">
              {students.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  No students found
                </div>
              ) : (
                students.map((s) => {
                  const status = markStatuses[s.id] || 'PRESENT'
                  return (
                    <div
                      key={s.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-lg border border-gray-200 hover:border-orange-300 transition-colors"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {initials(s.studentName)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-800 truncate">{s.studentName}</div>
                          <div className="text-xs text-gray-500">{s.accountNo}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {STATUSES.map((st) => {
                          const active = status === st
                          const cls =
                            st === 'PRESENT'
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : st === 'ABSENT'
                                ? 'bg-red-600 hover:bg-red-700 text-white'
                                : 'bg-amber-500 hover:bg-amber-600 text-white'
                          return (
                            <Button
                              key={st}
                              size="sm"
                              type="button"
                              onClick={() =>
                                setMarkStatuses((prev) => ({ ...prev, [s.id]: st }))
                              }
                              className={
                                active
                                  ? `${cls} h-8 px-3 text-xs`
                                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600 h-8 px-3 text-xs'
                              }
                            >
                              {st === 'PRESENT' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                              {st === 'ABSENT' && <XCircle className="w-3 h-3 mr-1" />}
                              {st === 'LATE' && <Clock className="w-3 h-3 mr-1" />}
                              {st}
                            </Button>
                          )
                        })}
                      </div>
                      <Input
                        placeholder="Note (optional)"
                        value={markNotes[s.id] || ''}
                        onChange={(e) =>
                          setMarkNotes((prev) => ({ ...prev, [s.id]: e.target.value }))
                        }
                        className="sm:max-w-[160px] h-8 text-xs"
                      />
                    </div>
                  )
                })
              )}
            </div>
          </div>

          <DialogFooter className="mt-3">
            <Button
              variant="destructive"
              onClick={() => setMarkOpen(false)}
              className="bg-red-600 hover:bg-red-700"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleBulkSubmit}
              disabled={marking || students.length === 0}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {marking ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  SAVING...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  SAVE ATTENDANCE
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => !o && setEditOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Attendance</DialogTitle>
            <DialogDescription>
              {editRecord?.student?.studentName} — {editRecord ? formatDate(editRecord.date) : ''}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Status</Label>
              <Select
                value={editStatus}
                onValueChange={(v) => setEditStatus(v as AttendanceStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Note</Label>
              <Textarea
                rows={3}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                placeholder="Optional note..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="destructive"
              onClick={() => setEditOpen(false)}
              className="bg-red-600 hover:bg-red-700"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={saving}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null}
              SAVE CHANGES
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete attendance record?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The attendance record will be permanently removed.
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
