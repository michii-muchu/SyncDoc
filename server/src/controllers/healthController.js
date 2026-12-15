
const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: "SyncDoc API is healthy",
    data: {
      status: "OK",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development"
    }
  });
};

module.exports = { getHealth };
