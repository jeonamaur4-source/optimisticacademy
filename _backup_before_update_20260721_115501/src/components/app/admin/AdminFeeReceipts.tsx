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
  Eye,
  Printer,
  Trash2,
  Receipt as ReceiptIcon,
  Loader2,
  IndianRupee,
  Hash,
} from 'lucide-react'
import { printHTML } from '@/lib/printUtils'
import { generateFeeReceiptHTML } from '@/lib/feeReceiptUtils'

type PaymentType = 'ONE_TIME' | 'INSTALLMENT' | 'MONTHLY'

type FeeReceipt = {
  id: string
  receiptNo: string
  studentId: string
  amount: number
  paymentType: PaymentType
  paymentDate: string
  remarks?: string | null
  courseId?: string | null
  createdAt: string
  student?: {
    id: string
    studentName: string
    accountNo: string
    mobile?: string | null
    email?: string | null
  }
  course?: { id: string; courseName: string } | null
}

const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  ONE_TIME: 'One Time',
  INSTALLMENT: 'Installment',
  MONTHLY: 'Monthly',
}

const paymentTypeBadge = (t: PaymentType) => {
  const label = PAYMENT_TYPE_LABELS[t] || t
  const cls =
    t === 'ONE_TIME'
      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
      : t === 'INSTALLMENT'
        ? 'bg-amber-100 text-amber-700 hover:bg-amber-100'
        : 'bg-sky-100 text-sky-700 hover:bg-sky-100'
  return <Badge className={cls}>{label}</Badge>
}

const todayStr = () => new Date().toISOString().slice(0, 10)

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

const formatCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)

