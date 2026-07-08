import { createServer } from 'http'
import { Server } from 'socket.io'

const httpServer = createServer()
const io = new Server(httpServer, {
  // DO NOT change the path - Caddy uses it for forwarding
  path: '/',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
})

// Room-based live session management
interface RoomUser {
  id: string
  username: string
  role: 'host' | 'student'
  joinedAt: number
}

interface ChatMessage {
  id: string
  username: string
  role: 'host' | 'student'
  content: string
  timestamp: number
  type: 'user' | 'system'
}

// Map of roomId -> Map of socketId -> user
const rooms = new Map<string, Map<string, RoomUser>>()
// Map of roomId -> message history (keep last 50)
const messageHistory = new Map<string, ChatMessage[]>()

const genId = () => Math.random().toString(36).substring(2, 11)

function getOrCreateRoom(roomId: string) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Map())
    messageHistory.set(roomId, [])
  }
  return rooms.get(roomId)!
}

function broadcastRoomState(roomId: string) {
  const users = Array.from(rooms.get(roomId)?.values() || [])
  io.to(roomId).emit('room-users', { roomId, users })
}

io.on('connection', (socket) => {
  console.log(`[Live] Socket connected: ${socket.id}`)

  // Join a live session room
  socket.on(
    'join-room',
    (data: { roomId: string; username: string; role: 'host' | 'student' }) => {
      const { roomId, username, role } = data
      const room = getOrCreateRoom(roomId)

      // Leave all previous rooms
      socket.rooms.forEach((r) => {
        if (r !== socket.id) {
          socket.leave(r)
        }
      })

      socket.join(roomId)

      const user: RoomUser = {
        id: socket.id,
        username,
        role,
        joinedAt: Date.now(),
      }
      room.set(socket.id, user)

      // Send message history to the joining user
      const history = messageHistory.get(roomId) || []
      socket.emit('message-history', { messages: history })

      // System message about join
      const sysMsg: ChatMessage = {
        id: genId(),
        username: 'System',
        role: 'student',
        content: `${username} joined the session`,
        timestamp: Date.now(),
        type: 'system',
      }
      const hist = messageHistory.get(roomId) || []
      hist.push(sysMsg)
      if (hist.length > 50) hist.shift()
      messageHistory.set(roomId, hist)
      io.to(roomId).emit('chat-message', sysMsg)

      // --- WebRTC signaling: notify existing users about the new user ---
      const existingSocketIds = Array.from(room.keys()).filter(
        (id) => id !== socket.id,
      )
      // Tell the new user about everyone already in the room
      socket.emit('existing-users', { roomId, socketIds: existingSocketIds })
      // Tell existing users to initiate a peer connection with the new user
      socket.to(roomId).emit('user-joined-signaling', {
        roomId,
        socketId: socket.id,
        username,
        role,
      })

      // Broadcast updated user list
      broadcastRoomState(roomId)

      console.log(
        `[Live] ${username} (${role}) joined room ${roomId}. Total: ${room.size}`,
      )
    },
  )

  // Send chat message
  socket.on(
    'send-message',
    (data: { roomId: string; content: string }) => {
      const { roomId, content } = data
      const room = rooms.get(roomId)
      const user = room?.get(socket.id)
      if (!user) return

      const msg: ChatMessage = {
        id: genId(),
        username: user.username,
        role: user.role,
        content: content.trim(),
        timestamp: Date.now(),
        type: 'user',
      }

      const hist = messageHistory.get(roomId) || []
      hist.push(msg)
      if (hist.length > 50) hist.shift()
      messageHistory.set(roomId, hist)

      io.to(roomId).emit('chat-message', msg)
    },
  )

  // Raise hand
  socket.on('raise-hand', (data: { roomId: string }) => {
    const room = rooms.get(data.roomId)
    const user = room?.get(socket.id)
    if (!user) return
    io.to(data.roomId).emit('hand-raised', {
      userId: user.id,
      username: user.username,
    })
  })

  // Typing indicator
  socket.on('typing', (data: { roomId: string; isTyping: boolean }) => {
    const room = rooms.get(data.roomId)
    const user = room?.get(socket.id)
    if (!user) return
    socket.to(data.roomId).emit('user-typing', {
      username: user.username,
      isTyping: data.isTyping,
    })
  })

  // --- WebRTC signaling relay ---

  // Relay an SDP offer to a specific target socket
  socket.on(
    'offer',
    (data: { roomId: string; targetSocketId: string; sdp: any }) => {
      const { roomId, targetSocketId, sdp } = data
      io.to(targetSocketId).emit('offer', {
        roomId,
        from: socket.id,
        sdp,
      })
    },
  )

  // Relay an SDP answer to a specific target socket
  socket.on(
    'answer',
    (data: { roomId: string; targetSocketId: string; sdp: any }) => {
      const { roomId, targetSocketId, sdp } = data
      io.to(targetSocketId).emit('answer', {
        roomId,
        from: socket.id,
        sdp,
      })
    },
  )

  // Relay an ICE candidate to a specific target socket
  socket.on(
    'ice-candidate',
    (data: {
      roomId: string
      targetSocketId: string
      candidate: any
    }) => {
      const { roomId, targetSocketId, candidate } = data
      io.to(targetSocketId).emit('ice-candidate', {
        roomId,
        from: socket.id,
        candidate,
      })
    },
  )

  // Disconnect
  socket.on('disconnect', () => {
    let leftRoom: string | null = null
    let leftUser: RoomUser | null = null

    rooms.forEach((room, roomId) => {
      const user = room.get(socket.id)
      if (user) {
        room.delete(socket.id)
        leftRoom = roomId
        leftUser = user

        // System leave message
        const sysMsg: ChatMessage = {
          id: genId(),
          username: 'System',
          role: 'student',
          content: `${user.username} left the session`,
          timestamp: Date.now(),
          type: 'system',
        }
        const hist = messageHistory.get(roomId) || []
        hist.push(sysMsg)
        if (hist.length > 50) hist.shift()
        messageHistory.set(roomId, hist)
        io.to(roomId).emit('chat-message', sysMsg)

        // Notify other participants that this peer has left (so they can close
        // their RTCPeerConnection for this socketId).
        io.to(roomId).emit('user-left-signaling', {
          roomId,
          socketId: socket.id,
        })

        broadcastRoomState(roomId)

        // Clean up empty rooms
        if (room.size === 0) {
          rooms.delete(roomId)
          messageHistory.delete(roomId)
        }
      }
    })

    if (leftUser && leftRoom) {
      console.log(`[Live] ${leftUser.username} left room ${leftRoom}`)
    }
  })

  socket.on('error', (error) => {
    console.error(`[Live] Socket error (${socket.id}):`, error)
  })
})

const PORT = 3003
httpServer.listen(PORT, () => {
  console.log(`[Live Session Service] Running on port ${PORT}`)
})

process.on('SIGTERM', () => {
  console.log('[Live] SIGTERM, shutting down...')
  httpServer.close(() => process.exit(0))
})
process.on('SIGINT', () => {
  console.log('[Live] SIGINT, shutting down...')
  httpServer.close(() => process.exit(0))
})
