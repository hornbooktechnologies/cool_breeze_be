const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const leadRoutes = require("./routes/leadRoutes");
const estimationRoutes = require("./routes/estimationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

app.use("/api/leads", leadRoutes);
app.use("/api/estimations", estimationRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health Check Endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`AC Quotation backend is running on port ${PORT}`);
});
