'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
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
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  FileText,
  Plane,
  BarChart3,
  UserPlus,
  PartyPopper,
} from 'lucide-react'

type ImportantDate = {
  id: string
  title: string
  date: string
  description: string | null
  type: string
}

type DateType = 'EXAM' | 'HOLIDAY' | 'RESULT' | 'ADMISSION' | 'EVENT'
type FilterTab = 'ALL' | DateType

const TYPE_CONFIG: Record<
  DateType,
  { label: string; badge: string; box: string; icon: any }
> = {
  EXAM: {
    label: 'EXAM',
    badge: 'bg-red-100 text-red-700 hover:bg-red-100',
    box: 'from-red-400 to-red-600',
    icon: FileText,
  },
  HOLIDAY: {
    label: 'HOLIDAY',
    badge: 'bg-sky-100 text-sky-700 hover:bg-sky-100',
    box: 'from-sky-400 to-sky-600',
    icon: Plane,
  },
  RESULT: {
    label: 'RESULT',
    badge: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100',
    box: 'from-emerald-400 to-emerald-600',
    icon: BarChart3,
  },
  ADMISSION: {
    label: 'ADMISSION',
    badge: 'bg-amber-100 text-amber-700 hover:bg-amber-100',
    box: 'from-amber-400 to-amber-600',
    icon: UserPlus,
  },
  EVENT: {
    label: 'EVENT',
    badge: 'bg-violet-100 text-violet-700 hover:bg-violet-100',
    box: 'from-violet-400 to-violet-600',
    icon: PartyPopper,
  },
}

const TABS: { key: FilterTab; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'EXAM', label: 'Exams' },
  { key: 'HOLIDAY', label: 'Holidays' },
  { key: 'RESULT', label: 'Results' },
  { key: 'ADMISSION', label: 'Admissions' },
  { key: 'EVENT', label: 'Events' },
]

const todayStr = () => new Date().toISOString().slice(0, 10)

