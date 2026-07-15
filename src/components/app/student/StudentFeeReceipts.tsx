'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
  Receipt as ReceiptIcon,
  Printer,
  Eye,
  Loader2,
  Calendar,
  IndianRupee,
  BookOpen,
  CreditCard,
  Hash,
} from 'lucide-react'
import { toast } from 'sonner'
import { printHTML } from '@/lib/printUtils'
import { generateFeeReceiptHTML } from '@/lib/feeReceiptUtils'

type PaymentType = 'ONE_TIME' | 'INSTALLMENT' | 'MONTHLY'

type FeeReceipt = {
  id: string
  receiptNo: string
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

const formatCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)

export default function StudentFeeReceipts() {
  const { user } = useAppStore()
  const [receipts, setReceipts] = useState<FeeReceipt[]>([])
  const [loading, setLoading] = useState(() => !!user?.studentId)
  const [viewReceipt, setViewReceipt] = useState<FeeReceipt | null>(null)
  const [viewOpen, setViewOpen] = useState(false)

  useEffect(() => {
    if (!user?.studentId) return
    let cancelled = false
    api
      .listFeeReceipts({ studentId: user.studentId })
      .then((res: any) => {
        if (cancelled) return
        setReceipts(res.receipts || [])
      })
      .catch((e: any) => {
        if (cancelled) return
        toast.error(e.message || 'Failed to load fee receipts')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [user?.studentId])

  const handlePrint = (r: FeeReceipt) => {
    const html = generateFeeReceiptHTML({
      receiptNo: r.receiptNo,
      studentName: r.student?.studentName || user?.name || '',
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

  const totalPaid = receipts.reduce((sum, r) => sum + Number(r.amount || 0), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading fee receipts...
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Fee Receipts"
        subtitle="View and print your fee payment receipts"
      />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 mb-5">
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
                <p className="text-xs text-gray-500">Total Paid</p>
                <p className="text-lg font-bold text-emerald-700">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {receipts.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <ReceiptIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-1">No fee receipts yet</p>
            <p className="text-sm text-gray-400">
              Your fee payment receipts will appear here once generated by the academy.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {receipts.map((r) => (
            <Card
              key={r.id}
              className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
              <CardContent className="p-5 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center">
                    <ReceiptIcon className="w-6 h-6 text-white" />
                  </div>
                  {paymentTypeBadge(r.paymentType)}
                </div>

                <div className="mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
                    <Hash className="w-3 h-3" />
                    Receipt No.
                  </div>
                  <p className="font-mono text-sm font-bold text-orange-700 truncate" title={r.receiptNo}>
                    {r.receiptNo}
                  </p>
                </div>

                <div className="mb-3">
                  <div className="text-xs text-gray-500 mb-1">Amount</div>
                  <p className="text-2xl font-bold text-emerald-700">
                    {formatCurrency(Number(r.amount))}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-gray-600 mb-4 flex-1">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span className="text-gray-500">Date:</span>
                    <span className="font-medium">{formatDate(r.paymentDate)}</span>
                  </p>
                  {r.course?.courseName && (
                    <p className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                      <span className="text-gray-500">Course:</span>
                      <span className="font-medium truncate" title={r.course.courseName}>
                        {r.course.courseName}
                      </span>
                    </p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                    <span className="text-gray-500">Type:</span>
                    <span className="font-medium">{PAYMENT_TYPE_LABELS[r.paymentType] || r.paymentType}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => openView(r)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-orange-300 text-orange-700 hover:bg-orange-50"
                  >
                    <Eye className="w-4 h-4" />
                    VIEW
                  </Button>
                  <Button
                    onClick={() => handlePrint(r)}
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 text-white"
                  >
                    <Printer className="w-4 h-4" />
                    PRINT
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View dialog */}
      <Dialog open={viewOpen} onOpenChange={(o) => !o && setViewOpen(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Fee Receipt</DialogTitle>
            <DialogDescription>
              Receipt details and print option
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
                  {viewReceipt.student?.studentName || user?.name || '—'}
                </div>
                {viewReceipt.student?.accountNo && (
                  <div className="text-xs text-gray-500">{viewReceipt.student.accountNo}</div>
                )}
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
    </div>
  )
}
