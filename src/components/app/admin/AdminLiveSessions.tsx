'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAppStore } from '@/lib/store'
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
  Send,
  Users as UsersIcon,
} from 'lucide-react'
import { toast } from 'sonner'

type ChatMessage = {
  id: string
  username: string
  role: 'host' | 'student'
  content: string
  timestamp: number
  type: 'user' | 'system'
}

type RoomUser = {
  id: string
  username: string
  role: 'host' | 'student'
  joinedAt: number
}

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
}

type FormState = {
  title: string
  description: string
  hostName: string
  scheduledAt: string
}

const EMPTY_FORM: FormState = {
  title: '',
  description: '',
  hostName: '',
  scheduledAt: '',
}

export default function AdminLiveSessions() {
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [loading, setLoading] = useState(true)
  const [activeStatus, setActiveStatus] = useState('ALL')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const [viewerSession, setViewerSession] = useState<LiveSession | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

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
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.hostName.trim() || !form.scheduledAt) {
      toast.error('Title, host name, and scheduled time are required')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        hostName: form.hostName.trim(),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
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
                          onClick={() => setViewerSession(s)}
                          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Join Session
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
                      <span className="text-xs text-gray-400 px-3 py-1">Session ended</span>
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

      {/* Live Session Viewer */}
      {viewerSession && (
        <LiveSessionViewer
          session={viewerSession}
          onClose={() => setViewerSession(null)}
        />
      )}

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

function LiveSessionViewer({
  session,
  onClose,
}: {
  session: LiveSession
  onClose: () => void
}) {
  const user = useAppStore((s) => s.user)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<RoomUser[]>([])
  const socketRef = useRef<Socket | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const socket = io('/?XTransformPort=3003', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 3,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-room', {
        roomId: session.roomId,
        username: user?.name || 'Admin',
        role: 'host',
      })
      toast.success('Connected to live session')
    })

    socket.on('connect_error', () => {
      setConnected(false)
    })

    socket.on('message-history', (data: { messages: ChatMessage[] }) => {
      setMessages(data.messages)
    })

    socket.on('chat-message', (msg: ChatMessage) => {
      setMessages((m) => [...m, msg])
    })

    socket.on('room-users', (data: { roomId: string; users: RoomUser[] }) => {
      setOnlineUsers(data.users)
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [session.roomId, user?.name])

  const sendMessage = () => {
    if (!input.trim() || !socketRef.current) return
    socketRef.current.emit('send-message', {
      roomId: session.roomId,
      content: input.trim(),
    })
    setInput('')
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-lg w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-rose-600 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse flex-shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-sm truncate">{session.title}</h3>
              <p className="text-xs text-white/80 truncate">
                Host: {session.hostName} • {onlineUsers.length} online
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 text-white border-0"
          >
            <X className="w-4 h-4 mr-1" />
            LEAVE SESSION
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Video Area */}
          <div className="flex-1 bg-gray-900 flex items-center justify-center p-4 min-h-[200px]">
            <div className="text-center text-white">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center mb-4 shadow-lg">
                <Video className="w-12 h-12" />
              </div>
              <h4 className="text-lg font-bold mb-1">{session.title}</h4>
              <p className="text-sm text-gray-300 mb-3">Live streaming</p>
              <div className="inline-flex items-center gap-2 bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-xs">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {connected ? 'CONNECTED' : 'CONNECTING...'}
              </div>
              <p className="text-xs text-gray-400 mt-4 max-w-md">
                {session.description ||
                  'The host is broadcasting. Use the chat to ask questions.'}
              </p>
            </div>
          </div>

          {/* Chat Panel */}
          <div className="lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-200 bg-white flex flex-col h-64 lg:h-auto">
            <div className="px-4 py-2.5 border-b border-gray-200 font-semibold text-sm text-gray-700 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Send className="w-4 h-4 text-orange-500" />
                Live Chat
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500 font-normal">
                <UsersIcon className="w-3.5 h-3.5" />
                {onlineUsers.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scroll">
              {messages.length === 0 && (
                <p className="text-center text-xs text-gray-400 py-4">
                  No messages yet. Start the conversation!
                </p>
              )}
              {messages.map((m) => {
                const isSelf = m.username === user?.name
                if (m.type === 'system') {
                  return (
                    <div key={m.id} className="text-center">
                      <span className="inline-block text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {m.content}
                      </span>
                    </div>
                  )
                }
                return (
                  <div key={m.id} className={`text-sm ${isSelf ? 'text-right' : ''}`}>
                    <div
                      className={`inline-block px-3 py-1.5 rounded-lg max-w-[85%] ${
                        isSelf
                          ? 'bg-orange-500 text-white'
                          : m.role === 'host'
                          ? 'bg-violet-100 text-violet-900'
                          : 'bg-gray-100 text-gray-800'
                      }`
                    }>
                      {!isSelf && (
                        <div className={`text-[10px] font-bold mb-0.5 ${m.role === 'host' ? 'text-violet-600' : 'text-orange-600'}`}>
                          {m.username} {m.role === 'host' && '• Host'}
                        </div>
                      )}
                      <div className="text-xs">{m.content}</div>
                    </div>
                  </div>
                )
              })}
              <div ref={chatEndRef} />
            </div>
            <div className="p-2 border-t border-gray-200 flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sendMessage()
                }}
                placeholder="Type a message..."
                className="h-9 text-sm"
                disabled={!connected}
              />
              <Button
                size="icon"
                onClick={sendMessage}
                className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white h-9 w-9 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
