
require("dotenv").config();

const http = require("http");
const app = require("./app");

const {
  initializeCollaborationSocket,
} = require("./sockets/collaborationSocket");

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
initializeCollaborationSocket(server);

// Start server
server.listen(PORT, () => {
  console.log(`SyncDoc server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

// Handle server errors
server.on("error", (error) => {
  console.error("Server error:", error);
});
