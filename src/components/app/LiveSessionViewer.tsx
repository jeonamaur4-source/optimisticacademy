'use client'

import { useEffect, useState, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Users as UsersIcon,
  Loader2,
  AlertCircle,
  Crown,
  Radio,
  Hand,
} from 'lucide-react'
import { toast } from 'sonner'

type LiveSession = {
  id: string
  title: string
  description?: string | null
  hostName: string
  roomId: string
  status: string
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

type Props = {
  session: LiveSession
  username: string
  role: 'host' | 'student'
  onClose: () => void
}

type RemotePeer = {
  socketId: string
  username: string
  role: 'host' | 'student'
  stream: MediaStream | null
  audioEnabled: boolean
  videoEnabled: boolean
  connected: boolean
}

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
  ],
}

const log = (...args: any[]) => console.log('[WebRTC]', ...args)
const warn = (...args: any[]) => console.warn('[WebRTC]', ...args)
const err = (...args: any[]) => console.error('[WebRTC]', ...args)

export default function LiveSessionViewer({
  session,
  username,
  role,
  onClose,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<RoomUser[]>([])
  const [remotePeers, setRemotePeers] = useState<Record<string, RemotePeer>>({})
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [mediaLoading, setMediaLoading] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [handRaised, setHandRaised] = useState(false)
  const [mobileTab, setMobileTab] = useState<'video' | 'chat' | 'users'>(
    'video',
  )

  // Refs (avoid re-renders for WebRTC internals)
  const socketRef = useRef<Socket | null>(null)
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const chatEndRef = useRef<HTMLDivElement>(null)
  const peersMetaRef = useRef<Map<string, RemotePeer>>(new Map())
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())
  // Buffered ICE candidates that arrive before remote description is set
  const pendingCandidatesRef = useRef<
    Map<string, RTCIceCandidateInit[]>
  >(new Map())
  const isMountedRef = useRef(true)
  // Tracks whether we've already announced our presence so we don't
  // double-process existing-users / user-joined-signaling after a reconnect
  const joinedRef = useRef(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // ---- Helper: update remote peer state (meta + UI) ----
  const updateRemotePeer = (socketId: string, partial: Partial<RemotePeer>) => {
    const prev = peersMetaRef.current.get(socketId)
    const next: RemotePeer = {
      socketId,
      username: prev?.username ?? 'Participant',
      role: prev?.role ?? 'student',
      stream: prev?.stream ?? null,
      audioEnabled: prev?.audioEnabled ?? true,
      videoEnabled: prev?.videoEnabled ?? true,
      connected: prev?.connected ?? false,
      ...partial,
    }
    peersMetaRef.current.set(socketId, next)
    if (isMountedRef.current) {
      setRemotePeers((prevMap) => ({ ...prevMap, [socketId]: next }))
    }
    return next
  }

  // ---- Helper: attach a remote stream to the peer's video element ----
  const attachRemoteStream = (socketId: string, stream: MediaStream) => {
    updateRemotePeer(socketId, { stream })
    const el = remoteVideoRefs.current.get(socketId)
    if (el && el.srcObject !== stream) {
      log(`Attaching remote stream to ${socketId}`, stream.getTracks())
      try {
        el.srcObject = stream
      } catch (e) {
        warn('Failed to set srcObject', e)
      }
    }
  }

  // ---- Helper: flush buffered ICE candidates for a peer ----
  const flushPendingCandidates = async (socketId: string) => {
    const pc = peerConnectionsRef.current.get(socketId)
    if (!pc) return
    const buffered = pendingCandidatesRef.current.get(socketId)
    if (!buffered || buffered.length === 0) return
    pendingCandidatesRef.current.delete(socketId)
    log(`Flushing ${buffered.length} buffered ICE candidates for ${socketId}`)
    for (const candidate of buffered) {
      try {
        await pc.addIceCandidate(candidate)
      } catch (e) {
        warn('addIceCandidate (flush) error', e)
      }
    }
  }

  // ---- Helper: create a peer connection for a target socket ----
  const createPeerConnection = (targetSocketId: string): RTCPeerConnection => {
    log(`Creating RTCPeerConnection for ${targetSocketId}`)
    const pc = new RTCPeerConnection(ICE_SERVERS)

    // Add local tracks BEFORE creating any offer/answer
    const localStream = localStreamRef.current
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        log(`Adding local ${track.kind} track to PC for ${targetSocketId}`)
        pc.addTrack(track, localStream)
      })
    } else {
      warn('No local stream when creating PC — remote will not see/hear us')
    }

    // Remote track arrives
    pc.ontrack = (event) => {
      const stream = event.streams[0]
      if (stream) {
        log(`ontrack fired for ${targetSocketId} (${event.track.kind})`)
        attachRemoteStream(targetSocketId, stream)
      }
    }

    // Local ICE candidate -> relay via server
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('ice-candidate', {
          roomId: session.roomId,
          targetSocketId,
          candidate: event.candidate,
        })
      }
    }

    pc.oniceconnectionstatechange = () => {
      log(`ICE state for ${targetSocketId}: ${pc.iceConnectionState}`)
      if (
        pc.iceConnectionState === 'failed' ||
        pc.iceConnectionState === 'disconnected'
      ) {
        warn(`ICE ${pc.iceConnectionState} for ${targetSocketId} — restarting`)
        try {
          pc.restartIce()
        } catch {
          // no-op
        }
      }
    }

    pc.onconnectionstatechange = () => {
      log(`Conn state for ${targetSocketId}: ${pc.connectionState}`)
      if (pc.connectionState === 'connected') {
        updateRemotePeer(targetSocketId, { connected: true })
      } else if (
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed'
      ) {
        updateRemotePeer(targetSocketId, { connected: false })
      }
    }

    peerConnectionsRef.current.set(targetSocketId, pc)
    return pc
  }

  // ---- Helper: new user initiates offer to an existing user ----
  const makeOffer = async (targetSocketId: string) => {
    const socket = socketRef.current
    if (!socket) return
    let pc = peerConnectionsRef.current.get(targetSocketId)
    if (!pc) {
      pc = createPeerConnection(targetSocketId)
    }
    try {
      log(`Creating offer for ${targetSocketId}`)
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      })
      await pc.setLocalDescription(offer)
      socket.emit('offer', {
        roomId: session.roomId,
        targetSocketId,
        sdp: offer,
      })
      log(`Offer sent to ${targetSocketId}`)
    } catch (e) {
      err('makeOffer error', e)
    }
  }

  // ---- Main setup effect: get media -> connect socket -> wire signaling ----
  useEffect(() => {
    let cancelled = false
    let socket: Socket | null = null

    const setup = async () => {
      setMediaLoading(true)
      setMediaError(null)

      // 1. Get local media (camera + mic). Continue even on failure so chat works.
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices &&
        navigator.mediaDevices.getUserMedia
      ) {
        try {
          log('Requesting camera + microphone')
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 } },
            audio: { echoCancellation: true, noiseSuppression: true },
          })
          if (cancelled) {
            stream.getTracks().forEach((t) => t.stop())
            return
          }
          localStreamRef.current = stream
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream
          }
          setMicOn(true)
          setCamOn(true)
          log('Local media acquired', stream.getTracks())
        } catch (e: any) {
          warn('getUserMedia error', e)
          let msg = 'Could not access camera/microphone.'
          if (
            e?.name === 'NotAllowedError' ||
            e?.name === 'PermissionDeniedError'
          ) {
            msg =
              'Camera/microphone permission denied. Please allow access in your browser settings. You can still use the chat.'
          } else if (e?.name === 'NotFoundError') {
            msg =
              'No camera or microphone found on this device. You can still use the chat.'
          } else if (e?.name === 'NotReadableError') {
            msg =
              'Camera/microphone is being used by another app. You can still use the chat.'
          }
          setMediaError(msg)
        }
      } else {
        setMediaError(
          'Camera/microphone not supported in this browser. You can still use chat.',
        )
      }
      if (cancelled) return
      setMediaLoading(false)

      // 2. Connect socket
      socket = io('/?XTransformPort=3003', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
      })
      socketRef.current = socket

      socket.on('connect', () => {
        log('Socket connected', socket?.id)
        setConnected(true)
        socket!.emit('join-room', {
          roomId: session.roomId,
          username,
          role,
        })
        toast.success('Connected to live session')
      })

      socket.on('connect_error', (e) => {
        warn('Socket connect_error', e)
        setConnected(false)
      })

      socket.on('disconnect', () => {
        warn('Socket disconnected')
        setConnected(false)
      })

      // ---- Chat events ----
      socket.on('message-history', (data: { messages: ChatMessage[] }) => {
        setMessages(data.messages)
      })
      socket.on('chat-message', (msg: ChatMessage) => {
        setMessages((m) => [...m, msg])
      })

      // ---- Room state ----
      socket.on(
        'room-users',
        (data: { roomId: string; users: RoomUser[] }) => {
          setOnlineUsers(data.users)
        },
      )

      // ---- WebRTC: existing users list (we are the NEW user) ----
      // Per mesh flow: the new user initiates offers to ALL existing users.
      socket.on(
        'existing-users',
        (data: {
          roomId: string
          socketIds: string[]
          usernames?: Record<string, { username: string; role: 'host' | 'student' }>
        }) => {
          log('existing-users received', data.socketIds)
          for (const sid of data.socketIds) {
            updateRemotePeer(sid, { connected: false })
            // New user initiates the offer
            makeOffer(sid)
          }
        },
      )

      // ---- WebRTC: a new user joined (we are an EXISTING user) ----
      // We do NOT create an offer — we WAIT for the new user's offer.
      socket.on(
        'user-joined-signaling',
        (data: {
          roomId: string
          socketId: string
          username: string
          role: 'host' | 'student'
        }) => {
          log('user-joined-signaling', data.socketId, data.username)
          updateRemotePeer(data.socketId, {
            username: data.username,
            role: data.role,
            connected: false,
          })
          // Pre-create the peer connection + add local tracks so when the
          // offer arrives, we can answer immediately. Do NOT make an offer.
          if (!peerConnectionsRef.current.get(data.socketId)) {
            createPeerConnection(data.socketId)
          }
        },
      )

      // ---- WebRTC: a peer left ----
      socket.on(
        'user-left-signaling',
        (data: { roomId: string; socketId: string }) => {
          log('user-left-signaling', data.socketId)
          const pc = peerConnectionsRef.current.get(data.socketId)
          if (pc) {
            try {
              pc.close()
            } catch {
              // no-op
            }
            peerConnectionsRef.current.delete(data.socketId)
          }
          pendingCandidatesRef.current.delete(data.socketId)
          peersMetaRef.current.delete(data.socketId)
          remoteVideoRefs.current.delete(data.socketId)
          setRemotePeers((prev) => {
            const next = { ...prev }
            delete next[data.socketId]
            return next
          })
        },
      )

      // ---- WebRTC: receive an OFFER (we are an existing user) ----
      socket.on(
        'offer',
        async (data: { roomId: string; from: string; sdp: RTCSessionDescriptionInit }) => {
          const fromId = data.from
          log(`Offer received from ${fromId}`)
          let pc = peerConnectionsRef.current.get(fromId)
          if (!pc) {
            pc = createPeerConnection(fromId)
          }
          try {
            // Be polite: if we have a local offer pending, roll back.
            if (pc.signalingState !== 'stable') {
              log(`Rolling back local offer for ${fromId}`)
              await pc.setLocalDescription({ type: 'rollback' })
            }
            await pc.setRemoteDescription(data.sdp)
            log(`Remote description set (offer) for ${fromId}`)

            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            socket!.emit('answer', {
              roomId: session.roomId,
              targetSocketId: fromId,
              sdp: answer,
            })
            log(`Answer sent to ${fromId}`)

            // Flush any buffered ICE candidates
            await flushPendingCandidates(fromId)
          } catch (e) {
            err('offer handler error', e)
          }
        },
      )

      // ---- WebRTC: receive an ANSWER (we are the new user who sent offer) ----
      socket.on(
        'answer',
        async (data: { roomId: string; from: string; sdp: RTCSessionDescriptionInit }) => {
          const fromId = data.from
          log(`Answer received from ${fromId}`)
          const pc = peerConnectionsRef.current.get(fromId)
          if (!pc) {
            warn(`No PC for answer from ${fromId}`)
            return
          }
          try {
            await pc.setRemoteDescription(data.sdp)
            log(`Remote description set (answer) for ${fromId}`)
            await flushPendingCandidates(fromId)
          } catch (e) {
            err('answer handler error', e)
          }
        },
      )

      // ---- WebRTC: receive an ICE candidate ----
      socket.on(
        'ice-candidate',
        async (data: {
          roomId: string
          from: string
          candidate: RTCIceCandidateInit
        }) => {
          const fromId = data.from
          const pc = peerConnectionsRef.current.get(fromId)
          if (!pc) {
            warn(`No PC for ICE candidate from ${fromId}`)
            return
          }
          // If remote description isn't set yet, buffer the candidate
          if (!pc.remoteDescription || !pc.currentRemoteDescription) {
            log(`Buffering ICE candidate from ${fromId}`)
            const buf = pendingCandidatesRef.current.get(fromId) || []
            buf.push(data.candidate)
            pendingCandidatesRef.current.set(fromId, buf)
            return
          }
          try {
            await pc.addIceCandidate(data.candidate)
          } catch (e) {
            warn('addIceCandidate error', e)
          }
        },
      )

      // ---- Typing / raise hand ----
      socket.on(
        'user-typing',
        (data: { username: string; isTyping: boolean }) => {
          void data
        },
      )
      socket.on('hand-raised', (data: { userId: string; username: string }) => {
        toast(`${data.username} raised their hand 🖐️`)
      })
    }

    setup()

    return () => {
      cancelled = true
      log('Cleaning up LiveSessionViewer')
      // Close all peer connections
      peerConnectionsRef.current.forEach((pc) => {
        try {
          pc.close()
        } catch {
          // no-op
        }
      })
      peerConnectionsRef.current.clear()
      pendingCandidatesRef.current.clear()
      peersMetaRef.current.clear()
      remoteVideoRefs.current.clear()
      // Stop local tracks
      const stream = localStreamRef.current
      if (stream) {
        stream.getTracks().forEach((t) => t.stop())
      }
      localStreamRef.current = null
      // Disconnect socket
      if (socket) {
        socket.disconnect()
      }
      socketRef.current = null
      joinedRef.current = false
    }
  }, [session.roomId, username, role])

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Send chat message
  const sendMessage = () => {
    if (!input.trim() || !socketRef.current) return
    socketRef.current.emit('send-message', {
      roomId: session.roomId,
      content: input.trim(),
    })
    setInput('')
  }

  // Toggle microphone
  const toggleMic = () => {
    const stream = localStreamRef.current
    if (!stream) {
      toast.error('Microphone is not available')
      return
    }
    const audioTracks = stream.getAudioTracks()
    if (audioTracks.length === 0) {
      toast.error('No microphone track available')
      return
    }
    const next = !micOn
    audioTracks.forEach((track) => {
      track.enabled = next
    })
    setMicOn(next)
  }

  // Toggle camera
  const toggleCam = () => {
    const stream = localStreamRef.current
    if (!stream) {
      toast.error('Camera is not available')
      return
    }
    const videoTracks = stream.getVideoTracks()
    if (videoTracks.length === 0) {
      toast.error('No camera track available')
      return
    }
    const next = !camOn
    videoTracks.forEach((track) => {
      track.enabled = next
    })
    setCamOn(next)
  }

  // Raise hand
  const raiseHand = () => {
    if (!socketRef.current) return
    socketRef.current.emit('raise-hand', { roomId: session.roomId })
    setHandRaised(true)
    setTimeout(() => setHandRaised(false), 3000)
  }

  // Leave session - clean up everything
  const leaveSession = () => {
    const stream = localStreamRef.current
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      localStreamRef.current = null
    }
    peerConnectionsRef.current.forEach((pc) => {
      try {
        pc.close()
      } catch {
        // no-op
      }
    })
    peerConnectionsRef.current.clear()
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
    }
    onClose()
  }

  // Copy shareable link
  const copyLink = () => {
    const url = `${window.location.origin}/?join=${session.roomId}`
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => toast.success('Link copied to clipboard!'))
        .catch(() => {
          fallbackCopy(url)
        })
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

  const totalParticipants = onlineUsers.length
  const peerList = Object.values(remotePeers)

  // Callback ref for remote video elements — attaches stream if already known
  const remoteVideoCallback =
    (socketId: string) => (el: HTMLVideoElement | null) => {
      if (el) {
        remoteVideoRefs.current.set(socketId, el)
        const peer = peersMetaRef.current.get(socketId)
        if (peer?.stream && el.srcObject !== peer.stream) {
          log(`Late-attaching stream for ${socketId}`)
          try {
            el.srcObject = peer.stream
          } catch (e) {
            warn('Late attach failed', e)
          }
        }
      } else {
        remoteVideoRefs.current.delete(socketId)
      }
    }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-1 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-lg w-full max-w-6xl h-[95vh] sm:h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-rose-600 text-white px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse flex-shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base truncate">
                {session.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-white/80 truncate flex items-center gap-1.5">
                <Crown className="w-3 h-3" />
                {session.hostName}
                <span className="text-white/50">•</span>
                <UsersIcon className="w-3 h-3" />
                {totalParticipants} online
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              size="sm"
              onClick={copyLink}
              className="bg-white/20 hover:bg-white/30 text-white border-0"
              title="Copy shareable link"
            >
              <span className="hidden sm:inline">Copy Link</span>
              <span className="sm:hidden">Link</span>
            </Button>
            <Button
              size="sm"
              onClick={leaveSession}
              className="bg-red-700 hover:bg-red-800 text-white border-0"
            >
              <PhoneOff className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">LEAVE</span>
            </Button>
          </div>
        </div>

        {/* Mobile tab switcher */}
        <div className="lg:hidden flex border-b border-gray-200 bg-gray-50">
          {[
            { id: 'video' as const, label: 'Video', icon: Video },
            { id: 'users' as const, label: `Users (${totalParticipants})`, icon: UsersIcon },
            { id: 'chat' as const, label: 'Chat', icon: Send },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setMobileTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
                mobileTab === t.id
                  ? 'text-orange-600 border-b-2 border-orange-500 bg-white'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 flex min-h-0">
          {/* Video Area */}
          <div
            className={`flex-1 bg-gray-900 flex flex-col min-h-0 ${
              mobileTab !== 'video' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Video grid */}
            <div className="flex-1 overflow-y-auto p-2 sm:p-4 custom-scroll">
              {mediaLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center text-white">
                    <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3 text-orange-400" />
                    <p className="text-sm font-medium">
                      Connecting camera & microphone...
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Please allow camera/mic access when prompted
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 h-full auto-rows-fr">
                  {/* Local video (always first) */}
                  <VideoTile
                    label={`${username} (You)`}
                    subLabel={role === 'host' ? 'Host' : 'Student'}
                    isHost={role === 'host'}
                    isLocal
                    micOn={micOn}
                    camOn={camOn}
                  >
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className={`w-full h-full object-cover ${
                        camOn ? '-scale-x-100' : ''
                      }`}
                    />
                    {!camOn && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center text-white text-2xl font-bold">
                          {username.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    )}
                  </VideoTile>

                  {/* Remote peers */}
                  {peerList.map((peer) => (
                    <VideoTile
                      key={peer.socketId}
                      label={peer.username}
                      subLabel={peer.role === 'host' ? 'Host' : 'Student'}
                      isHost={peer.role === 'host'}
                      isLocal={false}
                      micOn={peer.audioEnabled}
                      camOn={peer.videoEnabled}
                    >
                      <video
                        ref={remoteVideoCallback(peer.socketId)}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      {!peer.stream && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                          <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
                        </div>
                      )}
                    </VideoTile>
                  ))}

                  {/* Empty state for solo */}
                  {peerList.length === 0 && !mediaLoading && (
                    <div className="sm:col-span-2 flex items-center justify-center text-center text-gray-400 py-8 px-4 border border-dashed border-gray-700 rounded-lg">
                      <div>
                        <UsersIcon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                        <p className="text-sm font-medium">
                          You are the only one here
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Share the link with others to start a video call
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Media error banner */}
            {mediaError && !mediaLoading && (
              <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 flex items-start gap-2 text-amber-800 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p className="flex-1">{mediaError}</p>
              </div>
            )}

            {/* Video controls bar */}
            <div className="bg-gray-950 border-t border-gray-800 px-3 sm:px-4 py-2.5 flex items-center justify-center gap-2 sm:gap-3">
              <ControlButton
                active={micOn}
                onClick={toggleMic}
                activeIcon={<Mic className="w-4 h-4" />}
                inactiveIcon={<MicOff className="w-4 h-4" />}
                activeLabel="Mute"
                inactiveLabel="Unmute"
                activeClass="bg-gray-700 hover:bg-gray-600 text-white"
                inactiveClass="bg-red-600 hover:bg-red-700 text-white"
              />
              <ControlButton
                active={camOn}
                onClick={toggleCam}
                activeIcon={<Video className="w-4 h-4" />}
                inactiveIcon={<VideoOff className="w-4 h-4" />}
                activeLabel="Stop Video"
                inactiveLabel="Start Video"
                activeClass="bg-gray-700 hover:bg-gray-600 text-white"
                inactiveClass="bg-red-600 hover:bg-red-700 text-white"
              />
              <ControlButton
                active={!handRaised}
                onClick={raiseHand}
                activeIcon={<Hand className="w-4 h-4" />}
                inactiveIcon={<Hand className="w-4 h-4" />}
                activeLabel="Raise Hand"
                inactiveLabel="Raised!"
                activeClass="bg-gray-700 hover:bg-gray-600 text-white"
                inactiveClass="bg-amber-500 hover:bg-amber-600 text-white"
              />
              <button
                onClick={leaveSession}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium transition-colors"
              >
                <PhoneOff className="w-4 h-4" />
                <span className="hidden sm:inline">Leave</span>
              </button>
            </div>
          </div>

          {/* Right sidebar: Online users + Chat (desktop) */}
          <div className="hidden lg:flex w-80 border-l border-gray-200 bg-white flex-col min-h-0">
            {/* Online users */}
            <div className="border-b border-gray-200">
              <div className="px-4 py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <UsersIcon className="w-4 h-4 text-orange-500" />
                  Participants
                </span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {totalParticipants}
                </span>
              </div>
              <div className="max-h-32 overflow-y-auto px-2 pb-2 custom-scroll">
                {onlineUsers.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-2">
                    Loading participants...
                  </p>
                ) : (
                  onlineUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50"
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xs font-bold">
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">
                          {u.username}
                          {u.username === username && (
                            <span className="text-gray-400 font-normal"> (You)</span>
                          )}
                        </p>
                      </div>
                      {u.role === 'host' && (
                        <span className="flex items-center gap-1 text-[10px] bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full font-semibold">
                          <Crown className="w-2.5 h-2.5" />
                          Host
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Chat */}
            <ChatPanel
              messages={messages}
              input={input}
              setInput={setInput}
              onSend={sendMessage}
              connected={connected}
              chatEndRef={chatEndRef}
              currentUsername={username}
            />
          </div>

          {/* Mobile: users panel */}
          {mobileTab === 'users' && (
            <div className="lg:hidden flex-1 bg-white flex flex-col min-h-0">
              <div className="px-4 py-2.5 flex items-center justify-between border-b border-gray-200">
                <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <UsersIcon className="w-4 h-4 text-orange-500" />
                  Participants
                </span>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {totalParticipants}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 custom-scroll">
                {onlineUsers.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">
                    Loading participants...
                  </p>
                ) : (
                  onlineUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-2 px-2 py-2 rounded-md hover:bg-gray-50"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-xs font-bold">
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">
                          {u.username}
                          {u.username === username && (
                            <span className="text-gray-400 font-normal"> (You)</span>
                          )}
                        </p>
                      </div>
                      {u.role === 'host' && (
                        <span className="flex items-center gap-1 text-[10px] bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full font-semibold">
                          <Crown className="w-2.5 h-2.5" />
                          Host
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Mobile: chat panel */}
          {mobileTab === 'chat' && (
            <div className="lg:hidden flex-1 bg-white flex flex-col min-h-0">
              <ChatPanel
                messages={messages}
                input={input}
                setInput={setInput}
                onSend={sendMessage}
                connected={connected}
                chatEndRef={chatEndRef}
                currentUsername={username}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Sub-components                                                              */
/* -------------------------------------------------------------------------- */

function VideoTile({
  label,
  subLabel,
  isHost,
  isLocal,
  micOn,
  camOn,
  children,
}: {
  label: string
  subLabel: string
  isHost: boolean
  isLocal: boolean
  micOn: boolean
  camOn: boolean
  children: React.ReactNode
}) {
  return (
    <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden group min-h-[140px]">
      {children}
      {/* Info overlay */}
      <div className="absolute top-2 left-2 flex items-center gap-1.5">
        {isHost && (
          <span className="flex items-center gap-1 text-[10px] bg-violet-600 text-white px-1.5 py-0.5 rounded-full font-semibold shadow-md">
            <Crown className="w-2.5 h-2.5" />
            Host
          </span>
        )}
        {isLocal && (
          <span className="text-[10px] bg-orange-500 text-white px-1.5 py-0.5 rounded-full font-semibold shadow-md">
            YOU
          </span>
        )}
        {!micOn && (
          <span className="bg-red-600 text-white p-1 rounded-full shadow-md">
            <MicOff className="w-2.5 h-2.5" />
          </span>
        )}
        {!camOn && (
          <span className="bg-red-600 text-white p-1 rounded-full shadow-md">
            <VideoOff className="w-2.5 h-2.5" />
          </span>
        )}
      </div>
      {/* Name bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-3 py-2 flex items-center gap-1.5">
        <Radio className="w-3 h-3 text-emerald-400" />
        <span className="text-xs font-medium text-white truncate">{label}</span>
        <span className="text-[10px] text-gray-300 ml-1">{subLabel}</span>
      </div>
    </div>
  )
}

function ControlButton({
  active,
  onClick,
  activeIcon,
  inactiveIcon,
  activeLabel,
  inactiveLabel,
  activeClass,
  inactiveClass,
}: {
  active: boolean
  onClick: () => void
  activeIcon: React.ReactNode
  inactiveIcon: React.ReactNode
  activeLabel: string
  inactiveLabel: string
  activeClass: string
  inactiveClass: string
}) {
  return (
    <button
      onClick={onClick}
      title={active ? activeLabel : inactiveLabel}
      className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
        active ? activeClass : inactiveClass
      }`}
    >
      {active ? activeIcon : inactiveIcon}
      <span className="hidden sm:inline">{active ? activeLabel : inactiveLabel}</span>
    </button>
  )
}

function ChatPanel({
  messages,
  input,
  setInput,
  onSend,
  connected,
  chatEndRef,
  currentUsername,
}: {
  messages: ChatMessage[]
  input: string
  setInput: (v: string) => void
  onSend: () => void
  connected: boolean
  chatEndRef: React.RefObject<HTMLDivElement | null>
  currentUsername: string
}) {
  return (
    <>
      <div className="px-4 py-2.5 border-b border-gray-200 font-semibold text-sm text-gray-700 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Send className="w-4 h-4 text-orange-500" />
          Live Chat
        </span>
        <span
          className={`text-[10px] px-1.5 py-0.5 rounded-full ${
            connected
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-gray-100 text-gray-500'
          }`}
        >
          {connected ? 'CONNECTED' : 'CONNECTING...'}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scroll">
        {messages.length === 0 && (
          <p className="text-center text-xs text-gray-400 py-4">
            No messages yet. Start the conversation!
          </p>
        )}
        {messages.map((m) => {
          const isSelf = m.username === currentUsername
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
                  <div
                    className={`text-[10px] font-bold mb-0.5 ${
                      m.role === 'host' ? 'text-violet-600' : 'text-orange-600'
                    }`}
                  >
                    {m.username} {m.role === 'host' && '• Host'}
                  </div>
                )}
                <div className="text-xs break-words">{m.content}</div>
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
            if (e.key === 'Enter') onSend()
          }}
          placeholder="Type a message..."
          className="h-9 text-sm"
          disabled={!connected}
        />
        <Button
          size="icon"
          onClick={onSend}
          disabled={!connected || !input.trim()}
          className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white h-9 w-9 flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </>
  )
}
