import { Server } from 'socket.io'
import { createAdapter } from '@socket.io/redis-adapter'
import { Redis } from 'ioredis'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.SOCKET_SECRET!)
const pub = new Redis(process.env.REDIS_URL!)
const sub = pub.duplicate()
const cmd = pub.duplicate()

const io = new Server(3334, { transports: ['websocket'] })
io.adapter(createAdapter(pub, sub))

io.use(async (socket, next) => {
  try {
    const { payload } = await jwtVerify(socket.handshake.auth.ticket, secret)
    socket.data.rooms = payload.rooms as string[]
    next()
  } catch {
    next(new Error('unauthorized'))
  }
})

io.on('connection', (socket) => {
  console.log('client connected', socket.id, socket.data.rooms)
  socket.join(socket.data.rooms)
})

cmd.subscribe('socket:cmd')
cmd.on('message', (_ch, raw) => {
  console.log(raw)
  const c = JSON.parse(raw)
  if (c.type === 'emit')
  {
    io.to(c.room).emit(c.event, c.data)
  }
  if (c.type === 'join')
  {
    io.in(`user:${c.userId}`).socketsJoin(c.room)
  }
  if (c.type === 'leave')
  {
    io.in(`user:${c.userId}`).socketsLeave(c.room)
  }
})