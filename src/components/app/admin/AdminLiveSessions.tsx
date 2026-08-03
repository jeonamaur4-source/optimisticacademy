'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, ApiError } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
  Wifi,
  Plus,
  Pencil,
  Trash2,
  Play,
  Square,
  Loader2,
  X,
  Video,
  Calendar,
  User,
  Link as LinkIcon,
  PhoneOff,
} from 'lucide-react'
import { toast } from 'sonner'

const STATUS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'LIVE', label: 'Live Now' },
  { value: 'ENDED', label: 'Ended' },
]

function StatusBadge({ status }: { status: string }) {
  if (status === 'LIVE') {
    return (
      <Badge className="bg-red-100 text-red-700">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-1" />
        LIVE
      </Badge>
    )
  }
  if (status === 'SCHEDULED') {
    return <Badge className="bg-amber-100 text-amber-700">SCHEDULED</Badge>
  }
  return <Badge className="bg-gray-100 text-gray-600">ENDED</Badge>
}

function formatDateTime(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

type LiveSession = {
  id: string
  title: string
  description?: string | null
  hostName: string
  scheduledAt: string
  status: string
  roomId: string
  meetingLink?: string | null
}

type FormState = {
  title: string
  description: string
  hostName: string
  scheduledAt: string
  meetingLink: string
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  hostName: '',
  scheduledAt: '',
  meetingLink: '',
}

export default function AdminLiveSessions() {
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [loading, setLoading] = useState(true)
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null)
  const [activeTitle, setActiveTitle] = useState<string | null>(null)
  const [activeStatus, setActiveStatus] = useState('ALL')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  if (activeRoomId) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{activeTitle}</h2>
            <p className="text-xs text-gray-500">Hosting Live Session</p>
          </div>
          <Button
            onClick={() => {
              setActiveRoomId(null)
              setActiveTitle(null)
            }}
            variant="destructive"
            className="bg-red-600 hover:bg-red-700 font-semibold"
          >
            <PhoneOff className="w-4 h-4 mr-1.5" />
            End Host View
          </Button>
        </div>
        <div className="relative aspect-video w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-gray-950 min-h-[550px]">
          <iframe
            src={`https://meet.jit.si/OptimisticAcademy_${activeRoomId}#userInfo.displayName="Administrator/Host"`}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write; clipboard-read"
            className="absolute inset-0 w-full h-full border-none"
          />
        </div>
      </div>
    )
  }

  const copyShareLink = (roomId: string) => {
    const url = `${window.location.origin}/?join=${roomId}`
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => toast.success('Link copied to clipboard!'))
        .catch(() => fallbackCopy(url))
    } else {
      fallbackCopy(url)
    }
  }

  const fallbackCopy = (text: string) => {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.focus()
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      toast.success('Link copied to clipboard!')
    } catch {
      toast.error('Could not copy link. Please copy manually: ' + text)
    }
  }

  const loadSessions = useCallback(() => {
    setLoading(true)
    api
      .listLiveSessions(activeStatus === 'ALL' ? {} : { status: activeStatus })
      .then((res: any) => setSessions(res.liveSessions || []))
      .catch(() => toast.error('Failed to load live sessions'))
      .finally(() => setLoading(false))
  }, [activeStatus])

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setDialogOpen(true)
  }

  const openEdit = (s: LiveSession) => {
    setEditingId(s.id)
    const d = new Date(s.scheduledAt)
    // Format as YYYY-MM-DDTHH:MM for datetime-local input
    const pad = (n: number) => String(n).padStart(2, '0')
    const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    setForm({
      title: s.title,
      description: s.description || '',
      hostName: s.hostName,
      scheduledAt: local,
      meetingLink: s.meetingLink || '',
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    const titleVal = (form.title || '').trim()
    const hostVal = (form.hostName || '').trim()
    if (!titleVal || !hostVal || !form.scheduledAt) {
      toast.error('Title, host name, and scheduled time are required')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        title: titleVal,
        description: (form.description || '').trim() || undefined,
        hostName: hostVal,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        meetingLink: (form.meetingLink || '').trim() || undefined,
      }
      if (editingId) {
        await api.updateLiveSession(editingId, payload)
        toast.success('Session updated')
      } else {
        await api.createLiveSession(payload)
        toast.success('Session scheduled')
      }
      setDialogOpen(false)
      loadSessions()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to save session'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const changeStatus = async (s: LiveSession, status: 'LIVE' | 'ENDED') => {
    setUpdatingId(s.id)
    try {
      await api.updateLiveSession(s.id, { status })
      toast.success(
        status === 'LIVE' ? 'Session is now LIVE' : 'Session ended',
      )
      loadSessions()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to update session'
      toast.error(msg)
    } finally {
      setUpdatingId(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.deleteLiveSession(deleteId)
      toast.success('Session deleted')
      setDeleteId(null)
      loadSessions()
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : 'Failed to delete session'
      toast.error(msg)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Live Sessions"
        subtitle="Schedule and manage live class sessions"
        action={
          <Button
            onClick={openAdd}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
          >
            <Plus className="w-4 h-4" />
            SCHEDULE SESSION
          </Button>
        }
      />

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setActiveStatus(t.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeStatus === t.value
                ? 'bg-orange-500 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sessions List */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading sessions...
        </div>
      ) : sessions.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Wifi className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-1">No live sessions</p>
            <p className="text-sm text-gray-400">
              {activeStatus === 'ALL'
                ? 'Schedule a new session to get started'
                : 'Try a different filter'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => (
            <Card key={s.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-bold text-gray-800 text-base">{s.title}</h3>
                      <StatusBadge status={s.status} />
                    </div>
                    {s.description && (
                      <p className="text-sm text-gray-600 mb-3">{s.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-orange-500" />
                        {s.hostName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        {formatDateTime(s.scheduledAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-violet-500" />
                        Room: {s.roomId}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    {s.status === 'SCHEDULED' && (
                      <Button
                        size="sm"
                        onClick={() => changeStatus(s, 'LIVE')}
                        disabled={updatingId === s.id}
                        className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white"
                      >
                        {updatingId === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        START LIVE
                      </Button>
                    )}
                    {s.status === 'LIVE' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => {
                            setActiveRoomId(s.roomId)
                            setActiveTitle(s.title)
                          }}
                          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Session
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyShareLink(s.roomId)}
                          className="border-violet-200 text-violet-700 hover:bg-violet-50"
                          title="Copy shareable join link"
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          Copy Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => changeStatus(s, 'ENDED')}
                          disabled={updatingId === s.id}
                          className="border-gray-300 text-gray-700 hover:bg-gray-100"
                        >
                          {updatingId === s.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Square className="w-3.5 h-3.5" />
                          )}
                          END SESSION
                        </Button>
                      </>
                    )}
                    {s.status === 'ENDED' && (
                      <Button
                        size="sm"
                        onClick={() => changeStatus(s, 'LIVE')}
                        disabled={updatingId === s.id}
                        className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white"
                      >
                        {updatingId === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        GO LIVE
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(s)}
                      className="text-orange-700 hover:bg-orange-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(s.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Schedule / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Live Session' : 'Schedule New Session'}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? 'Update session details'
                : 'Fill in the session information'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="ls-title">Title *</Label>
              <Input
                id="ls-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Live Doubt Session - Computer Basics"
              />
            </div>
            <div>
              <Label htmlFor="ls-desc">Description</Label>
              <Textarea
                id="ls-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Session agenda / topics to be covered"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="ls-host">Host Name *</Label>
              <Input
                id="ls-host"
                value={form.hostName}
                onChange={(e) => setForm({ ...form, hostName: e.target.value })}
                placeholder="e.g. Sir Gurjant Singh"
              />
            </div>
            <div>
              <Label htmlFor="ls-sched">Scheduled At *</Label>
              <Input
                id="ls-sched"
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </div>
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800">
              <strong>✓ Free Integrated Live Room Attached Automatically</strong>
              <p className="mt-1 text-emerald-700">
                A secure, private on-page live room is automatically configured for this session.
                Neither you nor the students will have to open Google Meet, Zoom, or any other external app.
                Everything runs directly inside your academy website.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              <X className="w-4 h-4" />
              CLOSE
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              SUBMIT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this live session?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The session will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
