'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Radio,
  PhoneOff,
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
  meetingLink?: string | null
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
  const { user } = useAppStore()
  const username = user?.name || 'Student'
  const [sessions, setSessions] = useState<LiveSession[]>([])
  const [loading, setLoading] = useState(true)
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null)
  const [activeTitle, setActiveTitle] = useState<string | null>(null)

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

  if (activeRoomId) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-gray-800">{activeTitle}</h2>
            <p className="text-xs text-gray-500">Live Class in Progress</p>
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
            Exit Class
          </Button>
        </div>
        <div className="relative aspect-video w-full rounded-xl overflow-hidden shadow-lg border border-gray-200 bg-gray-950 min-h-[550px]">
          <iframe
            src={`https://meet.jit.si/OptimisticAcademy_${activeRoomId}#userInfo.displayName="${encodeURIComponent(username)}"`}
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write; clipboard-read"
            className="absolute inset-0 w-full h-full border-none"
          />
        </div>
      </div>
    )
  }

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
                  <SessionCard
                    key={s.id}
                    session={s}
                    onJoin={() => {
                      setActiveRoomId(s.roomId)
                      setActiveTitle(s.title)
                    }}
                  />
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

      {/* Player removed: meeting links open in new tab */}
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
