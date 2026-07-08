'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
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
  X,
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
}

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
}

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

  const socketRef = useRef<Socket | null>(null)
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const chatEndRef = useRef<HTMLDivElement>(null)
  // Track whether we have a pending "renegotiation-needed" offer so the
  // polite-vs-impolite collision rule can be applied.
  const makingOfferRef = useRef<Map<string, boolean>>(new Map())
  const ignoreOfferRef = useRef<Map<string, boolean>>(new Map())
  const peersMetaRef = useRef<Map<string, RemotePeer>>(new Map())
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Update remote peer meta helper
  const updateRemotePeer = useCallback(
    (socketId: string, partial: Partial<RemotePeer>) => {
      const prev = peersMetaRef.current.get(socketId)
      const next: RemotePeer = {
        socketId,
        username: prev?.username ?? 'Participant',
        role: prev?.role ?? 'student',
        stream: prev?.stream ?? null,
        audioEnabled: prev?.audioEnabled ?? true,
        videoEnabled: prev?.videoEnabled ?? true,
        ...partial,
      }
      peersMetaRef.current.set(socketId, next)
      if (isMountedRef.current) {
        setRemotePeers((prev) => ({ ...prev, [socketId]: next }))
      }
    },
    [],
  )

  // Attach a remote stream to a peer's video element
  const attachRemoteStream = useCallback(
    (socketId: string, stream: MediaStream) => {
      updateRemotePeer(socketId, { stream })
      // Find the video element rendered for this peer and assign the stream
      setTimeout(() => {
        const el = document.getElementById(
          `remote-video-${socketId}`,
        ) as HTMLVideoElement | null
        if (el && el.srcObject !== stream) {
          el.srcObject = stream
        }
      }, 0)
    },
    [updateRemotePeer],
  )

  // Create a new RTCPeerConnection for a target socket
  const createPeerConnection = useCallback(
    (targetSocketId: string): RTCPeerConnection => {
      const pc = new RTCPeerConnection(ICE_SERVERS)

      // Add local tracks
      const localStream = localStreamRef.current
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          pc.addTrack(track, localStream)
        })
      }

      pc.ontrack = (event) => {
        const stream = event.streams[0]
        if (stream) {
          attachRemoteStream(targetSocketId, stream)
        }
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          socketRef.current.emit('ice-candidate', {
            roomId: session.roomId,
            targetSocketId,
            candidate: event.candidate,
          })
        }
      }

      pc.onconnectionstatechange = () => {
        if (
          pc.connectionState === 'failed' ||
          pc.connectionState === 'disconnected'
        ) {
          // Try restart; will be cleaned up on user-left-signaling if needed
          try {
            pc.restartIce()
          } catch {
            // no-op
          }
        }
      }

      peerConnectionsRef.current.set(targetSocketId, pc)
      makingOfferRef.current.set(targetSocketId, false)
      return pc
    },
    [attachRemoteStream, session.roomId],
  )

  // Initiate an offer to a newly joined peer (we are the existing user)
  const makeOffer = useCallback(
    async (targetSocketId: string) => {
      const socket = socketRef.current
      if (!socket) return
      let pc = peerConnectionsRef.current.get(targetSocketId)
      if (!pc) {
        pc = createPeerConnection(targetSocketId)
      }
      try {
        makingOfferRef.current.set(targetSocketId, true)
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        socket.emit('offer', {
          roomId: session.roomId,
          targetSocketId,
          sdp: offer,
        })
      } catch (err) {
        console.error('[WebRTC] makeOffer error', err)
      } finally {
        makingOfferRef.current.set(targetSocketId, false)
      }
    },
    [createPeerConnection, session.roomId],
  )

  // Get local media (camera + mic)
  useEffect(() => {
    let cancelled = false
    setMediaLoading(true)
    setMediaError(null)

    const getMedia = async () => {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (!cancelled) {
          setMediaError(
            'Camera/microphone not supported in this browser. You can still use chat.',
          )
          setMediaLoading(false)
        }
        return
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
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
        setMediaLoading(false)
      } catch (err: any) {
        if (cancelled) return
        console.error('[Media] getUserMedia error', err)
        let msg = 'Could not access camera/microphone.'
        if (
          err?.name === 'NotAllowedError' ||
          err?.name === 'PermissionDeniedError'
        ) {
          msg =
            'Camera/microphone permission denied. Please allow access in your browser settings. You can still use the chat.'
        } else if (err?.name === 'NotFoundError') {
          msg =
            'No camera or microphone found on this device. You can still use the chat.'
        } else if (err?.name === 'NotReadableError') {
          msg =
            'Camera/microphone is being used by another app. You can still use the chat.'
        }
        setMediaError(msg)
        setMediaLoading(false)
      }
    }
    getMedia()

    return () => {
      cancelled = true
      const stream = localStreamRef.current
      if (stream) {
        stream.getTracks().forEach((t) => t.stop())
      }
      localStreamRef.current = null
    }
  }, [])

  // Setup socket connection and signaling
  useEffect(() => {
    const socket = io('/?XTransformPort=3003', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-room', {
        roomId: session.roomId,
        username,
        role,
      })
      toast.success('Connected to live session')
    })

    socket.on('connect_error', () => {
      setConnected(false)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    // Chat events
    socket.on('message-history', (data: { messages: ChatMessage[] }) => {
      setMessages(data.messages)
    })
    socket.on('chat-message', (msg: ChatMessage) => {
      setMessages((m) => [...m, msg])
    })

    // Room state
    socket.on('room-users', (data: { roomId: string; users: RoomUser[] }) => {
      setOnlineUsers(data.users)
    })

    // WebRTC: server tells us who is already in the room. We do NOT initiate
    // offers here — the existing peers are the ones who initiate offers via
    // `user-joined-signaling`. This avoids duplicate offers.
    socket.on(
      'existing-users',
      (data: { roomId: string; socketIds: string[] }) => {
        for (const sid of data.socketIds) {
          // Create a placeholder peer entry so the UI shows them as connecting
          updateRemotePeer(sid, {})
        }
      },
    )

    // WebRTC: a new user joined the room. We (as an existing user) initiate.
    socket.on(
      'user-joined-signaling',
      (data: {
        roomId: string
        socketId: string
        username: string
        role: 'host' | 'student'
      }) => {
        updateRemotePeer(data.socketId, {
          username: data.username,
          role: data.role,
        })
        makeOffer(data.socketId)
      },
    )

    // WebRTC: a peer left
    socket.on(
      'user-left-signaling',
      (data: { roomId: string; socketId: string }) => {
        const pc = peerConnectionsRef.current.get(data.socketId)
        if (pc) {
          try {
            pc.close()
          } catch {
            // no-op
          }
          peerConnectionsRef.current.delete(data.socketId)
        }
        makingOfferRef.current.delete(data.socketId)
        ignoreOfferRef.current.delete(data.socketId)
        peersMetaRef.current.delete(data.socketId)
        setRemotePeers((prev) => {
          const next = { ...prev }
          delete next[data.socketId]
          return next
        })
      },
    )

    // WebRTC: receive an offer
    socket.on(
      'offer',
      async (data: { roomId: string; from: string; sdp: any }) => {
        const fromId = data.from
        let pc = peerConnectionsRef.current.get(fromId)
        if (!pc) {
          pc = createPeerConnection(fromId)
        }
        const readyForOffer =
          !makingOfferRef.current.get(fromId) &&
          (pc.signalingState === 'stable' ||
            pc.signalingState === 'have-remote-offer')
        const offerCollision = !readyForOffer
        ignoreOfferRef.current.set(fromId, !readyForOffer)

        try {
          if (offerCollision) {
            await Promise.all([
              pc.setLocalDescription({ type: 'rollback' }),
              pc.setRemoteDescription(data.sdp),
            ])
          } else {
            await pc.setRemoteDescription(data.sdp)
          }
          const answer = await pc.createAnswer()
          await pc.setLocalDescription(answer)
          socket.emit('answer', {
            roomId: session.roomId,
            targetSocketId: fromId,
            sdp: answer,
          })
        } catch (err) {
          console.error('[WebRTC] offer handler error', err)
        }
      },
    )

    // WebRTC: receive an answer
    socket.on(
      'answer',
      async (data: { roomId: string; from: string; sdp: any }) => {
        const pc = peerConnectionsRef.current.get(data.from)
        if (!pc) return
        const ignore = ignoreOfferRef.current.get(data.from)
        if (ignore) return
        try {
          await pc.setRemoteDescription(data.sdp)
        } catch (err) {
          console.error('[WebRTC] answer handler error', err)
        }
      },
    )

    // WebRTC: receive an ICE candidate
    socket.on(
      'ice-candidate',
      async (data: {
        roomId: string
        from: string
        candidate: any
      }) => {
        const pc = peerConnectionsRef.current.get(data.from)
        if (!pc) return
        try {
          await pc.addIceCandidate(data.candidate)
        } catch (err) {
          // Sometimes candidate arrives before remote description; ignore.
          console.warn('[WebRTC] addIceCandidate error', err)
        }
      },
    )

    // Typing / raise hand (kept from original)
    socket.on('user-typing', (data: { username: string; isTyping: boolean }) => {
      // Optionally display typing indicator; minimal handling here.
      void data
    })
    socket.on('hand-raised', (data: { userId: string; username: string }) => {
      toast(`${data.username} raised their hand 🖐️`)
    })

    return () => {
      // Cleanup peer connections
      peerConnectionsRef.current.forEach((pc) => {
        try {
          pc.close()
        } catch {
          // no-op
        }
      })
      peerConnectionsRef.current.clear()
      makingOfferRef.current.clear()
      ignoreOfferRef.current.clear()
      peersMetaRef.current.clear()
      socket.disconnect()
      socketRef.current = null
    }
  }, [session.roomId, username, role, createPeerConnection, makeOffer, updateRemotePeer])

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
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !track.enabled
    })
    const next = !micOn
    setMicOn(next)
  }

  // Toggle camera
  const toggleCam = () => {
    const stream = localStreamRef.current
    if (!stream) {
      toast.error('Camera is not available')
      return
    }
    stream.getVideoTracks().forEach((track) => {
      track.enabled = !track.enabled
    })
    const next = !camOn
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
                        id={`remote-video-${peer.socketId}`}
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