export default function AdminDates() {
  const [dates, setDates] = useState<ImportantDate[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL')

  // Dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editing, setEditing] = useState<ImportantDate | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Form
  const [form, setForm] = useState({
    title: '',
    date: todayStr(),
    type: 'EVENT' as DateType,
    description: '',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await api.listDates()
      setDates(res.dates || [])
    } catch (e: any) {
      toast.error(e.message || 'Failed to load dates')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filter + sort (upcoming first: future dates ascending, past dates after)
  const filtered = useMemo(() => {
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const list = dates.filter((d) => activeTab === 'ALL' || d.type === activeTab)
    return list.sort((a, b) => {
      const da = new Date(a.date).getTime()
      const db = new Date(b.date).getTime()
      const aFuture = da >= now.getTime()
      const bFuture = db >= now.getTime()
      if (aFuture && !bFuture) return -1
      if (!aFuture && bFuture) return 1
      if (aFuture && bFuture) return da - db // upcoming ascending
      return db - da // past descending (most recent first)
    })
  }, [dates, activeTab])

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: dates.length }
    for (const t of Object.keys(TYPE_CONFIG)) {
      c[t] = dates.filter((d) => d.type === t).length
    }
    return c
  }, [dates])

  const openCreate = () => {
    setEditing(null)
    setForm({
      title: '',
      date: todayStr(),
      type: activeTab !== 'ALL' ? activeTab : 'EVENT',
      description: '',
    })
    setFormOpen(true)
  }

  const openEdit = (d: ImportantDate) => {
    setEditing(d)
    setForm({
      title: d.title,
      date: d.date,
      type: (d.type as DateType) || 'EVENT',
      description: d.description || '',
    })
    setFormOpen(true)
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast.error('Please enter a title')
      return
    }
    if (!form.date) {
      toast.error('Please select a date')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        date: form.date,
        type: form.type,
        description: form.description.trim(),
      }
      if (editing) {
        await api.updateDate(editing.id, payload)
        toast.success('Date updated successfully')
      } else {
        await api.createDate(payload)
        toast.success('Date added successfully')
      }
      setFormOpen(false)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to save date')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await api.deleteDate(deleteId)
      toast.success('Date deleted successfully')
      setDeleteId(null)
      loadData()
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete date')
    }
  }

  const renderCalendarBox = (d: ImportantDate) => {
    const cfg = TYPE_CONFIG[(d.type as DateType)] || TYPE_CONFIG.EVENT
    const date = new Date(d.date)
    const day = isNaN(date.getTime()) ? '?' : date.getDate()
    const month = isNaN(date.getTime())
      ? '?'
      : date.toLocaleString('en', { month: 'short' }).toUpperCase()
    const year = isNaN(date.getTime()) ? '' : date.getFullYear()
    return (
      <div
        className={`bg-gradient-to-br ${cfg.box} text-white rounded-lg w-16 h-16 sm:w-20 sm:h-20 flex flex-col items-center justify-center flex-shrink-0 shadow-md`}
      >
        <span className="text-[10px] font-medium opacity-90 leading-none">{month}</span>
        <span className="text-2xl sm:text-3xl font-bold leading-none mt-0.5">{day}</span>
        <span className="text-[9px] opacity-90 leading-none mt-0.5">{year}</span>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Important Dates"
        subtitle="Manage academy events, exams, holidays, results, and admissions"
        action={
          <Button
            onClick={openCreate}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" />
            ADD DATE
          </Button>
        }
      />

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.key
          const Icon = tab.key === 'ALL' ? Calendar : TYPE_CONFIG[tab.key as DateType].icon
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                active
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-md'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              <span
                className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-white/25' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {counts[tab.key] || 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16 text-center text-gray-400">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="font-medium">No dates found</p>
            <p className="text-sm mt-1">
              {activeTab === 'ALL'
                ? 'Add your first important date to get started'
                : `No ${activeTab.toLowerCase()} dates yet`}
            </p>
            <Button
              onClick={openCreate}
              className="mt-4 bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="w-4 h-4 mr-1" />
              ADD DATE
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d) => {
            const cfg = TYPE_CONFIG[(d.type as DateType)] || TYPE_CONFIG.EVENT
            const Icon = cfg.icon
            const date = new Date(d.date)
            const now = new Date()
            now.setHours(0, 0, 0, 0)
            const isPast = !isNaN(date.getTime()) && date.getTime() < now.getTime()
            return (
              <Card
                key={d.id}
                className={`border-0 shadow-sm hover:shadow-md transition-all overflow-hidden group ${
                  isPast ? 'opacity-75' : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {renderCalendarBox(d)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-800 leading-snug break-words">
                          {d.title}
                        </h3>
                        <Badge variant="secondary" className={cfg.badge + ' flex-shrink-0'}>
                          <Icon className="w-3 h-3 mr-0.5" />
                          {cfg.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {isNaN(date.getTime())
                          ? d.date
                          : date.toLocaleDateString('en-IN', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                      </p>
                      {d.description && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                          {d.description}
                        </p>
                      )}
                      {isPast && (
                        <p className="text-[10px] text-gray-400 mt-1 italic">Past date</p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-gray-100">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(d)}
                      className="h-8 px-2 text-amber-600 hover:bg-amber-50"
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(d.id)}
                      className="h-8 px-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-left">
              {editing ? 'EDIT DATE' : 'ADD IMPORTANT DATE'}
            </DialogTitle>
            <DialogDescription className="text-left sr-only">
              {editing ? 'Edit this important date' : 'Add a new important date to the calendar'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Title <span className="text-red-500">*</span></Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Final Examination 2025"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Date <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-gray-700">Type <span className="text-red-500">*</span></Label>
                <Select
                  value={form.type}
                  onValueChange={(v) => setForm({ ...form, type: v as DateType })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(TYPE_CONFIG).map((t) => {
                      const Icon = TYPE_CONFIG[t as DateType].icon
                      return (
                        <SelectItem key={t} value={t}>
                          <span className="flex items-center gap-2">
                            <Icon className="w-3.5 h-3.5" />
                            {TYPE_CONFIG[t as DateType].label}
                          </span>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-gray-700">Description</Label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Additional details about this date..."
              />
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
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
            >
              {submitting ? 'SAVING...' : 'SUBMIT'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete This Date?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove the date from the calendar.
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
