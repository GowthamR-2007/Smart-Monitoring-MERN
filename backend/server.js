
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const machineRoutes = require("./routes/machineRoutes");
const sensorRoutes = require("./routes/sensorRoutes");
const alertRoutes = require("./routes/alertRoutes");
const inspectionRoutes = require("./routes/inspectionRoutes");
const checklistRoutes = require("./routes/checklistRoutes");

const app = express();
const server = http.createServer(app);

// Allowed Frontend Origins
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

// CORS Configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

// Socket.IO Setup
const io = new Server(server, {
  cors: corsOptions,
});

// Make Socket.IO available in controllers
app.set("io", io);

// Socket Connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Database Connection
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/machines", machineRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/checklists", checklistRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("Smart Monitoring API is Running!");
});

// Socket Test Route
app.get("/api/socket-status", (req, res) => {
  res.json({
    message: "Socket.IO is running",
    connectedClients: io.engine.clientsCount,
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Socket.IO server is ready");
});
