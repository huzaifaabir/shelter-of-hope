const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errors");

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
    contentSecurityPolicy: {
      directives: {
        // Firebase Authentication and Google sign-in require these endpoints.
        connectSrc: [
          "'self'",
          "https://identitytoolkit.googleapis.com",
          "https://securetoken.googleapis.com",
          "https://www.googleapis.com",
          "https://firebaseinstallations.googleapis.com",
        ],
        scriptSrc: [
          "'self'",
          "https://apis.google.com",
          "https://www.gstatic.com",
        ],
        frameSrc: [
          "'self'",
          "https://shelter-of-hope-464e5.firebaseapp.com",
          "https://accounts.google.com",
          "https://apis.google.com",
        ],
        imgSrc: ["'self'", "data:", "blob:", "https:"],
      },
    },
  })
);

const origins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: origins }));
app.use(express.json({ limit: "200kb" }));

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/api/health", (req, res) => {
  const mongoose = require("mongoose");

  const firebaseConfigured =
    Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON) ||
    (Boolean(process.env.FIREBASE_PROJECT_ID) &&
      Boolean(process.env.FIREBASE_CLIENT_EMAIL) &&
      Boolean(process.env.FIREBASE_PRIVATE_KEY));

  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    ok: databaseConnected,
    database: databaseConnected ? "connected" : "disconnected",
    firebaseConfigured,
  });
});

app.use("/api/me", require("./routes/me"));
app.use("/api/donors", require("./routes/donors"));
app.use("/api/team-members", require("./routes/teamMembers"));
app.use("/api/media", require("./routes/media"));

const missingRouter = require("./routes/missing");
app.use("/api/missing-children", missingRouter);
app.use("/api/missing", missingRouter);

app.use("/api/reports", require("./routes/reports"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api", require("./routes/content"));

const frontendDist = path.resolve(__dirname, "../dist");
const frontendIndex = path.join(frontendDist, "index.html");

// Serve the React/Vite website from the same Render domain as the API.
if (fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendDist, { index: false, maxAge: "1d" }));
  app.get("/", (req, res) => res.sendFile(frontendIndex));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api/")) {
      return res.sendFile(frontendIndex, (error) => error && next(error));
    }
    next();
  });
} else {
  app.get("/", (req, res) => {
    res.json({ ok: true, message: "Shelter of Hope API is running" });
  });
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const connectWithRetry = async () => {
    try {
      await connectDB();
    } catch (error) {
      console.error("Database is unavailable; retrying in 15 seconds.");
      const retry = setTimeout(connectWithRetry, 15000);
      if (typeof retry.unref === "function") retry.unref();
    }
  };

  connectWithRetry();
}

module.exports = app;
