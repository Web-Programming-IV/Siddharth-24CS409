const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

function getRoomName(userId) {
  return `user:${String(userId)}`;
}

function getActiveSessionCount(userId) {
  if (!io) return 0;
  const room = io.sockets.adapter.rooms.get(getRoomName(userId));
  return room ? room.size : 0;
}

function initSocket(httpServer, allowedOrigins = null) {
  const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : defaultOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 25000,
    pingInterval: 15000,
  });

  // Authenticate every WebSocket connection using the existing JWT secret
  io.use((socket, next) => {
    try {
      const authToken = socket.handshake.auth?.token;
      const headerAuth = socket.handshake.headers?.authorization;
      const bearerToken =
        typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')
          ? headerAuth.split(' ')[1]
          : null;
      const token = authToken || bearerToken;

      if (!token) {
        return next(new Error('Authentication required for real-time connection'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded || !decoded.userId) {
        return next(new Error('Invalid authentication token'));
      }

      socket.userId = String(decoded.userId);
      return next();
    } catch (error) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    const roomName = getRoomName(userId);
    socket.join(roomName);

    const activeSessions = getActiveSessionCount(userId);
    const connectedAt = new Date().toISOString();

    console.log(`[Socket.IO] Connected: ${socket.id} (user=${userId}, sessions=${activeSessions})`);

    // Acknowledge successful authenticated connection to this client
    socket.emit('connection:ready', {
      userId,
      socketId: socket.id,
      connectedAt,
      activeSessions,
      transport: socket.conn?.transport?.name || 'websocket',
    });

    // Notify all open tabs/devices belonging to this user of active session count
    io.to(roomName).emit('presence:update', {
      activeSessions,
      timestamp: connectedAt,
    });

    // Bidirectional health / manual sync acknowledgement
    socket.on('sync:request', (payload = {}) => {
      socket.emit('sync:ack', {
        requestedAt: payload.requestedAt || null,
        serverTime: new Date().toISOString(),
        activeSessions: getActiveSessionCount(userId),
      });
    });

    socket.on('disconnect', (reason) => {
      const remainingSessions = getActiveSessionCount(userId);
      console.log(
        `[Socket.IO] Disconnected: ${socket.id} (user=${userId}, reason=${reason}, remaining=${remainingSessions})`
      );
      io.to(roomName).emit('presence:update', {
        activeSessions: remainingSessions,
        timestamp: new Date().toISOString(),
      });
    });
  });

  return io;
}

function emitToUser(userId, event, payload) {
  if (!io || !userId) return false;
  io.to(getRoomName(userId)).emit(event, payload);
  return true;
}

function getSocketStats() {
  if (!io) {
    return { active: false, connectedClients: 0, activeRooms: 0 };
  }
  const userRooms = [...io.sockets.adapter.rooms.keys()].filter((name) => name.startsWith('user:'));
  return {
    active: true,
    connectedClients: io.engine ? io.engine.clientsCount : 0,
    activeRooms: userRooms.length,
  };
}

module.exports = {
  initSocket,
  emitToUser,
  getSocketStats,
};
