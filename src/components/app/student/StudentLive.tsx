'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAppStore } from '@/lib/store'
import { api } from '@/lib/api'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'
import {
  Wifi,
  Video,
  Calendar,
  User,
  Clock,
  Loader2,
  X,
  Send,
  Radio,
  Users as UsersIcon,
} from 'lucide-react'
import { toast } from 'sonner'

type LiveSession = {
  id: string
  title: string
  description?: string | null
  hostName: string
  scheduledAt: string
  status: string
  roomId: string
}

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

function StatusBadge({ status }: { status: string }) {
  if (status === 'LIVE') {
    return (
      <Badge className="bg-red-100 text-red-700">
        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-1" />
        LIVE NOW
      </Badge>
    )
  }
  if (status === 'SCHEDULED') {
    return <Badge className="bg-amber-100 text-amber-700">UPCOMING</Badge>
  }
  return <Badge className="bg-gray-100 text-gray-600">ENDED</Badge>
}

function formatDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('en-IN', {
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

function Countdown({ scheduledAt }: { scheduledAt: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const target = new Date(scheduledAt).getTime()
  const diff = target - now
  if (diff <= 0) return <span className="text-xs text-amber-600">Starting soon</span>
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  parts.push(`${String(hours).padStart(2, '0')}h`)
  parts.push(`${String(mins).padStart(2, '0')}m`)
  parts.push(`${String(secs).padStart(2, '0')}s`)
  return (
    <span className="text-xs font-mono font-semibold text-amber-600 flex items-center gap-1">
      <Clock className="w-3 h-3" />
      Starts in {parts.join(' ')}
    </span>
  )
}

export default function StudentLive() {
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [loading, setLoading] = useState(true)
  const [viewerSession, setViewerSession] = useState<LiveSession | null>(null)

  const loadSessions = useCallback(() => {
    setLoading(true)
    api
      .listLiveSessions()
      .then((res: any) => setSessions(res.liveSessions || res || []))
      .catch(() => toast.error('Failed to load live sessions'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    // run async load without calling setState synchronously in effect body
    let cancelled = false
    api
      .listLiveSessions()
      .then((res: any) => {
        if (cancelled) return
        setSessions(res.liveSessions || res || [])
      })
      .catch(() => {
        if (cancelled) return
        toast.error('Failed to load live sessions')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const upcoming = sessions.filter((s) => s.status === 'SCHEDULED')
  const live = sessions.filter((s) => s.status === 'LIVE')
  const ended = sessions.filter((s) => s.status === 'ENDED')

  return (
    <div>
      <PageHeader
        title="Live Sessions"
        subtitle="Join live classes and view past sessions"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Loading sessions...
        </div>
      ) : (
        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="bg-gray-100 p-1 h-auto flex-wrap">
            <TabsTrigger value="upcoming" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
              Upcoming ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="live" className="data-[state=active]:bg-red-500 data-[state=active]:text-white">
              <span className="flex items-center gap-1.5">
                Live Now
                {live.length > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                )}
                ({live.length})
              </span>
            </TabsTrigger>
            <TabsTrigger value="ended" className="data-[state=active]:bg-gray-500 data-[state=active]:text-white">
              Ended ({ended.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-4">
            {upcoming.length === 0 ? (
              <EmptyState label="No upcoming sessions" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map((s) => (
                  <SessionCard key={s.id} session={s} showCountdown onJoin={null} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="live" className="mt-4">
            {live.length === 0 ? (
              <EmptyState label="No live sessions right now" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {live.map((s) => (
                  <SessionCard key={s.id} session={s} onJoin={() => setViewerSession(s)} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ended" className="mt-4">
            {ended.length === 0 ? (
              <EmptyState label="No ended sessions" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ended.map((s) => (
                  <SessionCard key={s.id} session={s} onJoin={null} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {viewerSession && (
        <LiveSessionViewer
          session={viewerSession}
          onClose={() => setViewerSession(null)}
        />
      )}
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-12 text-center">
        <Wifi className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">{label}</p>
      </CardContent>
    </Card>
  )
}

function SessionCard({
  session,
  showCountdown,
  onJoin,
}: {
  session: LiveSession
  showCountdown?: boolean
  onJoin: (() => void) | null
}) {
  return (
    <Card className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center">
            <Video className="w-5 h-5 text-white" />
          </div>
          <StatusBadge status={session.status} />
        </div>
        <h3 className="font-bold text-gray-800 text-sm mb-1 line-clamp-2">
          {session.title}
        </h3>
        {session.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-3">
            {session.description}
          </p>
        )}
        <div className="space-y-1 text-xs text-gray-500 mb-3">
          <p className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-orange-500" />
            {session.hostName}
          </p>
          <p className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
            {formatDateTime(session.scheduledAt)}
          </p>
          {showCountdown && (
            <div className="pt-1">
              <Countdown scheduledAt={session.scheduledAt} />
            </div>
          )}
        </div>
        {onJoin ? (
          <Button
            onClick={onJoin}
            className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
          >
            <Radio className="w-4 h-4" />
            JOIN SESSION
          </Button>
        ) : session.status === 'ENDED' ? (
          <div className="w-full text-center text-xs text-gray-400 py-2 border border-gray-200 rounded-md">
            Session has ended
          </div>
        ) : (
          <div className="w-full text-center text-xs text-amber-600 py-2 border border-amber-200 rounded-md bg-amber-50">
            Not started yet
          </div>
        )}
      </CardContent>
    </Card>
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
    // Connect to live session service via gateway with XTransformPort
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
        username: user?.name || 'Student',
        role: 'student',
      })
      toast.success('Connected to live session')
    })

    socket.on('connect_error', () => {
      setConnected(false)
      toast.error('Could not connect to live session server')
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
        <div className="bg-gradient-to-r from-red-500 to-rose-600 text-white px-4 py-3 flex items-center justify-between gap-3">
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
            LEAVE
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Video Area */}
          <div className="flex-1 bg-gray-900 flex items-center justify-center p-4 min-h-[240px]">
            <div className="text-center text-white">
              <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center mb-4 shadow-lg">
                <Video className="w-12 h-12" />
              </div>
              <h4 className="text-lg font-bold mb-1">{session.title}</h4>
              <p className="text-sm text-gray-300 mb-3">{session.hostName} is live</p>
              <div className="inline-flex items-center gap-2 bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-xs">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {connected ? 'CONNECTED' : 'CONNECTING...'}
              </div>
              {session.description && (
                <p className="text-xs text-gray-400 mt-4 max-w-md">
                  {session.description}
                </p>
              )}
              <p className="text-[10px] text-gray-500 mt-3">
                Room ID: {session.roomId}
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
                      }`}
                    >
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
                disabled={!connected || !input.trim()}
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
