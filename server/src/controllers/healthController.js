
const mongoose = require("mongoose");

const getHealth = (req, res) => {
  const dbState = mongoose.connection.readyState;

  const dbStatus = {
    0: "Disconnected",
    1: "Connected",
    2: "Connecting",
    3: "Disconnecting"
  };

  res.status(200).json({
    success: true,
    message: "SyncDoc API is healthy",

    data: {
      server: "Running",
      database: dbStatus[dbState] || "Unknown",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development"
    }
  });
};

module.exports = { getHealth };
