
const { Server } = require("socket.io");

const initializeCollaborationSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: ["http://localhost:5173", "http://localhost:3000"],
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join a document room
    socket.on("join-document", ({ documentId }) => {
      if (!documentId || !/^[a-fA-F0-9]{24}$/.test(documentId)) {
        socket.emit("collaboration-error", {
          message: "Invalid document ID",
        });
        return;
      }

      const room = `document:${documentId}`;

      socket.join(room);

      console.log(`${socket.id} joined ${room}`);

      socket.emit("joined-document", {
        documentId,
        message: "Successfully joined document room",
      });

      socket.to(room).emit("user-joined", {
        socketId: socket.id,
        documentId,
      });
    });

    // Leave a document room
    socket.on("leave-document", ({ documentId }) => {
      if (!documentId) return;

      const room = `document:${documentId}`;

      socket.leave(room);

      socket.to(room).emit("user-left", {
        socketId: socket.id,
        documentId,
      });

      console.log(`${socket.id} left ${room}`);
    });

    // Broadcast document changes to other users
    socket.on("document-change", ({ documentId, operation, userId }) => {
      if (!documentId || !/^[a-fA-F0-9]{24}$/.test(documentId)) {
        return;
      }

      if (!operation || typeof operation !== "object") {
        return;
      }

      const room = `document:${documentId}`;

      if (!socket.rooms.has(room)) {
        return;
      }

      socket.to(room).emit("document-updated", {
        documentId,
        operation,
        userId: userId || null,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  return io;
};

module.exports = { initializeCollaborationSocket };