const initials = (name: string) =>
  (name || '?')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export default function AdminFeeReceipts() {
  const [receipts, setReceipts] = useState<FeeReceipt[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [courses, setCourses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Generate dialog
  const [genOpen, setGenOpen] = useState(false)
  const [gen, setGen] = useState({
    studentId: '',
    amount: '',
    paymentType: 'ONE_TIME' as PaymentType,
    courseId: 'none',
    paymentDate: todayStr(),
    remarks: '',
  })
  const [generating, setGenerating] = useState(false)

  // View dialog
  const [viewReceipt, setViewReceipt] = useState<FeeReceipt | null>(null)
  const [viewOpen, setViewOpen] = useState(false)

  // Delete
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [receiptsRes, studentsRes, coursesRes] = await Promise.all([
        api.listFeeReceipts(),
        api.listStudents({ limit: 1000 }),
        api.listCourses(),
      ])
      setReceipts((receiptsRes as any).receipts || [])
      setStudents((studentsRes as any).students || [])
      setCourses((coursesRes as any).courses || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load fee receipts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openGenerate = () => {
    setGen({
      studentId: students[0]?.id || '',
      amount: '',
      paymentType: 'ONE_TIME',
      courseId: 'none',
      paymentDate: todayStr(),
      remarks: '',
    })
    setGenOpen(true)
  }

  const handleGenerate = async () => {
    if (!gen.studentId) {
      toast.error('Please select a student')
      return
    }
    const amount = parseFloat(gen.amount)
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }
    if (!gen.paymentDate) {
      toast.error('Please select a payment date')
      return
    }
    setGenerating(true)
    try {
      const payload: any = {
        studentId: gen.studentId,
        amount,
        paymentType: gen.paymentType,
        paymentDate: gen.paymentDate,
        remarks: gen.remarks || undefined,
      }
      if (gen.courseId && gen.courseId !== 'none') {
        payload.courseId = gen.courseId
      }
      await api.createFeeReceipt(payload)
      toast.success('Fee receipt generated')
      setGenOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to generate receipt')
    } finally {
      setGenerating(false)
    }
  }

  const handlePrint = (r: FeeReceipt) => {
    const html = generateFeeReceiptHTML({
      receiptNo: r.receiptNo,
      studentName: r.student?.studentName || '',
      accountNo: r.student?.accountNo || '',
      mobile: r.student?.mobile,
      email: r.student?.email,
      courseName: r.course?.courseName || null,
      amount: Number(r.amount),
      paymentType: r.paymentType,
      paymentDate: r.paymentDate,
      remarks: r.remarks,
    })
    printHTML(html)
  }

  const openView = (r: FeeReceipt) => {
    setViewReceipt(r)
    setViewOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteFeeReceipt(deleteId)
      toast.success('Receipt deleted')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete receipt')
    }
  }

  const totalAmount = receipts.reduce((sum, r) => sum + Number(r.amount || 0), 0)

  return (
    <div>
      <PageHeader
        title="Fee Receipts"
        subtitle="Generate and manage student fee payment receipts"
        action={
          <Button
            onClick={openGenerate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            GENERATE RECEIPT
          </Button>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center">
                <ReceiptIcon className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Receipts</p>
                <p className="text-lg font-bold text-gray-800">{receipts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <IndianRupee className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Collected</p>
                <p className="text-lg font-bold text-emerald-700">{formatCurrency(totalAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm col-span-2 sm:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <Hash className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Latest Receipt</p>
                <p className="text-sm font-bold text-gray-800 truncate" title={receipts[0]?.receiptNo || ''}>
                  {receipts[0]?.receiptNo || '—'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">Receipt No.</TableHead>
                  <TableHead className="font-semibold text-gray-700">Student Name</TableHead>
                  <TableHead className="font-semibold text-gray-700">Amount</TableHead>
                  <TableHead className="font-semibold text-gray-700">Payment Type</TableHead>
                  <TableHead className="font-semibold text-gray-700">Date</TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={6}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : receipts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-gray-400">
                      <ReceiptIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      No fee receipts generated yet
                    </TableCell>
                  </TableRow>
                ) : (
                  receipts.map((r) => (
                    <TableRow key={r.id} className="hover:bg-orange-50/40">
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-700">
                          <Hash className="w-3 h-3 text-gray-400" />
                          {r.receiptNo}
                        </span>
                      </TableCell>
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
                      <TableCell className="font-semibold text-emerald-700">
                        {formatCurrency(Number(r.amount))}
                      </TableCell>
                      <TableCell>{paymentTypeBadge(r.paymentType)}</TableCell>
                      <TableCell className="text-gray-600 text-sm">{formatDate(r.paymentDate)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openView(r)}
                            className="h-8 w-8 p-0 text-sky-600 hover:bg-sky-50"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handlePrint(r)}
                            className="h-8 w-8 p-0 text-emerald-600 hover:bg-emerald-50"
                            title="Print"
                          >
                            <Printer className="w-4 h-4" />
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

      {/* Generate dialog */}
      <Dialog open={genOpen} onOpenChange={(o) => !o && setGenOpen(false)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Generate Fee Receipt</DialogTitle>
            <DialogDescription>
              Create a new fee receipt for a student. Receipt number is auto-generated.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Student *</Label>
              <Select
                value={gen.studentId}
                onValueChange={(v) => setGen((p) => ({ ...p, studentId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select student" />
                </SelectTrigger>
                <SelectContent>
                  {students.length === 0 ? (
                    <SelectItem value="" disabled>No students available</SelectItem>
                  ) : (
                    students.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.studentName} ({s.accountNo})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm text-gray-600 mb-1.5 block">Amount (Rs.) *</Label>
                <Input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="e.g. 5000"
                  value={gen.amount}
                  onChange={(e) => setGen((p) => ({ ...p, amount: e.target.value }))}
                />
              </div>
              <div>
                <Label className="text-sm text-gray-600 mb-1.5 block">Payment Date *</Label>
                <Input
                  type="date"
                  value={gen.paymentDate}
                  onChange={(e) => setGen((p) => ({ ...p, paymentDate: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Payment Type</Label>
              <Select
                value={gen.paymentType}
                onValueChange={(v) => setGen((p) => ({ ...p, paymentType: v as PaymentType }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ONE_TIME">One Time</SelectItem>
                  <SelectItem value="INSTALLMENT">Installment</SelectItem>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Course (optional)</Label>
              <Select
                value={gen.courseId}
                onValueChange={(v) => setGen((p) => ({ ...p, courseId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="No specific course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific course</SelectItem>
                  {courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.courseName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm text-gray-600 mb-1.5 block">Remarks</Label>
              <Textarea
                rows={2}
                placeholder="Optional remarks..."
                value={gen.remarks}
                onChange={(e) => setGen((p) => ({ ...p, remarks: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="destructive"
              onClick={() => setGenOpen(false)}
              className="bg-red-600 hover:bg-red-700"
            >
              CANCEL
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  GENERATING...
                </>
              ) : (
                <>
                  <ReceiptIcon className="w-4 h-4 mr-1" />
                  GENERATE
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View dialog */}
      <Dialog open={viewOpen} onOpenChange={(o) => !o && setViewOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Fee Receipt</DialogTitle>
            <DialogDescription>
              Receipt details and print options
            </DialogDescription>
          </DialogHeader>

          {viewReceipt && (
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Receipt No.</span>
                  <span className="font-mono text-sm font-bold text-orange-700">
                    {viewReceipt.receiptNo}
                  </span>
                </div>
                <div className="text-lg font-bold text-gray-800">
                  {viewReceipt.student?.studentName || 'Unknown'}
                </div>
                <div className="text-xs text-gray-500">
                  {viewReceipt.student?.accountNo}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 rounded bg-gray-50">
                  <div className="text-xs text-gray-500">Amount</div>
                  <div className="font-bold text-emerald-700">
                    {formatCurrency(Number(viewReceipt.amount))}
                  </div>
                </div>
                <div className="p-2 rounded bg-gray-50">
                  <div className="text-xs text-gray-500">Payment Type</div>
                  <div>{paymentTypeBadge(viewReceipt.paymentType)}</div>
                </div>
                <div className="p-2 rounded bg-gray-50">
                  <div className="text-xs text-gray-500">Date</div>
                  <div className="font-medium text-gray-700">
                    {formatDate(viewReceipt.paymentDate)}
                  </div>
                </div>
                <div className="p-2 rounded bg-gray-50">
                  <div className="text-xs text-gray-500">Course</div>
                  <div className="font-medium text-gray-700 truncate" title={viewReceipt.course?.courseName || ''}>
                    {viewReceipt.course?.courseName || '—'}
                  </div>
                </div>
              </div>

              {viewReceipt.remarks && (
                <div className="p-2 rounded bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  <span className="font-semibold">Remarks:</span> {viewReceipt.remarks}
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="destructive"
              onClick={() => setViewOpen(false)}
              className="bg-red-600 hover:bg-red-700"
            >
              CLOSE
            </Button>
            <Button
              onClick={() => viewReceipt && handlePrint(viewReceipt)}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              <Printer className="w-4 h-4 mr-1" />
              PRINT RECEIPT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete fee receipt?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The receipt will be permanently removed.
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
