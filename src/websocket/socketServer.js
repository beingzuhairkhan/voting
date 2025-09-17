import { Server } from "socket.io";

function setUpWebSocket(server, options = {}) {
  const io = new Server(server, {
    cors: {
      origin: options.corsOrigin ?? "*",
      methods: ["GET", "POST"],
    },
    pingTimeout: options.pingTimeout ?? 60000,
    pingInterval: options.pingInterval ?? 25000,
  });

  const pollConnections = new Map();
  console.log(pollConnections)

  io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join poll
    socket.on("joinPoll", ({ pollId }) => {
      if (!pollId) {
        socket.emit("error", { message: "pollId is required" });
        return;
      }

      const room = `poll_${pollId}`;
      socket.join(room);

      if (!pollConnections.has(pollId)) pollConnections.set(pollId, new Set());
      pollConnections.get(pollId).add(socket.id);

      socket.emit("joinedPoll", { pollId, message: `Joined poll ${pollId}` });
      console.log(`Socket ${socket.id} joined ${room}. Total: ${pollConnections.get(pollId).size}`);
    });

    // Leave poll
    socket.on("leavePoll", ({ pollId }) => {
      if (!pollId) {
        socket.emit("error", { message: "pollId is required" });
        return;
      }

      const room = `poll_${pollId}`;
      socket.leave(room);

      if (pollConnections.has(pollId)) {
        pollConnections.get(pollId).delete(socket.id);
        if (pollConnections.get(pollId).size === 0) pollConnections.delete(pollId);
      }

      socket.emit("leftPoll", { pollId, message: `Left poll ${pollId}` });
      console.log(`Socket ${socket.id} left ${room}`);
    });

    // Get poll info
    socket.on("getPollInfo", ({ pollId }) => {
      if (!pollId) {
        socket.emit("error", { message: "pollId is required" });
        return;
      }

      const room = io.sockets.adapter.rooms.get(`poll_${pollId}`);
      socket.emit("pollInfo", {
        pollId,
        connectionCount: room ? room.size : 0,
        connectedSockets: room ? Array.from(room) : [],
      });
    });

    // Disconnect cleanup
    socket.on("disconnect", (reason) => {
      console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
      for (const [pollId, setSockets] of pollConnections.entries()) {
        setSockets.delete(socket.id);
        if (setSockets.size === 0) pollConnections.delete(pollId);
      }
    });
  });

  // Helper: broadcast to a poll
  io.broadcastToPoll = (pollId, event, data) => {
    io.to(`poll_${pollId}`).emit(event, data);
    console.log(`Broadcasted ${event} to poll_${pollId}`);
  };

  io.getPollConnectionCount = (pollId) => {
    const room = io.sockets.adapter.rooms.get(`poll_${pollId}`);
    return room ? room.size : 0;
  };

  io._getTrackedPollConnections = () => pollConnections;

  console.log("WebSocket server initialized");
  return io;
}

export default setUpWebSocket;
