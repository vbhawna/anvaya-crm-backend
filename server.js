
// Load environment variables
require("dotenv").config();

// Import dependencies
const express = require("express");
const cors = require("cors");

// Import database connection
const connectDB = require("./config/db");

const leadRoutes = require('./routes/lead.routes');
const salesAgentRoutes = require('./routes/salesAgent.routes');
const tagRoutes = require('./routes/tag.routes');

// Initialize Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use('/leads', leadRoutes);
app.use('/agents', salesAgentRoutes);
app.use('/tags', tagRoutes);

// Basic health-check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Anvaya CRM API is running",
  });
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
