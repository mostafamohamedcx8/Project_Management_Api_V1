const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const cors = require("cors");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("@exortek/express-mongo-sanitize");

const ApiError = require("./utils/apiError");
const GlobalError = require("./middleware/errorMiddleware");
const dbconnection = require("./config/database");
const MountRoutes = require("./routes");

// Load environment variables
dotenv.config({ path: "config.env" });

// connection with db
dbconnection();

// Express app initialization
const app = express();

// Enable Cross-Origin Resource Sharing (CORS) for all routes
app.use(cors());

// Enable gzip compression for responses
app.use(compression());

// Global Middlewares
app.use(express.json()); // Required to parse JSON request bodies

// Development logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
  console.log(`Mode: ${process.env.NODE_ENV}`);
}

// To remove data using these defaults:
app.use(mongoSanitize());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  message: "Too many requests, please try again later.",
});

// Apply the rate limiting middleware to all requests.
app.use("/api", limiter);

// app.use('/api/v1/auth', authRoutes);
MountRoutes(app);

// Handle unhandled/undefined routes (Fixes the PathError)
app.use((req, res, next) => {
  next(new ApiError(`Can't find this route: ${req.originalUrl}`, 404));
});

// Global error handling middleware for Express
app.use(GlobalError);

// Server setup
const PORT = process.env.PORT || 8000;
const server = app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});

// Handle unhandled promise rejections outside Express
process.on("unhandledRejection", (err) => {
  console.error(`UnhandledRejection Error: ${err.name} | ${err.message}`);
  server.close(() => {
    console.error(`Shutting down server....`);
    process.exit(1);
  });
});
