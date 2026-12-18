
const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const documentRoutes = require("./routes/documentRoutes");

const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/documents", documentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);


// Root API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to SyncDoc API",
    status: "Server is running"
  });
});

// Health check routes
app.use("/api/health", healthRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
